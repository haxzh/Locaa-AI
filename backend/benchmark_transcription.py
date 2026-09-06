#!/usr/bin/env python3
"""Benchmark transcription speed for faster-whisper vs openai-whisper.

Usage:
  python benchmark_transcription.py path/to/video.mp4
  python benchmark_transcription.py path/to/audio.mp3 --runs 3 --warmup-runs 1
"""

import argparse
import json
import os
import sys
import tempfile
import time
from pathlib import Path

sys.path.append(os.path.dirname(__file__))

from core.asr_engine import transcribe_audio_with_backend
from utils.ffmpeg_utils import extract_audio

AUDIO_EXTENSIONS = {".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus"}
DEFAULT_BACKENDS = ["faster-whisper", "openai-whisper"]


def _is_audio_file(path: Path) -> bool:
    return path.suffix.lower() in AUDIO_EXTENSIONS


def _prepare_audio(input_path: Path):
    if _is_audio_file(input_path):
        return str(input_path), None

    temp_dir = Path(tempfile.mkdtemp(prefix="asr-benchmark-", dir=str(input_path.parent)))
    audio_path = temp_dir / f"{input_path.stem}_benchmark.mp3"
    extract_audio(str(input_path), str(audio_path), optimize_for_transcription=True)
    return str(audio_path), temp_dir


def _benchmark_backend(audio_path: str, backend: str, runs: int, warmup_runs: int, word_timestamps: bool):
    warmup_runs = max(0, warmup_runs)
    runs = max(1, runs)

    for _ in range(warmup_runs):
        transcribe_audio_with_backend(
            audio_path,
            backend=backend,
            purpose="general",
            word_timestamps=word_timestamps,
        )

    timings = []
    last_result = None
    for _ in range(runs):
        start = time.perf_counter()
        last_result = transcribe_audio_with_backend(
            audio_path,
            backend=backend,
            purpose="general",
            word_timestamps=word_timestamps,
        )
        elapsed = time.perf_counter() - start
        timings.append(elapsed)

    segments = last_result.get("segments", []) if last_result else []
    return {
        "backend": backend,
        "runs": runs,
        "warmup_runs": warmup_runs,
        "average_seconds": sum(timings) / len(timings),
        "best_seconds": min(timings),
        "worst_seconds": max(timings),
        "language": last_result.get("language") if last_result else "unknown",
        "segments": len(segments),
        "timings": [round(value, 4) for value in timings],
    }


def main():
    parser = argparse.ArgumentParser(description="Benchmark transcription speed for the AI Clipper backend.")
    parser.add_argument("input_path", help="Path to a video or audio file")
    parser.add_argument("--runs", type=int, default=1, help="Measured runs per backend (default: 1)")
    parser.add_argument("--warmup-runs", type=int, default=1, help="Warmup runs per backend (default: 1)")
    parser.add_argument(
        "--backends",
        nargs="+",
        default=DEFAULT_BACKENDS,
        help="Backends to test (default: faster-whisper openai-whisper)",
    )
    parser.add_argument(
        "--word-timestamps",
        action="store_true",
        help="Request word timestamps during transcription",
    )
    args = parser.parse_args()

    input_path = Path(args.input_path).expanduser().resolve()
    if not input_path.exists():
        print(f"Input file not found: {input_path}")
        return 1

    audio_path, temp_dir = _prepare_audio(input_path)
    print(f"Input: {input_path}")
    print(f"Audio:  {audio_path}")
    print()

    results = []
    try:
        for backend in args.backends:
            print(f"Running benchmark for {backend}...")
            try:
                result = _benchmark_backend(
                    audio_path=audio_path,
                    backend=backend,
                    runs=args.runs,
                    warmup_runs=args.warmup_runs,
                    word_timestamps=args.word_timestamps,
                )
                results.append(result)
                print(
                    f"  average={result['average_seconds']:.2f}s "
                    f"best={result['best_seconds']:.2f}s "
                    f"worst={result['worst_seconds']:.2f}s "
                    f"segments={result['segments']} language={result['language']}"
                )
            except Exception as exc:
                results.append({"backend": backend, "status": "error", "error": str(exc)})
                print(f"  error: {exc}")
            print()
    finally:
        if temp_dir is not None:
            import shutil

            shutil.rmtree(temp_dir, ignore_errors=True)

    ok_results = [item for item in results if item.get("status") != "error"]
    output = {
        "input": str(input_path),
        "audio": audio_path,
        "results": results,
    }

    if len(ok_results) >= 2:
        fastest = min(ok_results, key=lambda item: item["average_seconds"])
        slowest = max(ok_results, key=lambda item: item["average_seconds"])
        output["winner"] = fastest["backend"]
        output["speedup_vs_slowest"] = round(slowest["average_seconds"] / fastest["average_seconds"], 2)

    print("Benchmark JSON:")
    print(json.dumps(output, indent=2))
    return 0 if ok_results else 1


if __name__ == "__main__":
    raise SystemExit(main())
