#!/usr/bin/env python3
"""
Quiz Translation Script using Emergent LLM Key
Translates quiz questions from Norwegian to multiple languages
"""

import asyncio
import json
import os
import re
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

from emergentintegrations.llm.chat import LlmChat, UserMessage

# Configuration
API_KEY = os.environ.get("EMERGENT_LLM_KEY")
OUTPUT_DIR = Path("/app/frontend/src/data/generated_quiz")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Target languages (excluding no, en which already exist)
TARGET_LANGUAGES = {
    "sv": "Swedish",
    "da": "Danish", 
    "de": "German",
    "es": "Spanish",
    "fr": "French",
    "it": "Italian",
    "pl": "Polish",
    "ru": "Russian",
    "ar": "Arabic",
    "nl": "Dutch",
    "fi": "Finnish"
}

# Categories that need translations (with Norwegian questions)
CATEGORIES_TO_TRANSLATE = ["mindfulness", "selfCare", "gratitude", "boundaries"]

def extract_norwegian_questions(category: str) -> list:
    """Extract Norwegian questions from gameQuestions.ts for a given category"""
    file_path = Path("/app/frontend/src/data/gameQuestions.ts")
    content = file_path.read_text(encoding='utf-8')
    
    # Find the category block
    category_map = {
        "mindfulness": "mindfulnessQuestions",
        "selfCare": "selfCareQuestions", 
        "gratitude": "gratitudeQuestions",
        "boundaries": "boundariesQuestions"
    }
    
    var_name = category_map.get(category)
    if not var_name:
        return []
    
    # Find start of category
    pattern = rf"const {var_name}.*?no:\s*\["
    match = re.search(pattern, content, re.DOTALL)
    if not match:
        return []
    
    start_idx = match.end()
    
    # Find matching closing bracket for the no array
    bracket_count = 1
    idx = start_idx
    while bracket_count > 0 and idx < len(content):
        if content[idx] == '[':
            bracket_count += 1
        elif content[idx] == ']':
            bracket_count -= 1
        idx += 1
    
    no_array_str = content[start_idx:idx-1]
    
    # Parse the questions using regex
    questions = []
    q_pattern = r"\{\s*question:\s*['\"](.+?)['\"],\s*options:\s*\[(.+?)\],\s*correct:\s*(\d+),\s*explanation:\s*['\"](.+?)['\"]"
    
    for match in re.finditer(q_pattern, no_array_str, re.DOTALL):
        question = match.group(1).replace("\\'", "'")
        options_str = match.group(2)
        correct = int(match.group(3))
        explanation = match.group(4).replace("\\'", "'")
        
        # Parse options
        options = re.findall(r"['\"](.+?)['\"]", options_str)
        
        questions.append({
            "question": question,
            "options": options,
            "correct": correct,
            "explanation": explanation
        })
    
    return questions

async def translate_batch(questions: list, target_lang: str, lang_name: str) -> list:
    """Translate a batch of questions to target language"""
    
    chat = LlmChat(
        api_key=API_KEY,
        session_id=f"quiz-translate-{target_lang}-{asyncio.get_event_loop().time()}",
        system_message=f"""You are a professional translator. Translate quiz questions about mental health and mindfulness from Norwegian to {lang_name}.

CRITICAL RULES:
1. Return ONLY valid JSON array - no markdown, no explanation
2. Preserve the exact structure: question, options (array of 4), correct (number), explanation
3. Keep the "correct" index exactly the same
4. Translate naturally while preserving meaning
5. For {lang_name}, use appropriate cultural adaptations when needed"""
    ).with_model("openai", "gpt-4o")
    
    # Batch questions (10 at a time for efficiency)
    batch_size = 10
    translated = []
    
    for i in range(0, len(questions), batch_size):
        batch = questions[i:i+batch_size]
        batch_json = json.dumps(batch, ensure_ascii=False, indent=2)
        
        prompt = f"""Translate these {len(batch)} quiz questions to {lang_name}. Return ONLY a JSON array:

{batch_json}"""
        
        try:
            response = await chat.send_message(UserMessage(text=prompt))
            
            # Clean response - remove markdown if present
            clean_response = response.strip()
            if clean_response.startswith("```"):
                clean_response = re.sub(r"```json?\n?", "", clean_response)
                clean_response = re.sub(r"\n?```$", "", clean_response)
            
            batch_translated = json.loads(clean_response)
            translated.extend(batch_translated)
            print(f"  Translated batch {i//batch_size + 1}/{(len(questions) + batch_size - 1)//batch_size}")
            
        except json.JSONDecodeError as e:
            print(f"  JSON parse error for batch {i//batch_size + 1}: {e}")
            print(f"  Response was: {response[:200]}...")
            # Try to salvage partial results or skip
            continue
        except Exception as e:
            print(f"  Error translating batch {i//batch_size + 1}: {e}")
            continue
    
    return translated

async def translate_category(category: str):
    """Translate all questions in a category to all target languages"""
    print(f"\n{'='*50}")
    print(f"Processing category: {category}")
    print(f"{'='*50}")
    
    # Get Norwegian questions
    no_questions = extract_norwegian_questions(category)
    if not no_questions:
        print(f"No Norwegian questions found for {category}")
        return
    
    print(f"Found {len(no_questions)} Norwegian questions")
    
    # Check which languages already exist
    for lang_code, lang_name in TARGET_LANGUAGES.items():
        output_file = OUTPUT_DIR / f"{category}_{lang_code}.json"
        
        if output_file.exists():
            print(f"\n{lang_name} ({lang_code}): Already exists, skipping")
            continue
        
        print(f"\n{lang_name} ({lang_code}): Translating...")
        
        translated = await translate_batch(no_questions, lang_code, lang_name)
        
        if translated:
            # Save to file
            output_file.write_text(
                json.dumps(translated, ensure_ascii=False, indent=2),
                encoding='utf-8'
            )
            print(f"  Saved {len(translated)} questions to {output_file.name}")
        else:
            print(f"  Failed to translate to {lang_name}")

async def main():
    print("Quiz Translation Script")
    print("="*50)
    print(f"API Key: {'Set' if API_KEY else 'NOT SET!'}")
    print(f"Output directory: {OUTPUT_DIR}")
    print(f"Categories to translate: {CATEGORIES_TO_TRANSLATE}")
    print(f"Target languages: {list(TARGET_LANGUAGES.keys())}")
    
    if not API_KEY:
        print("\nERROR: EMERGENT_LLM_KEY not set in environment!")
        return
    
    for category in CATEGORIES_TO_TRANSLATE:
        await translate_category(category)
    
    print("\n" + "="*50)
    print("Translation complete!")
    print("="*50)

if __name__ == "__main__":
    asyncio.run(main())
