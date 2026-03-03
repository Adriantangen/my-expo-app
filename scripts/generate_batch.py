#!/usr/bin/env python3
"""
Generate quiz questions in batches - more reliable version
"""

import json
import os
import sys
import asyncio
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
    'thoughtPatterns': {
        'name': 'Thought Patterns / Cognitive Distortions',
        'topics': 'cognitive distortions, thinking traps, automatic negative thoughts, black-and-white thinking, catastrophizing, mental filtering, overgeneralization, emotional reasoning, mind reading, should statements, labeling, personalization, cognitive restructuring'
    },
    'anxiety': {
        'name': 'Anxiety',
        'topics': 'anxiety symptoms, worry management, panic attacks, fear responses, social anxiety, generalized anxiety, relaxation techniques, breathing exercises, grounding techniques, anxiety triggers, physical symptoms'
    },
    'depression': {
        'name': 'Depression',
        'topics': 'depression symptoms, low mood, hopelessness, motivation, anhedonia, sleep problems, self-care during depression, behavioral activation, negative thinking, seeking help, recovery'
    },
    'mindfulness': {
        'name': 'Mindfulness',
        'topics': 'present moment awareness, meditation, breathing exercises, body scan, mindful eating, acceptance, non-judgment, observing thoughts, letting go, mindfulness techniques'
    },
    'selfCare': {
        'name': 'Self-Care',
        'topics': 'self-care practices, boundaries, rest, nutrition, exercise, sleep hygiene, emotional self-care, preventing burnout, self-compassion, healthy routines'
    },
    'gratitude': {
        'name': 'Gratitude',
        'topics': 'gratitude practices, appreciation, thankfulness, gratitude journaling, benefits of gratitude, positive focus, expressing thanks, gratitude exercises'
    }
}

async def generate_questions(category: str, language: str, count: int) -> list:
    """Generate quiz questions for a category/language"""
    
    cat_info = CATEGORY_INFO.get(category, {'name': category, 'topics': category})
    lang_name = LANGUAGE_NAMES.get(language, language)
    
    prompt = f"""Generate exactly {count} multiple-choice quiz questions about {cat_info['name']} in {lang_name}.

Topics: {cat_info['topics']}

Format - return ONLY valid JSON array:
[{{"question": "Question in {lang_name}", "options": ["A", "B", "C", "D"], "correct": 0, "explanation": "Explanation in {lang_name}"}}]

Rules:
- ALL text in {lang_name}
- Exactly 4 options per question
- correct = index 0-3 (vary positions)
- Educational and accurate content
- {count} unique questions

Return ONLY the JSON array."""

    try:
        session_id = str(uuid.uuid4())
        llm = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=session_id,
            system_message="Expert mental health quiz generator. Output only valid JSON."
        ).with_model("openai", "gpt-4o").with_params(temperature=0.8, max_tokens=16000)
        
        response = await llm.send_message(UserMessage(text=prompt))
        
        # Extract JSON
        start = response.find('[')
        end = response.rfind(']') + 1
        
        if start != -1 and end > start:
            json_str = response[start:end]
            questions = json.loads(json_str)
            return questions
            
    except Exception as e:
        print(f"Error for {category}/{language}: {e}")
    
    return []

async def main():
    # All tasks
    tasks = [
        # Thought Patterns
        ('thoughtPatterns', 'de', 40), ('thoughtPatterns', 'es', 40),
        ('thoughtPatterns', 'fr', 40), ('thoughtPatterns', 'ru', 40),
        ('thoughtPatterns', 'pl', 40), ('thoughtPatterns', 'sv', 40),
        ('thoughtPatterns', 'it', 40), ('thoughtPatterns', 'fi', 40),
        ('thoughtPatterns', 'nl', 40), ('thoughtPatterns', 'ar', 17),
        # Anxiety  
        ('anxiety', 'fr', 40), ('anxiety', 'ru', 40),
        ('anxiety', 'pl', 40), ('anxiety', 'sv', 40),
        ('anxiety', 'da', 40), ('anxiety', 'it', 40),
        ('anxiety', 'fi', 40), ('anxiety', 'nl', 40),
        # Depression
        ('depression', 'it', 40), ('depression', 'fi', 40), ('depression', 'nl', 40),
        # Mindfulness
        ('mindfulness', 'it', 40), ('mindfulness', 'fi', 40), ('mindfulness', 'nl', 40),
        # Self-Care
        ('selfCare', 'it', 40), ('selfCare', 'fi', 40), ('selfCare', 'nl', 40),
        # Gratitude
        ('gratitude', 'it', 40), ('gratitude', 'fi', 40), ('gratitude', 'nl', 40),
    ]
    
    os.makedirs('/app/scripts/output', exist_ok=True)
    
    results = {}
    total = len(tasks)
    
    for i, (category, language, count) in enumerate(tasks):
        print(f"[{i+1}/{total}] Generating {count} questions: {category}/{language}...")
        
        questions = await generate_questions(category, language, count)
        
        if questions:
            key = f"{category}_{language}"
            results[key] = questions
            
            # Save individually
            with open(f'/app/scripts/output/{key}.json', 'w', encoding='utf-8') as f:
                json.dump(questions, f, ensure_ascii=False, indent=2)
            
            print(f"  ✓ {len(questions)} questions saved")
        else:
            print(f"  ✗ Failed")
        
        # Small delay
        await asyncio.sleep(0.5)
    
    # Save all
    with open('/app/scripts/output/all_results.json', 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Done! {len(results)}/{total} successful")

if __name__ == "__main__":
    asyncio.run(main())
