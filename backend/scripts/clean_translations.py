#!/usr/bin/env python3
"""
Script to clean up duplicate keys in translations.ts file.
Keeps the first occurrence of each key within each language block.
"""

import re
import sys

def clean_translations(input_file, output_file):
    with open(input_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find all language blocks
    # Pattern to match language blocks like "no: {" or "en: {"
    lang_pattern = r'(\s+)(\w+):\s*\{'
    
    lines = content.split('\n')
    result_lines = []
    
    current_lang = None
    seen_keys = {}  # {lang: set of keys}
    brace_depth = 0
    in_translation_object = False
    skip_until_next_key = False
    
    i = 0
    while i < len(lines):
        line = lines[i]
        
        # Check if we're entering the main translations object
        if 'export const translations = {' in line:
            in_translation_object = True
            result_lines.append(line)
            i += 1
            continue
        
        if not in_translation_object:
            result_lines.append(line)
            i += 1
            continue
        
        # Track brace depth
        open_braces = line.count('{')
        close_braces = line.count('}')
        
        # Check if this is a language block start (depth 1)
        lang_match = re.match(r'^(\s+)(\w{2}):\s*\{', line)
        if lang_match and brace_depth == 0:
            current_lang = lang_match.group(2)
            if current_lang not in seen_keys:
                seen_keys[current_lang] = set()
            result_lines.append(line)
            brace_depth += open_braces - close_braces
            i += 1
            continue
        
        # Check if this is a translation key
        key_match = re.match(r'^(\s+)([a-zA-Z_][a-zA-Z0-9_]*):\s*["\']', line)
        if key_match and current_lang:
            key = key_match.group(2)
            
            if key in seen_keys[current_lang]:
                # Skip this duplicate key
                # Need to skip until we find the end of this value
                skip_until_next_key = True
                # Count braces to handle multi-line values
                temp_depth = open_braces - close_braces
                i += 1
                while i < len(lines) and temp_depth > 0:
                    temp_depth += lines[i].count('{') - lines[i].count('}')
                    i += 1
                # If the line ends with a comma, we're done
                if not line.rstrip().endswith(','):
                    # Keep going until we hit a comma
                    while i < len(lines) and not lines[i-1].rstrip().endswith(','):
                        i += 1
                continue
            else:
                seen_keys[current_lang].add(key)
                result_lines.append(line)
                brace_depth += open_braces - close_braces
                i += 1
                continue
        
        # Check if we're closing a language block
        if line.strip() == '},' and brace_depth == 1:
            current_lang = None
            brace_depth = 0
            result_lines.append(line)
            i += 1
            continue
        
        brace_depth += open_braces - close_braces
        result_lines.append(line)
        i += 1
    
    # Write the cleaned content
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write('\n'.join(result_lines))
    
    print(f"Cleaned translations written to {output_file}")
    print(f"Languages processed: {list(seen_keys.keys())}")
    for lang, keys in seen_keys.items():
        print(f"  {lang}: {len(keys)} unique keys")

if __name__ == '__main__':
    input_file = '/app/frontend/src/i18n/translations.ts'
    output_file = '/app/frontend/src/i18n/translations_cleaned.ts'
    
    if len(sys.argv) > 1:
        input_file = sys.argv[1]
    if len(sys.argv) > 2:
        output_file = sys.argv[2]
    
    clean_translations(input_file, output_file)
