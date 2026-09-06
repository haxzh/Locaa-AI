# import os
# from utils.ffmpeg_utils import make_vertical, burn_subtitles, add_slow_zoom
# from core.clip_generator import transcribe_audio
# from core.subtitle_generator import generate_srt  # same file import safe


# def generate_srt(segments, srt_path):
#     os.makedirs(os.path.dirname(srt_path), exist_ok=True)

#     def fmt(t):
#         h = int(t // 3600)
#         m = int((t % 3600) // 60)
#         s = int(t % 60)
#         ms = int((t - int(t)) * 1000)
#         return f"{h:02}:{m:02}:{s:02},{ms:03}"

#     with open(srt_path, "w", encoding="utf-8") as f:
#         for i, seg in enumerate(segments, 1):
#             f.write(f"{i}\n")
#             f.write(f"{fmt(seg['start'])} --> {fmt(seg['end'])}\n")
#             f.write(seg["text"].strip() + "\n\n")

# import os

# def generate_ass_subtitles(result, ass_path):
#     os.makedirs(os.path.dirname(ass_path), exist_ok=True)

#     header = """[Script Info]
# ScriptType: v4.00+
# PlayResX: 1080
# PlayResY: 1920

# [V4+ Styles]
# Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
# Style: Default,Montserrat,60,&H00FFFFFF,&H0000FFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,3,0,2,50,50,200,1

# [Events]
# Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
# """

#     def ts(t):
#         h = int(t // 3600)
#         m = int((t % 3600) // 60)
#         s = t % 60
#         return f"{h}:{m:02}:{s:05.2f}"

#     with open(ass_path, "w", encoding="utf-8") as f:
#         f.write(header)

#         for seg in result["segments"]:
#             words = seg.get("words", [])
#             for w in words:
#                 start = ts(w["start"])
#                 end = ts(w["end"])
#                 text = w["word"].replace("{", "").replace("}", "")
#                 line = (
#                     f"Dialogue: 0,{start},{end},Default,,0,0,0,,"
#                     f"{{\\c&H00FFFF&}}{text}"
#                 )
#                 f.write(line + "\n")



# def make_reel(clip_path, output_dir):
#     base = os.path.splitext(os.path.basename(clip_path))[0]

#     BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
#     VIDEO_DIR = os.path.join(BASE_DIR, "videos")

#     temp_dir = os.path.join(VIDEO_DIR, "temp_reels")
#     os.makedirs(temp_dir, exist_ok=True)
#     os.makedirs(output_dir, exist_ok=True)

#     vertical = os.path.join(temp_dir, f"{base}_vertical.mp4")
#     with_subs = os.path.join(temp_dir, f"{base}_subs.mp4")
#     final = os.path.join(output_dir, f"{base}_REEL.mp4")
#     srt = os.path.join(temp_dir, f"{base}.srt")

#     # 1) subtitles
#     segments = transcribe_audio(clip_path.replace(".mp4",".mp3")) if False else None
#     # NOTE: If you already have segments from STEP 4, pass them here directly.
#     # For now, assume you saved segments earlier; else re-transcribe clip audio.

#     # If re-transcribing clip audio:
#     # from utils.ffmpeg_utils import extract_audio
#     # extract_audio(clip_path, clip_mp3)
#     # segments = transcribe_audio(clip_mp3)

#     # Placeholder safety (skip if segments missing)
#     if segments:
#         generate_srt(segments, srt)
#         make_vertical(clip_path, vertical)
#         burn_subtitles(vertical, srt, with_subs)
#         add_slow_zoom(with_subs, final)
#     else:
#         # If no subtitles, at least vertical + zoom
#         make_vertical(clip_path, vertical)
#         add_slow_zoom(vertical, final)

#     return final


# from core.subtitle_generator import generate_ass_subtitles
# from utils.ffmpeg_utils import make_vertical, add_slow_zoom, burn_ass_subtitles
# from utils.ffmpeg_utils import extract_audio

# def make_pro_reel(clip_path, output_dir):
#     base = os.path.splitext(os.path.basename(clip_path))[0]

#     BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
#     VIDEO_DIR = os.path.join(BASE_DIR, "videos")

#     temp = os.path.join(VIDEO_DIR, "temp_reels")
#     os.makedirs(temp, exist_ok=True)
#     os.makedirs(output_dir, exist_ok=True)

#     mp3 = os.path.join(temp, f"{base}.mp3")
#     ass = os.path.join(temp, f"{base}.ass")
#     vertical = os.path.join(temp, f"{base}_v.mp4")
#     zoomed = os.path.join(temp, f"{base}_z.mp4")
#     final = os.path.join(output_dir, f"{base}_PRO.mp4")

