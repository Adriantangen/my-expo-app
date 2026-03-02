#!/usr/bin/env python3
"""
Generate quiz question translations for all languages.
Uses OpenAI GPT to translate from Norwegian to target languages.
"""

import asyncio
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from dotenv import load_dotenv
load_dotenv('/app/backend/.env')

from emergentintegrations.llm.chat import LlmChat, UserMessage

LANGUAGES = {
    "sv": "Swedish",
    "da": "Danish", 
    "de": "German",
    "fr": "French",
    "es": "Spanish",
    "ru": "Russian",
    "ar": "Arabic",
    "pl": "Polish",
    "it": "Italian",
    "fi": "Finnish",
    "nl": "Dutch"
}

async def translate_questions(questions: list, target_lang: str, lang_name: str, category: str) -> list:
    """Translate a batch of questions to a target language."""
    
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        raise ValueError("EMERGENT_LLM_KEY not found")
    
    chat = LlmChat(
        api_key=api_key,
        session_id=f"quiz-{category}-{target_lang}",
        system_message=f"""You are a professional translator specializing in mental health content.
Translate quiz questions from Norwegian to {lang_name}.

IMPORTANT RULES:
1. Translate naturally and idiomatically
2. Keep the same JSON structure exactly
3. Maintain 4 options per question
4. Keep the 'correct' index the same (0-3)
5. Return ONLY the translated JSON array, no explanations
6. Ensure proper JSON escaping"""
    ).with_model("openai", "gpt-5.2")
    
    # Process in batches of 10 to avoid context limits
    batch_size = 10
    all_translated = []
    
    for i in range(0, len(questions), batch_size):
        batch = questions[i:i+batch_size]
        prompt = f"""Translate these {len(batch)} Norwegian quiz questions to {lang_name}:

{json.dumps(batch, ensure_ascii=False, indent=2)}

Return ONLY the translated JSON array."""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Clean response
        response_text = response.strip()
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        
        try:
            translated_batch = json.loads(response_text.strip())
            all_translated.extend(translated_batch)
            print(f"      Batch {i//batch_size + 1}: {len(translated_batch)} questions")
        except json.JSONDecodeError as e:
            print(f"      Batch {i//batch_size + 1}: JSON error - {e}")
    
    return all_translated


def extract_norwegian_questions(content: str, category_var: str) -> list:
    """Extract Norwegian questions from a category."""
    # Find the category variable
    pattern = rf'const {category_var}.*?=.*?\{{([\s\S]*?)\n\}};'
    match = re.search(pattern, content)
    if not match:
        return []
    
    cat_content = match.group(1)
    
    # Find Norwegian array
    no_pattern = r'no:\s*\[([\s\S]*?)\n  \]'
    no_match = re.search(no_pattern, cat_content)
    if not no_match:
        return []
    
    no_content = no_match.group(1)
    
    # Parse questions
    questions = []
    q_pattern = r'\{\s*question:\s*["\'](.+?)["\']\s*,\s*options:\s*\[(.*?)\]\s*,\s*correct:\s*(\d+)\s*,\s*explanation:\s*["\'](.+?)["\']\s*\}'
    
    for m in re.finditer(q_pattern, no_content, re.DOTALL):
        options_str = m.group(2)
        options = re.findall(r'["\'](.+?)["\']', options_str)
        
        questions.append({
            "question": m.group(1),
            "options": options,
            "correct": int(m.group(3)),
            "explanation": m.group(4)
        })
    
    return questions


async def main():
    """Generate translations for all missing quiz questions."""
    
    game_file = Path("/app/frontend/src/data/gameQuestions.ts")
    output_dir = Path("/app/frontend/src/data/generated_quiz")
    output_dir.mkdir(exist_ok=True)
    
    content = game_file.read_text(encoding='utf-8')
    
    categories = [
        ('selfEsteemQuestions', 'selfEsteem'),
        ('copingQuestions', 'coping'),
        ('stressQuestions', 'stress'),
        ('mindfulnessQuestions', 'mindfulness'),
        ('selfCareQuestions', 'selfCare'),
        ('gratitudeQuestions', 'gratitude'),
        ('boundariesQuestions', 'boundaries'),
    ]
    
    for cat_var, cat_name in categories:
        print(f"\n=== {cat_name} ===")
        
        # Get Norwegian questions
        no_questions = extract_norwegian_questions(content, cat_var)
        print(f"Found {len(no_questions)} Norwegian questions")
        
        if len(no_questions) < 10:
            print(f"  Not enough questions to translate, skipping")
            continue
        
        # Translate to each language
        for lang_code, lang_name in LANGUAGES.items():
            output_file = output_dir / f"{cat_name}_{lang_code}.json"
            
            # Skip if already translated
            if output_file.exists():
                existing = json.load(open(output_file))
                if len(existing) >= len(no_questions):
                    print(f"  {lang_code}: Already complete ({len(existing)} questions)")
                    continue
            
            print(f"  Translating to {lang_name} ({lang_code})...")
            
            try:
                translated = await translate_questions(
                    no_questions[:50],  # Limit to 50 per category
                    lang_code,
                    lang_name,
                    cat_name
                )
                
                with open(output_file, 'w', encoding='utf-8') as f:
                    json.dump(translated, f, ensure_ascii=False, indent=2)
                
                print(f"    ✓ Saved {len(translated)} questions")
                
            except Exception as e:
                print(f"    ✗ Error: {e}")


if __name__ == "__main__":
    asyncio.run(main())
