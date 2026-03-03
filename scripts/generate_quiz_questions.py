#!/usr/bin/env python3
"""
Script to generate quiz questions for mental health app
Uses OpenAI via emergentintegrations
"""

import json
import os
import sys

# Add backend to path
sys.path.insert(0, '/app/backend')

from dotenv import load_dotenv
load_dotenv('/app/backend/.env')

from emergentintegrations.llm.chat import chat, LlmModel

EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY')

async def generate_questions(category: str, language: str, count: int = 40) -> list:
    """Generate quiz questions for a specific category and language"""
    
    language_names = {
        'no': 'Norwegian',
        'en': 'English', 
        'de': 'German',
        'fr': 'French',
        'es': 'Spanish',
        'ru': 'Russian',
        'ar': 'Arabic',
        'pl': 'Polish',
        'sv': 'Swedish',
        'da': 'Danish',
        'it': 'Italian',
        'fi': 'Finnish',
        'nl': 'Dutch'
    }
    
    category_descriptions = {
        'thoughtPatterns': 'cognitive distortions, thinking traps, automatic negative thoughts, black-and-white thinking, catastrophizing, mental filtering, overgeneralization, emotional reasoning',
        'anxiety': 'anxiety symptoms, worry, panic, fear management, anxiety coping strategies, social anxiety, generalized anxiety',
        'depression': 'depression symptoms, low mood, hopelessness, lack of motivation, depression coping, self-care during depression',
        'mindfulness': 'mindfulness, present moment awareness, meditation basics, breathing exercises, body scan, mindful living',
        'selfCare': 'self-care practices, boundaries, rest, nutrition, exercise, mental health maintenance',
        'gratitude': 'gratitude practices, appreciation, thankfulness, positive focus, gratitude journaling'
    }
    
    prompt = f"""Generate exactly {count} multiple-choice quiz questions about {category_descriptions.get(category, category)} in {language_names.get(language, language)}.

Each question must have:
- A clear question about mental health concepts
- 4 answer options
- The correct answer index (0-3)
- A brief explanation

Format as JSON array:
[
  {{
    "question": "Question text in {language_names.get(language, language)}",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 1,
    "explanation": "Explanation in {language_names.get(language, language)}"
  }}
]

Requirements:
- All text must be in {language_names.get(language, language)}
- Questions should be educational and accurate
- Vary difficulty from basic to intermediate
- Cover different aspects of the topic
- Make questions unique and not repetitive

Return ONLY the JSON array, no other text."""

    try:
        response = await chat(
            api_key=EMERGENT_KEY,
            model=LlmModel.GPT4O,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=16000
        )
        
        # Extract JSON from response
        content = response.message
        
        # Try to parse JSON
        try:
            # Find JSON array in response
            start = content.find('[')
            end = content.rfind(']') + 1
            if start != -1 and end > start:
                json_str = content[start:end]
                questions = json.loads(json_str)
                return questions
        except json.JSONDecodeError as e:
            print(f"JSON parse error: {e}")
            return []
            
    except Exception as e:
        print(f"Error generating questions: {e}")
        return []
    
    return []

def format_questions_ts(questions: list) -> str:
    """Format questions as TypeScript array entries"""
    lines = []
    for q in questions:
        # Escape single quotes in strings
        question = q['question'].replace("'", "\\'")
        options = [opt.replace("'", "\\'") for opt in q['options']]
        explanation = q['explanation'].replace("'", "\\'")
        
        options_str = ", ".join([f"'{opt}'" for opt in options])
        line = f"    {{ question: '{question}', options: [{options_str}], correct: {q['correct']}, explanation: '{explanation}' }},"
        lines.append(line)
    
    return "\n".join(lines)

async def main():
    import asyncio
    
    # Categories and languages that need expansion
    tasks = [
        # Thought patterns - needs many languages expanded
        ('thoughtPatterns', 'de', 40),
        ('thoughtPatterns', 'es', 40),
        ('thoughtPatterns', 'fr', 40),
        ('thoughtPatterns', 'ru', 40),
        ('thoughtPatterns', 'pl', 40),
        ('thoughtPatterns', 'sv', 40),
        ('thoughtPatterns', 'it', 40),
        ('thoughtPatterns', 'fi', 40),
        ('thoughtPatterns', 'nl', 40),
        ('thoughtPatterns', 'ar', 17),  # Only needs 17 more
    ]
    
    for category, language, count in tasks:
        print(f"\nGenerating {count} questions for {category} in {language}...")
        questions = await generate_questions(category, language, count)
        
        if questions:
            print(f"Generated {len(questions)} questions")
            
            # Save to file
            output_file = f"/app/scripts/output/{category}_{language}.json"
            os.makedirs(os.path.dirname(output_file), exist_ok=True)
            
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(questions, f, ensure_ascii=False, indent=2)
            
            print(f"Saved to {output_file}")
        else:
            print(f"Failed to generate questions for {category} in {language}")

if __name__ == "__main__":
    import asyncio
    asyncio.run(main())
