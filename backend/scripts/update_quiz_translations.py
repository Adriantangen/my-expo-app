#!/usr/bin/env python3
"""
Simpler approach: directly replace language blocks in gameQuestions.ts
"""

import json
import re
from pathlib import Path

def escape_for_ts(s: str) -> str:
    """Escape string for TypeScript."""
    return s.replace("\\", "\\\\").replace("'", "\\'")

def format_question(q: dict) -> str:
    """Format a single question as TypeScript."""
    question = escape_for_ts(q['question'])
    explanation = escape_for_ts(q['explanation'])
    options = ', '.join([f"'{escape_for_ts(o)}'" for o in q['options']])
    return f"{{ question: '{question}', options: [{options}], correct: {q['correct']}, explanation: '{explanation}' }}"

def main():
    game_file = Path("/app/frontend/src/data/gameQuestions.ts")
    generated_dir = Path("/app/frontend/src/data/generated_quiz")
    
    content = game_file.read_text(encoding='utf-8')
    
    # Group files by category
    category_files = {}
    for json_file in generated_dir.glob("*.json"):
        parts = json_file.stem.rsplit('_', 1)
        if len(parts) != 2:
            continue
        cat, lang = parts
        if cat not in category_files:
            category_files[cat] = {}
        category_files[cat][lang] = json_file
    
    cat_var_map = {
        'selfEsteem': 'selfEsteemQuestions',
        'coping': 'copingQuestions',
        'stress': 'stressQuestions',
        'mindfulness': 'mindfulnessQuestions',
    }
    
    for cat_prefix, lang_files in category_files.items():
        cat_var = cat_var_map.get(cat_prefix)
        if not cat_var:
            continue
        
        print(f"\n=== {cat_prefix} ===")
        
        for lang_code, json_file in sorted(lang_files.items()):
            with open(json_file, 'r', encoding='utf-8') as f:
                questions = json.load(f)
            
            if not questions:
                continue
            
            # Format questions
            qs_formatted = ',\n    '.join([format_question(q) for q in questions])
            new_block = f"  {lang_code}: [\n    {qs_formatted}\n  ]"
            
            # Find and replace the language block
            # Pattern: lang_code: [ ... ] (matching brackets)
            pattern = rf'(  {lang_code}: \[[\s\S]*?\n  \])'
            
            # We need to find it within the specific category
            cat_pattern = rf'(const {cat_var}[^=]*=\s*\{{[\s\S]*?\n\}};)'
            cat_match = re.search(cat_pattern, content)
            
            if not cat_match:
                print(f"  {lang_code}: Category not found")
                continue
            
            cat_content = cat_match.group(1)
            lang_match = re.search(pattern, cat_content)
            
            if lang_match:
                # Replace existing block
                new_cat_content = cat_content[:lang_match.start(1)] + new_block + cat_content[lang_match.end(1):]
                content = content[:cat_match.start(1)] + new_cat_content + content[cat_match.end(1):]
                print(f"  {lang_code}: Replaced ({len(questions)} questions)")
            else:
                print(f"  {lang_code}: Block not found (skipping)")
    
    game_file.write_text(content, encoding='utf-8')
    print("\n✓ Done!")

if __name__ == "__main__":
    main()
