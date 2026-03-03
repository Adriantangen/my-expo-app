#!/usr/bin/env python3
"""
Generate all missing quiz questions for the mental health app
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
        'topics': 'cognitive distortions, thinking traps, automatic negative thoughts, black-and-white thinking, catastrophizing, mental filtering, overgeneralization, emotional reasoning, mind reading, fortune telling, should statements, labeling, personalization, cognitive restructuring, balanced thinking'
    },
    'anxiety': {
        'name': 'Anxiety',
        'topics': 'anxiety symptoms, worry management, panic attacks, fear responses, social anxiety, generalized anxiety disorder, anxiety coping strategies, relaxation techniques, breathing exercises, grounding techniques, anxiety triggers, fight-flight-freeze response, physical symptoms of anxiety, cognitive techniques for anxiety'
    },
    'depression': {
        'name': 'Depression',
        'topics': 'depression symptoms, low mood, hopelessness, motivation, anhedonia, sleep problems, energy levels, self-care during depression, behavioral activation, cognitive symptoms, negative thinking in depression, social withdrawal, seeking help, recovery from depression'
    },
    'mindfulness': {
        'name': 'Mindfulness',
        'topics': 'present moment awareness, meditation basics, breathing exercises, body scan, mindful eating, mindful walking, acceptance, non-judgment, observing thoughts, letting go, mindfulness in daily life, benefits of mindfulness, mindfulness techniques, attention training'
    },
    'selfCare': {
        'name': 'Self-Care',
        'topics': 'self-care practices, setting boundaries, rest and recovery, nutrition and mental health, exercise benefits, sleep hygiene, emotional self-care, social self-care, physical self-care, mental self-care, preventing burnout, self-compassion, prioritizing needs, healthy routines'
    },
    'gratitude': {
        'name': 'Gratitude',
        'topics': 'gratitude practices, appreciation, thankfulness, gratitude journaling, benefits of gratitude, positive focus, counting blessings, gratitude letters, mindful gratitude, gratitude and well-being, expressing thanks, gratitude exercises, shifting perspective, finding positives'
    }
}

async def generate_questions_batch(category: str, language: str, count: int) -> list:
    """Generate a batch of quiz questions"""
    
    cat_info = CATEGORY_INFO.get(category, {'name': category, 'topics': category})
    lang_name = LANGUAGE_NAMES.get(language, language)
    
    prompt = f"""Generate exactly {count} multiple-choice quiz questions about {cat_info['name']} in {lang_name}.

Topics to cover: {cat_info['topics']}

Each question MUST have:
- A clear, educational question in {lang_name}
- Exactly 4 answer options in {lang_name}
- The correct answer index (0, 1, 2, or 3)
- A brief explanation in {lang_name}

Output format - return ONLY a valid JSON array:
[
  {{"question": "...", "options": ["A", "B", "C", "D"], "correct": 1, "explanation": "..."}},
  ...
]

Requirements:
- ALL text must be in {lang_name}
- Questions should be educational and psychologically accurate
- Mix difficulty levels (basic to intermediate)
- Cover different aspects of {cat_info['name']}
- Each question must be unique
- Correct answer should be at varying positions (not always index 1)

Return ONLY the JSON array, nothing else."""

    try:
        session_id = str(uuid.uuid4())
        llm = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=session_id,
            system_message="You are an expert in mental health education. Generate accurate, educational quiz questions."
        ).with_model("openai", "gpt-4o").with_params(temperature=0.8, max_tokens=16000)
        
        response = await llm.send_message(UserMessage(text=prompt))
        
        content = response
        start = content.find('[')
        end = content.rfind(']') + 1
        
        if start != -1 and end > start:
            json_str = content[start:end]
            questions = json.loads(json_str)
            print(f"  ✓ Generated {len(questions)} questions for {category}/{language}")
            return questions
            
    except Exception as e:
        print(f"  ✗ Error: {e}")
    
    return []

def format_as_typescript(questions: list) -> str:
    """Format questions as TypeScript code"""
    lines = []
    for q in questions:
        # Escape quotes properly
        question = q['question'].replace("'", "\\'").replace('"', '\\"')
        options = [opt.replace("'", "\\'").replace('"', '\\"') for opt in q['options']]
        explanation = q['explanation'].replace("'", "\\'").replace('"', '\\"')
        
        opts_str = ", ".join([f"'{o}'" for o in options])
        line = f"    {{ question: '{question}', options: [{opts_str}], correct: {q['correct']}, explanation: '{explanation}' }},"
        lines.append(line)
    
    return "\n".join(lines)

async def main():
    # Define all tasks that need generation
    tasks = [
        # Thought Patterns - many languages need expansion
        ('thoughtPatterns', 'de', 40),
        ('thoughtPatterns', 'es', 40),
        ('thoughtPatterns', 'fr', 40),
        ('thoughtPatterns', 'ru', 40),
        ('thoughtPatterns', 'pl', 40),
        ('thoughtPatterns', 'sv', 40),
        ('thoughtPatterns', 'it', 40),
        ('thoughtPatterns', 'fi', 40),
        ('thoughtPatterns', 'nl', 40),
        ('thoughtPatterns', 'ar', 17),
        
        # Anxiety
        ('anxiety', 'fr', 40),
        ('anxiety', 'ru', 40),
        ('anxiety', 'pl', 40),
        ('anxiety', 'sv', 40),
        ('anxiety', 'da', 40),
        ('anxiety', 'it', 40),
        ('anxiety', 'fi', 40),
        ('anxiety', 'nl', 40),
        
        # Depression
        ('depression', 'it', 40),
        ('depression', 'fi', 40),
        ('depression', 'nl', 40),
        
        # Mindfulness
        ('mindfulness', 'it', 40),
        ('mindfulness', 'fi', 40),
        ('mindfulness', 'nl', 40),
        
        # Self-Care
        ('selfCare', 'it', 40),
        ('selfCare', 'fi', 40),
        ('selfCare', 'nl', 40),
        
        # Gratitude
        ('gratitude', 'it', 40),
        ('gratitude', 'fi', 40),
        ('gratitude', 'nl', 40),
    ]
    
    os.makedirs('/app/scripts/output', exist_ok=True)
    
    all_results = {}
    
    for category, language, count in tasks:
        print(f"\n📝 Generating {count} questions: {category} / {language}")
        
        questions = await generate_questions_batch(category, language, count)
        
        if questions:
            key = f"{category}_{language}"
            all_results[key] = {
                'category': category,
                'language': language,
                'questions': questions,
                'typescript': format_as_typescript(questions)
            }
            
            # Save individual file
            with open(f'/app/scripts/output/{key}.json', 'w', encoding='utf-8') as f:
                json.dump(questions, f, ensure_ascii=False, indent=2)
        
        # Small delay to avoid rate limiting
        await asyncio.sleep(1)
    
    # Save all results
    with open('/app/scripts/output/all_questions.json', 'w', encoding='utf-8') as f:
        json.dump(all_results, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Done! Generated questions for {len(all_results)} category/language combinations")
    print("Results saved to /app/scripts/output/")

if __name__ == "__main__":
    asyncio.run(main())
