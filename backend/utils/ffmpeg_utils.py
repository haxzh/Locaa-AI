






# ffmpeg_utils.py

import subprocess
import os


# =======================
# AUDIO EXTRACT
# =======================
def extract_audio(video_path, audio_path, optimize_for_transcription=False):
    os.makedirs(os.path.dirname(audio_path), exist_ok=True)

    command = [
        "ffmpeg",
        "-y",
        "-i", video_path,
        "-vn",
    ]

    if optimize_for_transcription:
        # Whisper works well with low-bandwidth mono 16k audio and it is faster to decode.
        command.extend([
            "-ac", "1",
            "-ar", "16000",
            "-b:a", "64k",
        ])

    command.extend([
        "-c:a", "libmp3lame",
        audio_path
    ])
    subprocess.run(command, check=True)


# =======================
# MAKE VERTICAL (9:16)
# =======================
def make_vertical(input_video, output_video):
    os.makedirs(os.path.dirname(output_video), exist_ok=True)

    command = [
        "ffmpeg",
        "-y",
        "-i", input_video,
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=decrease,"
        "pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-movflags", "+faststart",
        output_video
    ]
    subprocess.run(command, check=True)


# =======================
# SLOW ZOOM EFFECT
# =======================
def add_slow_zoom(input_video, output_video):
    os.makedirs(os.path.dirname(output_video), exist_ok=True)

    command = [
        "ffmpeg",
        "-y",
        "-i", input_video,
        "-vf",
        "zoompan=z='min(zoom+0.0008,1.08)':"
        "d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-movflags", "+faststart",
        output_video
    ]
    subprocess.run(command, check=True)


# =======================
# BURN SRT SUBTITLES (FIXED)
# =======================
def burn_subtitles(input_video, srt_path, output_video):
    os.makedirs(os.path.dirname(output_video), exist_ok=True)

    srt_dir = os.path.dirname(os.path.abspath(srt_path))
    srt_name = os.path.basename(srt_path)
    abs_input = os.path.abspath(input_video)
    abs_output = os.path.abspath(output_video)

    command = [
        "ffmpeg",
        "-y",
        "-i", abs_input,
        "-vf", f"subtitles={srt_name}",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        abs_output
    ]

    subprocess.run(command, check=True, cwd=srt_dir)


# =======================
# BURN ASS SUBTITLES (FIXED)
# =======================
def burn_ass_subtitles(input_video, ass_path, output_video):
    os.makedirs(os.path.dirname(output_video), exist_ok=True)

    ass_dir = os.path.dirname(os.path.abspath(ass_path))
    ass_name = os.path.basename(ass_path)
    abs_input = os.path.abspath(input_video)
    abs_output = os.path.abspath(output_video)

    command = [
        "ffmpeg",
        "-y",
        "-i", abs_input,
        "-vf", f"ass={ass_name}",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        abs_output
    ]

    subprocess.run(command, check=True, cwd=ass_dir)