#     # audio → whisper
#     extract_audio(clip_path, mp3)
#     result = transcribe_audio(mp3)

#     # subtitles
#     generate_ass_subtitles(result, ass)

#     # effects
#     make_vertical(clip_path, vertical)
#     add_slow_zoom(vertical, zoomed)
#     burn_ass_subtitles(zoomed, ass, final)

#     return final


import os
import re


# -------- BASIC SRT --------
def generate_srt(segments, srt_path):
    os.makedirs(os.path.dirname(srt_path), exist_ok=True)

    def fmt(t):
        h = int(t // 3600)
        m = int((t % 3600) // 60)
        s = int(t % 60)
        ms = int((t - int(t)) * 1000)
        return f"{h:02}:{m:02}:{s:02},{ms:03}"

    with open(srt_path, "w", encoding="utf-8") as f:
        for i, seg in enumerate(segments, 1):
            f.write(f"{i}\n")
            f.write(f"{fmt(seg['start'])} --> {fmt(seg['end'])}\n")
            f.write(seg["text"].strip() + "\n\n")


# -------- PRO ASS (ALEX HORMOZI / TIKTOK VIRAL STYLE) --------
def generate_ass_subtitles(result, ass_path, style_preset="hormozi"):
    """
    Generate professional ASS subtitle file with animated/karaoke styling.
    Supports word-level timestamps with automatic sentence chunking fallback.
    """
    os.makedirs(os.path.dirname(ass_path), exist_ok=True)

    # High-impact typography presets
    # Alignment 2 = Bottom-Center. MarginV 280 keeps it above TikTok/Reels UI icons.
    styles = {
        "hormozi": (
            "Style: Default,Arial Black,68,&H0000FFFF,&H0000FFFF,&H00000000,&H96000000,"
            "1,0,0,0,100,100,0,0,1,5,2,2,50,50,280,1"
        ),
        "neon": (
            "Style: Default,Arial Black,64,&H00FFFF00,&H00FFFF00,&H00000000,&H80000000,"
            "1,0,0,0,100,100,0,0,1,4,3,2,50,50,280,1"
        ),
        "clean": (
            "Style: Default,Arial,60,&H00FFFFFF,&H0000FFFF,&H00000000,&H80000000,"
            "1,0,0,0,100,100,0,0,1,4,1,2,50,50,280,1"
        ),
    }

    selected_style = styles.get(style_preset, styles["hormozi"])

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
{selected_style}

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

    def ts(t):
        t = max(0.0, float(t))
        h = int(t // 3600)
        m = int((t % 3600) // 60)
        s = t % 60
        return f"{h}:{m:02}:{s:05.2f}"

    def clean_word(w):
        return str(w or "").replace("{", "").replace("}", "").strip().upper()

    segments = result.get("segments", []) if isinstance(result, dict) else (result or [])

    dialogues = []

    for seg in segments:
        words = seg.get("words", [])
        if words:
            # Group words into short punchy 2-4 word cards for vertical mobile viewing
            chunk_size = 3
            for idx in range(0, len(words), chunk_size):
                chunk = words[idx:idx + chunk_size]
                if not chunk:
                    continue
                start_time = ts(chunk[0]["start"])
                end_time = ts(chunk[-1]["end"])
                text = " ".join(clean_word(w.get("word", "")) for w in chunk if clean_word(w.get("word", "")))
                if text:
                    dialogues.append(f"Dialogue: 0,{start_time},{end_time},Default,,0,0,0,,{{\\c&H00FFFF&}}{text}")
        else:
            # Fallback: intelligent sentence chunking
            raw_text = (seg.get("text") or "").strip()
            if not raw_text:
                continue
            seg_start = float(seg.get("start", 0))
            seg_end = float(seg.get("end", seg_start + 2.0))
            words_list = [w for w in re.split(r"\s+", raw_text) if w.strip()]
            if not words_list:
                continue

            chunk_size = 3
            total_chunks = max(1, (len(words_list) + chunk_size - 1) // chunk_size)
            chunk_duration = (seg_end - seg_start) / float(total_chunks)

            for c_idx in range(total_chunks):
                chunk_words = words_list[c_idx * chunk_size:(c_idx + 1) * chunk_size]
                c_start = seg_start + (c_idx * chunk_duration)
                c_end = min(seg_end, c_start + chunk_duration)
                text = " ".join(clean_word(w) for w in chunk_words)
                if text:
                    dialogues.append(f"Dialogue: 0,{ts(c_start)},{ts(c_end)},Default,,0,0,0,,{{\\c&H00FFFF&}}{text}")

    with open(ass_path, "w", encoding="utf-8") as f:
        f.write(header)
        for d in dialogues:
            f.write(d + "\n")

