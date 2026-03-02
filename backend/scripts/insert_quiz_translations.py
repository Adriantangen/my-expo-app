#!/usr/bin/env python3
"""
Insert generated quiz translations into gameQuestions.ts
"""

import json
import re
from pathlib import Path

def json_to_typescript_array(questions: list) -> str:
    """Convert questions list to TypeScript array syntax."""
    lines = ["["]
    for i, q in enumerate(questions):
        # Escape special characters
        question = q['question'].replace("'", "\\'").replace('"', '\\"')
        explanation = q['explanation'].replace("'", "\\'").replace('"', '\\"')
        options = [o.replace("'", "\\'").replace('"', '\\"') for o in q['options']]
        
        options_str = ", ".join([f"'{o}'" for o in options])
        line = f"    {{ question: '{question}', options: [{options_str}], correct: {q['correct']}, explanation: '{explanation}' }}"
        if i < len(questions) - 1:
            line += ","
        lines.append(line)
    lines.append("  ]")
    return "\n".join(lines)


def find_language_block(content: str, category_var: str, lang_code: str) -> tuple:
    """Find the start and end of a language block within a category."""
    # Find the category
    cat_pattern = rf'const {category_var}.*?=.*?\{{'
    cat_match = re.search(cat_pattern, content)
    if not cat_match:
        return None, None, None
    
    cat_start = cat_match.end()
    
    # Find the end of the category (matching closing brace)
    depth = 1
    cat_end = cat_start
    for i in range(cat_start, len(content)):
        if content[i] == '{':
            depth += 1
        elif content[i] == '}':
            depth -= 1
            if depth == 0:
                cat_end = i
                break
    
    cat_content = content[cat_match.start():cat_end+1]
    
    # Find the language block
    lang_pattern = rf'(\n  {lang_code}: \[[\s\S]*?\n  \])'
    lang_match = re.search(lang_pattern, cat_content)
    
    if lang_match:
        # Found existing block - return its position relative to full content
        rel_start = lang_match.start(1)
        rel_end = lang_match.end(1)
        return cat_match.start() + rel_start, cat_match.start() + rel_end, True
    
    # No existing block - find position to insert (before closing brace of category)
    return cat_end, cat_end, False


def main():
    game_file = Path("/app/frontend/src/data/gameQuestions.ts")
    generated_dir = Path("/app/frontend/src/data/generated_quiz")
    
    content = game_file.read_text(encoding='utf-8')
    
    # Map file prefixes to category variable names
    category_map = {
        'selfEsteem': 'selfEsteemQuestions',
        'coping': 'copingQuestions',
        'stress': 'stressQuestions',
        'mindfulness': 'mindfulnessQuestions',
        'selfCare': 'selfCareQuestions',
        'gratitude': 'gratitudeQuestions',
        'boundaries': 'boundariesQuestions',
    }
    
    # Process each generated file
    json_files = sorted(generated_dir.glob("*.json"))
    
    for json_file in json_files:
        filename = json_file.stem  # e.g., "selfEsteem_sv"
        parts = filename.rsplit('_', 1)
        if len(parts) != 2:
            continue
        
        category_prefix, lang_code = parts
        category_var = category_map.get(category_prefix)
        
        if not category_var:
            print(f"Unknown category: {category_prefix}")
            continue
        
        # Load translations
        with open(json_file, 'r', encoding='utf-8') as f:
            questions = json.load(f)
        
        if not questions:
            print(f"Empty file: {json_file.name}")
            continue
        
        print(f"Processing {json_file.name} ({len(questions)} questions)...")
        
        # Find where to insert
        start, end, exists = find_language_block(content, category_var, lang_code)
        
        if start is None:
            print(f"  Could not find category {category_var}")
            continue
        
        # Generate TypeScript code
        ts_array = json_to_typescript_array(questions)
        new_block = f"\n  {lang_code}: {ts_array}"
        
        if exists:
            # Replace existing block
            content = content[:start] + new_block + content[end:]
            print(f"  Replaced existing {lang_code} block")
        else:
            # Insert new block before closing brace
            content = content[:start] + new_block + "\n" + content[start:]
            print(f"  Inserted new {lang_code} block")
    
    # Write back
    game_file.write_text(content, encoding='utf-8')
    print("\n✓ All translations inserted!")


if __name__ == "__main__":
    main()
