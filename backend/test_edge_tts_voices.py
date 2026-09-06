"""
Test Edge TTS with different voices - Hindi focus
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from core.tts_generator import generate_edge_tts
from utils.logger import log

# Test voices
test_cases = [
    # Hindi Female
    {
        "text": "नमस्ते! यह एक परीक्षण है।",
        "language": "hindi",
        "gender": "female",
        "output": "temp/edge_test_hindi_female.mp3"
    },
    # Hindi Male
    {
        "text": "नमस्ते! यह एक परीक्षण है।",
        "language": "hindi",
        "gender": "male",
        "output": "temp/edge_test_hindi_male.mp3"
    },
    # English Female
    {
        "text": "Hello! This is a test.",
        "language": "english",
        "gender": "female",
        "output": "temp/edge_test_english_female.mp3"
    },
    # English Male
    {
        "text": "Hello! This is a test.",
        "language": "english",
        "gender": "male",
        "output": "temp/edge_test_english_male.mp3"
    },
]

if __name__ == "__main__":
    os.makedirs("temp", exist_ok=True)
    
    for i, test in enumerate(test_cases, 1):
        print(f"\n[Test {i}] {test['language']} - {test['gender']}")
        print(f"Text: {test['text']}")
        
        success = generate_edge_tts(
            text=test['text'],
            output_file_path=test['output'],
            target_language=test['language'],
            gender=test['gender']
        )
        
        if success and os.path.exists(test['output']):
            size = os.path.getsize(test['output'])
            print(f"✅ Success! File: {test['output']} ({size} bytes)")
        else:
            print(f"❌ Failed!")
    
    print("\n" + "="*60)
    print("All tests completed! Check temp/ folder for audio files.")
    print("="*60)
