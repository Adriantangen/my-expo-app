#!/usr/bin/env python3
"""
Insert generated quiz translations into gameQuestions.ts
Safe incremental insertion that preserves existing content
"""

import json
import re
from pathlib import Path

QUIZ_FILE = Path("/app/frontend/src/data/gameQuestions.ts")
GENERATED_DIR = Path("/app/frontend/src/data/generated_quiz")

# Map category names to TypeScript variable names
CATEGORY_MAP = {
    "mindfulness": "mindfulnessQuestions",
    "selfCare": "selfCareQuestions",
    "gratitude": "gratitudeQuestions",
    "boundaries": "boundariesQuestions"
}

def format_question_ts(q: dict) -> str:
    """Format a question object as TypeScript"""
    # Escape single quotes in strings
    question = q['question'].replace("'", "\\'")
    explanation = q['explanation'].replace("'", "\\'")
    options = [opt.replace("'", "\\'") for opt in q['options']]
    options_str = ", ".join([f"'{opt}'" for opt in options])
    
    return f"    {{ question: '{question}', options: [{options_str}], correct: {q['correct']}, explanation: '{explanation}' }}"

def format_language_block(lang: str, questions: list) -> str:
    """Format a complete language block for TypeScript"""
    questions_str = ",\n".join([format_question_ts(q) for q in questions])
    return f"  {lang}: [\n{questions_str}\n  ]"

def find_insert_position(content: str, category_var: str, target_lang: str) -> tuple:
    """
    Find position to insert a new language block.
    Returns (position, None) if language doesn't exist.
    Returns (start, end) if language exists and needs replacement.
    """
    # Find the category start
    cat_pattern = rf"const {category_var}.*?=\s*\{{"
    cat_match = re.search(cat_pattern, content, re.DOTALL)
    if not cat_match:
        return None, None
    
    cat_start = cat_match.end()
    
    # Find the end of this category (closing }; )
    brace_count = 1
    idx = cat_start
    while brace_count > 0 and idx < len(content):
        if content[idx] == '{':
            brace_count += 1
        elif content[idx] == '}':
            brace_count -= 1
        idx += 1
    cat_end = idx - 1
    
    # Check if language already exists
    lang_pattern = rf"\s{target_lang}:\s*\["
    lang_match = re.search(lang_pattern, content[cat_start:cat_end])
    
    if lang_match:
        # Language exists - find its bounds for replacement
        lang_start = cat_start + lang_match.start()
        # Find the closing bracket of this language array
        bracket_count = 0
        in_array = False
        for i, c in enumerate(content[lang_start:cat_end]):
            if c == '[':
                bracket_count += 1
                in_array = True
            elif c == ']':
                bracket_count -= 1
                if in_array and bracket_count == 0:
                    lang_end = lang_start + i + 1
                    break
        return lang_start, lang_end
    else:
        # Language doesn't exist - insert before the closing brace
        # Find the last language block to insert after
        last_bracket_pos = content.rfind(']', cat_start, cat_end)
        if last_bracket_pos != -1:
            return last_bracket_pos + 1, None
        return None, None

def insert_translations():
    """Insert all generated translations into gameQuestions.ts"""
    content = QUIZ_FILE.read_text(encoding='utf-8')
    
    # Track changes for reporting
    changes = []
    
    for category, var_name in CATEGORY_MAP.items():
        print(f"\nProcessing {category}...")
        
        # Get all generated files for this category
        json_files = list(GENERATED_DIR.glob(f"{category}_*.json"))
        
        for json_file in sorted(json_files):
            lang = json_file.stem.split('_')[-1]
            
            # Skip if language already in file content for this category
            # Find category section
            cat_pattern = rf"const {var_name}.*?=\s*\{{"
            cat_match = re.search(cat_pattern, content, re.DOTALL)
            if not cat_match:
                print(f"  Warning: Category {var_name} not found in file")
                continue
            
            cat_start = cat_match.end()
            
            # Find end of category
            brace_count = 1
            idx = cat_start
            while brace_count > 0 and idx < len(content):
                if content[idx] == '{':
                    brace_count += 1
                elif content[idx] == '}':
                    brace_count -= 1
                idx += 1
            cat_end = idx
            
            category_section = content[cat_start:cat_end]
            
            # Check if language exists
            lang_pattern = rf"^\s*{lang}:\s*\["
            if re.search(lang_pattern, category_section, re.MULTILINE):
                print(f"  {lang}: Already exists, skipping")
                continue
            
            # Load translations
            try:
                questions = json.loads(json_file.read_text(encoding='utf-8'))
            except json.JSONDecodeError as e:
                print(f"  {lang}: JSON error - {e}")
                continue
            
            # Format the new language block
            new_block = ",\n" + format_language_block(lang, questions)
            
            # Find position to insert (before the closing brace of the category)
            # Look for the last ] in the category section
            last_bracket = category_section.rfind(']')
            if last_bracket == -1:
                print(f"  {lang}: Could not find insertion point")
                continue
            
            insert_pos = cat_start + last_bracket + 1
            
            # Insert the new block
            content = content[:insert_pos] + new_block + content[insert_pos:]
            
            print(f"  {lang}: Inserted {len(questions)} questions")
            changes.append(f"{category}_{lang}")
    
    # Write the updated content
    QUIZ_FILE.write_text(content, encoding='utf-8')
    
    print(f"\n{'='*50}")
    print(f"Completed! {len(changes)} language blocks inserted.")
    print(f"{'='*50}")
    
    return changes

if __name__ == "__main__":
    changes = insert_translations()
    print(f"\nChanges made: {changes}")
