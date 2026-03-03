#!/usr/bin/env python3
"""
Generate quiz questions using Claude via the app's existing LLM integration
"""

import asyncio
import json
import os
import sys
import uuid

sys.path.insert(0, '/app/backend')

from dotenv import load_dotenv
load_dotenv('/app/backend/.env')

from emergentintegrations.llm.chat import LlmChat, UserMessage

EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY')

LANGUAGE_NAMES = {
    'no': 'Norwegian', 'en': 'English', 'de': 'German', 'fr': 'French',
    'es': 'Spanish', 'ru': 'Russian', 'ar': 'Arabic', 'pl': 'Polish',
    'sv': 'Swedish', 'da': 'Danish', 'it': 'Italian', 'fi': 'Finnish', 'nl': 'Dutch'
}

CATEGORY_INFO = {
    'thoughtPatterns': 'cognitive distortions, thinking traps, negative thought patterns, catastrophizing, overgeneralization, black-and-white thinking',
    'anxiety': 'anxiety symptoms, worry management, panic, fear, relaxation techniques, grounding',
    'depression': 'depression symptoms, low mood, hopelessness, motivation, self-care, recovery',
    'mindfulness': 'mindfulness, meditation, present moment, breathing, body scan, awareness',
    'selfCare': 'self-care, boundaries, rest, health, routines, self-compassion',
    'gratitude': 'gratitude, appreciation, thankfulness, positive focus, journaling'
}

async def generate_questions(category: str, language: str, count: int) -> list:
    """Generate quiz questions"""
    
    lang_name = LANGUAGE_NAMES.get(language, language)
    topics = CATEGORY_INFO.get(category, category)
    
    prompt = f"""Generate exactly {count} educational quiz questions about mental health topic: {topics}
    
ALL TEXT MUST BE IN {lang_name.upper()}.

Return ONLY a valid JSON array:
[
  {{"question": "Question in {lang_name}?", "options": ["Option A", "Option B", "Option C", "Option D"], "correct": 0, "explanation": "Explanation in {lang_name}"}}
]

Requirements:
- {count} unique questions
- All in {lang_name}
- 4 options each
- correct = index 0-3 (vary the position)
- Educational and accurate

Output ONLY the JSON array."""

    try:
        session_id = str(uuid.uuid4())
        
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=session_id,
            system_message="You are a mental health education expert. Generate accurate quiz questions. Output only valid JSON."
        ).with_model("anthropic", "claude-sonnet-4-20250514").with_params(max_tokens=16000)
        
        response = await chat.send_message(UserMessage(text=prompt))
        
        # Extract JSON
        start = response.find('[')
        end = response.rfind(']') + 1
        
        if start != -1 and end > start:
            json_str = response[start:end]
            questions = json.loads(json_str)
            return questions
            
    except Exception as e:
        print(f"Error: {e}")
    
    return []

async def main():
    """Generate all missing questions"""
    
    # Define what needs to be generated
    tasks = [
        # Most critical: it, fi, nl need questions in ALL these categories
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
        # Other languages for thought patterns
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
        
        questions = await generate_questions(category, language, count)
        
        if questions:
            key = f"{category}_{language}"
            results[key] = questions
            
            with open(f'/app/scripts/output/{key}.json', 'w', encoding='utf-8') as f:
                json.dump(questions, f, ensure_ascii=False, indent=2)
            
            print(f"  ✓ {len(questions)} questions")
        else:
            print(f"  ✗ Failed")
        
        await asyncio.sleep(1)  # Rate limiting
    
    # Save all results
    with open('/app/scripts/output/all_results.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Completed: {len(results)}/{len(tasks)}")

if __name__ == "__main__":
    asyncio.run(main())
