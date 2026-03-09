#!/usr/bin/env python3
"""
Generate quiz questions via HTTP API calls to the backend
"""

import json
import os
import requests
import time

API_URL = "https://mindary-reflections.preview.emergentagent.com/api/chat/anonymous"

LANGUAGE_NAMES = {
    'it': 'Italian', 'fi': 'Finnish', 'nl': 'Dutch',
    'de': 'German', 'es': 'Spanish', 'fr': 'French',
    'ru': 'Russian', 'pl': 'Polish', 'sv': 'Swedish', 'da': 'Danish'
}

CATEGORY_TOPICS = {
    'thoughtPatterns': 'cognitive distortions, thinking traps, automatic negative thoughts, catastrophizing, overgeneralization, black-and-white thinking, mental filtering, emotional reasoning, should statements',
    'anxiety': 'anxiety symptoms, worry, panic, fear, relaxation, breathing, grounding, physical symptoms, coping strategies',
    'depression': 'depression symptoms, low mood, hopelessness, motivation, self-care, behavioral activation, recovery',
    'mindfulness': 'mindfulness, meditation, present moment, breathing, body scan, awareness, non-judgment, acceptance',
    'selfCare': 'self-care, boundaries, rest, nutrition, exercise, sleep, emotional care, burnout prevention, self-compassion',
    'gratitude': 'gratitude, appreciation, thankfulness, positive focus, gratitude journaling, benefits of gratitude'
}

def generate_questions(category: str, language: str, count: int) -> list:
    """Generate quiz questions via API"""
    
    lang_name = LANGUAGE_NAMES.get(language, language)
    topics = CATEGORY_TOPICS.get(category, category)
    
    prompt = f"""I need you to generate {count} educational multiple-choice quiz questions about: {topics}

IMPORTANT: ALL text must be in {lang_name.upper()}.

Return ONLY a valid JSON array in this exact format:
[{{"question": "Question text in {lang_name}?", "options": ["Option A", "Option B", "Option C", "Option D"], "correct": 0, "explanation": "Brief explanation in {lang_name}"}}]

Requirements:
- Generate exactly {count} unique questions in {lang_name}
- Each question has exactly 4 options
- "correct" is the index (0-3) of the right answer - vary the position
- Questions should be educational about mental health
- Keep explanations concise

Output ONLY the JSON array, nothing else."""

    try:
        response = requests.post(
            API_URL,
            json={"message": prompt, "language": "en"},
            headers={"Content-Type": "application/json"},
            timeout=120
        )
        
        if response.status_code == 200:
            data = response.json()
            content = data.get("response", "")
            
            # Extract JSON
            start = content.find('[')
            end = content.rfind(']') + 1
            
            if start != -1 and end > start:
                json_str = content[start:end]
                questions = json.loads(json_str)
                return questions
        else:
            print(f"  HTTP {response.status_code}: {response.text[:200]}")
            
    except Exception as e:
        print(f"  Error: {e}")
    
    return []

def main():
    """Generate all missing questions"""
    
    tasks = [
        # Priority: it, fi, nl for all categories
        ('thoughtPatterns', 'it', 40),
        ('thoughtPatterns', 'fi', 40),
        ('thoughtPatterns', 'nl', 40),
        ('anxiety', 'it', 40),
        ('anxiety', 'fi', 40),
        ('anxiety', 'nl', 40),
        ('depression', 'it', 40),
        ('depression', 'fi', 40),
        ('depression', 'nl', 40),
        ('mindfulness', 'it', 40),
        ('mindfulness', 'fi', 40),
        ('mindfulness', 'nl', 40),
        ('selfCare', 'it', 40),
        ('selfCare', 'fi', 40),
        ('selfCare', 'nl', 40),
        ('gratitude', 'it', 40),
        ('gratitude', 'fi', 40),
        ('gratitude', 'nl', 40),
        # Other languages for thoughtPatterns
        ('thoughtPatterns', 'de', 40),
        ('thoughtPatterns', 'es', 40),
        ('thoughtPatterns', 'fr', 40),
        ('thoughtPatterns', 'ru', 40),
        ('thoughtPatterns', 'pl', 40),
        ('thoughtPatterns', 'sv', 40),
        # Other languages for anxiety
        ('anxiety', 'fr', 40),
        ('anxiety', 'ru', 40),
        ('anxiety', 'pl', 40),
        ('anxiety', 'sv', 40),
        ('anxiety', 'da', 40),
    ]
    
    os.makedirs('/app/scripts/output', exist_ok=True)
    
    results = {}
    
    for i, (category, language, count) in enumerate(tasks):
        print(f"[{i+1}/{len(tasks)}] {category}/{language} ({count} questions)...")
        
        questions = generate_questions(category, language, count)
        
        if questions:
            key = f"{category}_{language}"
            results[key] = questions
            
            with open(f'/app/scripts/output/{key}.json', 'w', encoding='utf-8') as f:
                json.dump(questions, f, ensure_ascii=False, indent=2)
            
            print(f"  ✓ {len(questions)} questions saved")
        else:
            print(f"  ✗ Failed")
        
        time.sleep(2)  # Rate limiting
    
    # Save all results
    with open('/app/scripts/output/all_results.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Completed: {len(results)}/{len(tasks)}")

if __name__ == "__main__":
    main()
