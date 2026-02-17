const fs = require('fs');

// Read the translations file
const content = fs.readFileSync('/app/frontend/src/i18n/translations.ts', 'utf8');

// Find where translations object starts and ends
const startMatch = content.indexOf('export const translations = {');
if (startMatch === -1) {
    console.error('Could not find translations object start');
    process.exit(1);
}

// Find the matching closing brace
let braceCount = 0;
let endIndex = startMatch;
let foundStart = false;

for (let i = startMatch; i < content.length; i++) {
    if (content[i] === '{') {
        braceCount++;
        foundStart = true;
    } else if (content[i] === '}') {
        braceCount--;
        if (foundStart && braceCount === 0) {
            endIndex = i + 1;
            break;
        }
    }
}

const translationsStr = content.substring(startMatch + 'export const translations = '.length, endIndex);
const afterTranslations = content.substring(endIndex);

console.log('Found translations object, length:', translationsStr.length);

// Write to temp file for evaluation
const tempContent = 'module.exports = ' + translationsStr;
fs.writeFileSync('/tmp/temp_trans.js', tempContent);

try {
    // Clear require cache
    delete require.cache[require.resolve('/tmp/temp_trans.js')];
    const translations = require('/tmp/temp_trans.js');
    
    // Count keys per language
    for (const [lang, langObj] of Object.entries(translations)) {
        if (typeof langObj === 'object') {
            console.log(`${lang}: ${Object.keys(langObj).length} keys`);
        }
    }
    
    // Generate the new file content
    let output = 'export const translations = ';
    output += JSON.stringify(translations, null, 2);
    
    // Fix JSON to TypeScript style
    output = output.replace(/"([a-zA-Z_][a-zA-Z0-9_]*)"\s*:/g, '$1:');
    
    // Add the rest of the file (LANGUAGES export, etc.)
    output += afterTranslations;
    
    // Write the cleaned file
    fs.writeFileSync('/app/frontend/src/i18n/translations_cleaned.ts', output);
    console.log('\nCleaned file written to translations_cleaned.ts');
    console.log('New file size:', output.length, 'chars');
    
} catch (error) {
    console.error('Error parsing translations:', error.message);
    console.error(error.stack);
    process.exit(1);
}
