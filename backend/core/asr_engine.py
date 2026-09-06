import os


_MODEL_CACHE = {}


def _cuda_available():
    try:
        import torch
        return bool(torch.cuda.is_available())
    except Exception:
        return False


def _resolve_model_name(purpose="general"):
    if purpose == "clip":
        return os.getenv("WHISPER_CLIP_MODEL", os.getenv("WHISPER_MODEL", "tiny"))
    return os.getenv("WHISPER_MODEL", "tiny")


def _load_faster_whisper_model(model_name):
    from faster_whisper import WhisperModel

    device = "cuda" if _cuda_available() else "cpu"
    default_compute = "float16" if device == "cuda" else "int8"
    compute_type = os.getenv("FASTER_WHISPER_COMPUTE_TYPE", default_compute)

    kwargs = {}
    cpu_threads_raw = os.getenv("FASTER_WHISPER_CPU_THREADS", "")
    if cpu_threads_raw.strip():
        try:
            cpu_threads = int(cpu_threads_raw)
            if cpu_threads > 0:
                kwargs["cpu_threads"] = cpu_threads
        except Exception:
            pass

    return WhisperModel(model_name, device=device, compute_type=compute_type, **kwargs)


def _get_model(backend, purpose, model_name):
    cache_key = (backend, purpose, model_name)
    cached = _MODEL_CACHE.get(cache_key)
    if cached is not None:
        return cached

    if backend == "faster-whisper":
        model = _load_faster_whisper_model(model_name)
    else:
        import whisper
        model = whisper.load_model(model_name)

    _MODEL_CACHE[cache_key] = model
    return model


def _transcribe_with_faster_whisper(audio_path, model_name, purpose, word_timestamps=False):
    model = _get_model("faster-whisper", purpose, model_name)
    segments_iter, info = model.transcribe(
        audio_path,
        task="transcribe",
        beam_size=1,
        best_of=1,
        temperature=0.0,
        condition_on_previous_text=False,
        word_timestamps=word_timestamps,
        vad_filter=True,
    )

    segments = []
    for seg in segments_iter:
        seg_dict = {
            "start": float(seg.start),
            "end": float(seg.end),
            "text": (seg.text or "").strip(),
        }
        if word_timestamps and hasattr(seg, "words") and seg.words:
            seg_dict["words"] = [
                {
                    "start": float(w.start),
                    "end": float(w.end),
                    "word": (w.word or "").strip(),
                    "probability": getattr(w, "probability", 1.0),
                }
                for w in seg.words
                if (w.word or "").strip()
            ]
        segments.append(seg_dict)

    language = getattr(info, "language", None) or "unknown"
    return {
        "segments": segments,
        "language": str(language).lower(),
        "backend": "faster-whisper",
    }


def _transcribe_with_openai_whisper(audio_path, model_name, purpose, word_timestamps=False):
    model = _get_model("openai-whisper", purpose, model_name)
    result = model.transcribe(
        audio_path,
        fp16=_cuda_available(),
        word_timestamps=word_timestamps,
        condition_on_previous_text=False,
        best_of=1,
        temperature=0,
        no_speech_threshold=0.45,
        compression_ratio_threshold=2.2,
    )

    return {
        "segments": result.get("segments", []),
        "language": str((result.get("language") or "unknown")).lower(),
        "backend": "openai-whisper",
    }


def transcribe_audio_file(audio_path, purpose="general", word_timestamps=False):
    model_name = _resolve_model_name(purpose)
    backend_pref = str(os.getenv("WHISPER_BACKEND", "faster-whisper")).strip().lower()

    if backend_pref in ("openai", "openai-whisper"):
        order = ["openai-whisper", "faster-whisper"]
    else:
        order = ["faster-whisper", "openai-whisper"]

    last_error = None
    for backend in order:
        try:
            if backend == "faster-whisper":
                return _transcribe_with_faster_whisper(
                    audio_path,
                    model_name=model_name,
                    purpose=purpose,
                    word_timestamps=word_timestamps,
                )

            return _transcribe_with_openai_whisper(
                audio_path,
                model_name=model_name,
                purpose=purpose,
                word_timestamps=word_timestamps,
            )
        except Exception as exc:
            last_error = exc

    raise RuntimeError(f"Unable to transcribe audio with available engines: {last_error}")


def transcribe_audio_with_backend(audio_path, backend, purpose="general", word_timestamps=False):
    model_name = _resolve_model_name(purpose)
    backend_name = str(backend or "").strip().lower()

    if backend_name in ("faster-whisper", "faster_whisper"):
        return _transcribe_with_faster_whisper(
            audio_path,
            model_name=model_name,
            purpose=purpose,
            word_timestamps=word_timestamps,
        )

    if backend_name in ("openai", "openai-whisper", "openai_whisper"):
        return _transcribe_with_openai_whisper(
            audio_path,
            model_name=model_name,
            purpose=purpose,
            word_timestamps=word_timestamps,
        )

    raise ValueError(f"Unsupported ASR backend: {backend}")
