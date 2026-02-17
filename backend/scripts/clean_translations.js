const fs = require('fs');

// Read the translations file
const content = fs.readFileSync('/app/frontend/src/i18n/translations.ts', 'utf8');

// Use a simpler approach - parse as JavaScript object by evaluating it
// First, extract just the object part
const objectMatch = content.match(/export const translations = (\{[\s\S]*\});?$/);

if (!objectMatch) {
    console.error('Could not find translations object');
    process.exit(1);
}

// Create a function to dedupe an object
function dedupeObject(obj) {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            result[key] = dedupeObject(value);
        } else {
            result[key] = value;
        }
    }
    return result;
}

// Try to evaluate the object (risky but works for simple cases)
try {
    // Replace the export statement to make it evaluable
    const evalContent = content
        .replace('export const translations = ', 'const translations = ')
        .replace(/;?\s*$/, '');
    
    // Create a temporary file and require it
    const tempFile = '/tmp/temp_translations.js';
    fs.writeFileSync(tempFile, evalContent + '\nmodule.exports = translations;');
    
    const translations = require(tempFile);
    
    // Dedupe each language
    const cleanedTranslations = {};
    for (const [lang, langObj] of Object.entries(translations)) {
        cleanedTranslations[lang] = dedupeObject(langObj);
        console.log(`${lang}: ${Object.keys(cleanedTranslations[lang]).length} keys`);
    }
    
    // Generate the new file content
    let output = 'export const translations = ';
    output += JSON.stringify(cleanedTranslations, null, 2);
    
    // Fix JSON to TypeScript (quotes on keys are optional in TS)
    output = output.replace(/"([a-zA-Z_][a-zA-Z0-9_]*)"\s*:/g, '$1:');
    
    // Write the cleaned file
    fs.writeFileSync('/app/frontend/src/i18n/translations_cleaned.ts', output);
    console.log('Cleaned file written to translations_cleaned.ts');
    
    // Clean up temp file
    fs.unlinkSync(tempFile);
    
} catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
}
