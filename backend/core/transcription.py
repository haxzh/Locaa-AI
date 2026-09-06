import os
from utils.ffmpeg_utils import extract_audio
from core.asr_engine import transcribe_audio_file

def transcribe_video(video_path):
    """
    Extracts audio from video and transcribes it, returning segments with timestamps
    and detected source language.
    """
    base = os.path.splitext(os.path.basename(video_path))[0]
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    TEMP_DIR = os.path.join(BASE_DIR, "videos", "temp")
    os.makedirs(TEMP_DIR, exist_ok=True)
    
    audio_path = os.path.join(TEMP_DIR, f"{base}_full.mp3")
    
    # Extract audio if not already extracted
    if not os.path.exists(audio_path):
        extract_audio(video_path, audio_path, optimize_for_transcription=True)
        
    result = transcribe_audio_file(
        audio_path,
        purpose="general",
        word_timestamps=False,
    )

    detected_language = (result.get("language") or "unknown").lower()
    return result.get("segments", []), audio_path, detected_language
