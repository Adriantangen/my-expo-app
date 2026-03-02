#!/usr/bin/env python3
"""
Insert generated quiz translations into gameQuestions.ts - Fixed version
"""

import json
import re
from pathlib import Path

def questions_to_typescript(questions: list, lang_code: str) -> str:
    """Convert questions list to TypeScript array syntax."""
    lines = [f"  {lang_code}: ["]
    for i, q in enumerate(questions):
        # Escape special characters properly
        question = q['question'].replace("\\", "\\\\").replace("'", "\\'")
        explanation = q['explanation'].replace("\\", "\\\\").replace("'", "\\'")
        options = [o.replace("\\", "\\\\").replace("'", "\\'") for o in q['options']]
        
        options_str = ", ".join([f"'{o}'" for o in options])
        line = f"    {{ question: '{question}', options: [{options_str}], correct: {q['correct']}, explanation: '{explanation}' }}"
        if i < len(questions) - 1:
            line += ","
        lines.append(line)
    lines.append("  ]")
    return "\n".join(lines)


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
        
        # Find the language block using regex
        # Pattern to find: lang_code: [ ... ] with potential nested brackets
        pattern = rf'(  {lang_code}: \[[\s\S]*?\n  \])'
        
        # Find within the specific category
        cat_start_pattern = rf'const {category_var}[^=]*=\s*\{{'
        cat_match = re.search(cat_start_pattern, content)
        
        if not cat_match:
            print(f"  Category {category_var} not found")
            continue
        
        # Find end of category
        cat_start = cat_match.end()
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
        
        # Find the language block in this category
        lang_match = re.search(pattern, cat_content)
        
        # Generate new TypeScript block
        new_block = questions_to_typescript(questions, lang_code)
        
        if lang_match:
            # Replace existing block
            old_block = lang_match.group(1)
            # Calculate absolute position
            abs_start = cat_match.start() + lang_match.start(1)
            abs_end = cat_match.start() + lang_match.end(1)
            
            content = content[:abs_start] + new_block + content[abs_end:]
            print(f"  Replaced {lang_code} block ({len(questions)} questions)")
        else:
            # Insert new block before the closing brace of the category
            # Find position right after the last language block
            insert_pos = cat_end
            content = content[:insert_pos] + ",\n" + new_block + "\n" + content[insert_pos:]
            print(f"  Inserted new {lang_code} block ({len(questions)} questions)")
    
    # Write back
    game_file.write_text(content, encoding='utf-8')
    print("\n✓ All translations inserted!")


if __name__ == "__main__":
    main()
