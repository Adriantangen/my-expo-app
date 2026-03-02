#!/usr/bin/env python3
"""
Insert generated translations into translations.ts file.
This script carefully inserts the translated content blocks into each language section.
"""

import json
import re
import os
from pathlib import Path

def json_to_typescript(obj, indent=4):
    """Convert a Python object to TypeScript object literal syntax."""
    def convert(o, level=0):
        ind = " " * indent * level
        ind_next = " " * indent * (level + 1)
        
        if isinstance(o, dict):
            if not o:
                return "{}"
            items = []
            for k, v in o.items():
                # Keys don't need quotes if they're valid identifiers
                key = k if re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*$', k) else f'"{k}"'
                items.append(f"{ind_next}{key}: {convert(v, level + 1)}")
            return "{\n" + ",\n".join(items) + f"\n{ind}}}"
        elif isinstance(o, list):
            if not o:
                return "[]"
            items = [f"{ind_next}{convert(item, level + 1)}" for item in o]
            return "[\n" + ",\n".join(items) + f"\n{ind}]"
        elif isinstance(o, str):
            # Escape special characters for TypeScript string
            escaped = o.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n").replace("\t", "\\t")
            return f'"{escaped}"'
        elif isinstance(o, bool):
            return "true" if o else "false"
        elif o is None:
            return "null"
        else:
            return str(o)
    
    return convert(obj)


def find_insertion_point(content, lang_code):
    """Find where to insert the content blocks for a language."""
    # Find the language block start
    lang_pattern = rf'^  {lang_code}: \{{'
    lines = content.split('\n')
    
    lang_start = -1
    for i, line in enumerate(lines):
        if re.match(lang_pattern, line):
            lang_start = i
            break
    
    if lang_start == -1:
        print(f"Could not find language block for {lang_code}")
        return -1
    
    # Find the end of the language block (look for closing brace at same level)
    depth = 0
    for i in range(lang_start, len(lines)):
        depth += lines[i].count('{') - lines[i].count('}')
        if depth == 0 and i > lang_start:
            # Found the end, insert before the closing brace
            return i
    
    return -1


def find_key_position(content, lang_code, key_name):
    """Find if a key already exists in a language block and return its position."""
    lines = content.split('\n')
    
    # Find language block boundaries
    lang_pattern = rf'^  {lang_code}: \{{'
    lang_start = -1
    lang_end = -1
    
    for i, line in enumerate(lines):
        if re.match(lang_pattern, line):
            lang_start = i
            break
    
    if lang_start == -1:
        return None, None
    
    # Find the end
    depth = 0
    for i in range(lang_start, len(lines)):
        depth += lines[i].count('{') - lines[i].count('}')
        if depth == 0 and i > lang_start:
            lang_end = i
            break
    
    # Look for the key within the language block
    key_pattern = rf'^    {key_name}:'
    for i in range(lang_start, lang_end):
        if re.match(key_pattern, lines[i]):
            # Found the key, find its end
            key_start = i
            depth = 0
            for j in range(i, lang_end):
                depth += lines[j].count('{') - lines[j].count('}')
                if depth == 0:
                    return key_start, j + 1
    
    return None, None


def insert_translations():
    """Insert all generated translations into translations.ts."""
    
    translations_file = Path("/app/frontend/src/i18n/translations.ts")
    generated_dir = Path("/app/frontend/src/i18n/generated")
    
    # Read current translations
    content = translations_file.read_text(encoding='utf-8')
    
    # Process each language file
    json_files = sorted(generated_dir.glob("*.json"))
    
    for json_file in json_files:
        lang_code = json_file.stem.replace("_content", "")
        print(f"\nProcessing {lang_code}...")
        
        with open(json_file, 'r', encoding='utf-8') as f:
            translations = json.load(f)
        
        for key_name, value in translations.items():
            print(f"  Adding {key_name}...")
            
            # Check if key already exists as an object
            key_start, key_end = find_key_position(content, lang_code, key_name)
            
            # Generate TypeScript code for this content block
            ts_code = json_to_typescript(value, indent=2)
            new_entry = f"    {key_name}: {ts_code}"
            
            if key_start is not None:
                # Check if existing is just a string placeholder
                lines = content.split('\n')
                existing_line = lines[key_start].strip()
                
                if '": "' in existing_line or "': '" in existing_line:
                    # It's a string placeholder, replace it
                    print(f"    Replacing string placeholder with object")
                    lines = content.split('\n')
                    lines[key_start:key_end] = [new_entry + ","]
                    content = '\n'.join(lines)
                else:
                    print(f"    Key already exists as object, skipping")
            else:
                # Insert at the end of the language block
                insertion_point = find_insertion_point(content, lang_code)
                if insertion_point == -1:
                    print(f"    Could not find insertion point, skipping")
                    continue
                
                lines = content.split('\n')
                # Add comma to previous line if needed
                prev_line = lines[insertion_point - 1].rstrip()
                if prev_line and not prev_line.endswith(',') and not prev_line.endswith('{'):
                    lines[insertion_point - 1] = prev_line + ","
                
                lines.insert(insertion_point, new_entry + ",")
                content = '\n'.join(lines)
                print(f"    Inserted successfully")
    
    # Write back
    translations_file.write_text(content, encoding='utf-8')
    print("\n✓ All translations inserted!")


if __name__ == "__main__":
    insert_translations()
