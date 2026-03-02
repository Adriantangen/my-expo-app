#!/usr/bin/env python3
"""
Generate translations for mental health content blocks.
Uses OpenAI GPT to translate from Norwegian to target languages.
"""

import asyncio
import json
import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from dotenv import load_dotenv
load_dotenv('/app/backend/.env')

from emergentintegrations.llm.chat import LlmChat, UserMessage

# Norwegian content blocks to translate
NORWEGIAN_CONTENT = {
    "selfEsteemContent": {
        "title": "Selvfølelse",
        "sections": [
            {
                "heading": "📖 Hva er selvfølelse?",
                "text": "Selvfølelse handler om den grunnleggende følelsen du har om deg selv - om du føler deg verdifull og god nok som menneske. Det er ikke det samme som selvtillit.\n\nSelvtillit handler om hva du KAN og mestrer (f.eks. \"jeg er flink til å presentere\"). Selvfølelse handler om hvem du ER (\"jeg er verdt noe som menneske\").\n\nDu kan ha høy selvtillit på jobb, men lav selvfølelse. Selvfølelse utvikles gjennom hele livet, men barndommen legger et viktig grunnlag gjennom hvordan vi ble møtt av omsorgspersoner."
            },
            {
                "heading": "⚠️ Tegn på lav selvfølelse",
                "text": "• Konstant selvkritikk og negativ indre dialog\n• Sammenligner seg negativt med andre\n• Vanskelig å ta imot komplimenter\n• Setter alltid andres behov foran egne\n• Søker stadig bekreftelse fra andre\n• Vanskelig å si nei og sette grenser\n• Unngår utfordringer av frykt for å mislykkes"
            },
            {
                "heading": "💔 Skam og selvfølelse",
                "text": "Skam er nært knyttet til lav selvfølelse. Mens skyld sier \"jeg gjorde noe galt\", sier skam \"jeg ER galt\". Skam handler om identitet - følelsen av å være fundamentalt feil.\n\nSkam trives i hemmelighet. Motgiften er empati - å dele skammen med noen som møter deg med forståelse reduserer dens makt."
            },
            {
                "heading": "🌱 Slik bygger du selvfølelse",
                "text": "• Snakk til deg selv som til en god venn\n• Anerkjenn prestasjoner - også de små\n• Sett grenser - det er lov å si nei\n• Lær av feil i stedet for å dømme deg selv\n• Omgi deg med mennesker som heier på deg\n• Øv på å si \"jeg er god nok\" - selv når det føles rart\n\nDin verdi er ikke avhengig av prestasjoner eller andres mening. Å bygge selvfølelse tar tid - små steg fører til store forandringer."
            }
        ]
    },
    "copingContent": {
        "title": "Mestring",
        "sections": [
            {
                "heading": "📖 Hva er mestring?",
                "text": "Mestring handler om hvordan du håndterer stress, utfordringer og vanskelige følelser. Gode mestringsstrategier er verktøy du kan bruke når livet blir vanskelig.\n\nMestring handler ikke om å unngå vanskelige følelser, men om å håndtere dem på en måte som ikke skader deg. Jo flere verktøy du har, desto bedre rustet er du."
            },
            {
                "heading": "🎯 Problemfokusert mestring",
                "text": "Handler om å løse selve problemet. Best når du kan påvirke situasjonen.\n\n• Identifisere problemet tydelig\n• Søke informasjon og råd\n• Lage en konkret plan\n• Ta tak i situasjonen steg for steg\n• Be om praktisk hjelp\n\nEksempel: Hvis du er stresset over en eksamen, kan du lage en leseplan, søke hjelp fra lærer, eller danne en kollokviegruppe."
            },
            {
                "heading": "💚 Emosjonsfokusert mestring",
                "text": "Handler om å håndtere følelsene når situasjonen er utenfor din kontroll.\n\n• Snakke med noen du stoler på\n• Akseptere det du ikke kan endre\n• Pusteteknikker og avspenning\n• Finne mening i situasjonen\n• Uttrykke følelser kreativt\n\nEksempel: Ved sorg eller tap kan du ikke endre situasjonen, men du kan bearbeide følelsene gjennom å snakke om det, skrive dagbok, eller søke støtte."
            },
            {
                "heading": "✅ Sunne strategier",
                "text": "• Sosial støtte - del byrden med andre\n• Fysisk aktivitet - bevegelse frigjør endorfiner\n• Kreativt uttrykk - skriving, tegning, musikk\n• Avspenning - pusteteknikker, meditasjon\n• Struktur - del opp store oppgaver i små steg"
            },
            {
                "heading": "⚠️ Unngå dette",
                "text": "Noen strategier føles bra i øyeblikket, men gjør ting verre over tid:\n\n• Unngåelse - å ikke ta tak i problemet\n• Rusmidler som flukt\n• Isolering fra andre mennesker\n• Overdreven jobb eller trening som distraksjon\n\nHvis du kjenner deg igjen i dette, er det viktig å søke hjelp. Det finnes bedre alternativer."
            },
            {
                "heading": "🌬️ Pusteteknikk 4-7-8",
                "text": "Pusten er din raskeste vei til ro:\n\n1. Pust inn gjennom nesen i 4 sekunder\n2. Hold pusten i 7 sekunder\n3. Pust ut gjennom munnen i 8 sekunder\n4. Gjenta 4 ganger\n\nDette aktiverer kroppens avslapningsrespons og demper stresshormonene."
            }
        ]
    },
    "stressContent": {
        "title": "Stress",
        "sections": [
            {
                "heading": "📖 Hva er stress?",
                "text": "Stress er kroppens naturlige respons på krav og press. Litt stress kan faktisk være bra - det hjelper deg å være skjerpet og fokusert.\n\nProblemet oppstår når stresset blir for stort eller varer for lenge. Da kan det påvirke både fysisk og psykisk helse."
            },
            {
                "heading": "⚖️ Godt vs. dårlig stress",
                "text": "✓ Godt stress (eustress): Kortsiktig og overkommelig. Gir deg energi og motivasjon. Hjelper deg å prestere.\n\n✗ Dårlig stress (distress): Langvarig eller overveldende. Tapper deg for energi. Hemmer funksjon og velvære."
            },
            {
                "heading": "🧠 Hva er kroppens respons på negativt stress?",
                "text": "Når du opplever negativt stress, aktiveres \"fight or flight\"-responsen:\n\n• Hjertet slår raskere\n• Pusten blir raskere\n• Musklene spennes\n• Stresshormoner frigjøres\n\nDette var nyttig for forfedrene våre som måtte flykte fra rovdyr. I dag aktiveres samme respons av e-poster og deadlines."
            },
            {
                "heading": "⚠️ Tegn på stress",
                "text": "Fysisk: Hodepine, muskelspenninger, søvnproblemer, tretthet, hjertebank, mageproblemer.\n\nMentalt: Irritabilitet, konsentrasjonsvansker, konstant bekymring, følelse av å miste kontroll, vanskelig å ta beslutninger."
            },
            {
                "heading": "💪 Slik håndterer du stress",
                "text": "• Identifiser stressfaktorene dine\n• Prioriter og deleger - du trenger ikke gjøre alt\n• Ta pauser gjennom dagen\n• Beveg deg - fysisk aktivitet reduserer stresshormoner\n• Si nei - det er lov å sette grenser\n• Sørg for nok søvn (7-9 timer)\n\nSøk hjelp hvis stresset varer lenge eller du fungerer dårlig i hverdagen."
            }
        ]
    },
    "mindfulnessContent": {
        "title": "Mindfulness",
        "sections": [
            {
                "heading": "📖 Hva er mindfulness?",
                "text": "Mindfulness handler om å være fullt tilstede i øyeblikket - uten å dømme det du opplever. Det er en måte å forholde seg til tanker og følelser på som reduserer stress og øker velvære.\n\nMindfulness kommer fra buddhistisk meditasjon, men er i dag evidensbasert og brukes i helsevesenet verden over."
            },
            {
                "heading": "🧠 Hvorfor mindfulness virker",
                "text": "Forskning viser at regelmessig mindfulness-praksis:\n\n• Reduserer stress og bekymring\n• Forbedrer konsentrasjon og fokus\n• Styrker immunforsvaret\n• Øker emosjonell regulering\n• Fremmer bedre søvn\n• Reduserer blodtrykk"
            },
            {
                "heading": "🌬️ Grunnleggende pusteteknikk",
                "text": "1. Sett deg komfortabelt og lukk øynene\n2. Fokuser på pusten - kjenn luften strømme inn og ut\n3. Når tankene vandrer (og det vil de!), før oppmerksomheten forsiktig tilbake til pusten\n4. Start med 5 minutter daglig\n\nDet handler ikke om å tømme hodet for tanker, men om å observere dem uten å bli fanget."
            },
            {
                "heading": "👁️ 5-4-3-2-1 Forankring",
                "text": "Denne teknikken bringer deg tilbake til nåtiden:\n\n• Se 5 ting rundt deg\n• Hør 4 lyder\n• Kjenn på 3 ting du berører\n• Lukt 2 ting (eller tenk på 2 lukter)\n• Smak 1 ting\n\nPerfekt når tankene spinner eller du føler deg overveldet."
            },
            {
                "heading": "🚶 Mindful gange",
                "text": "Å gå med full oppmerksomhet:\n\n• Kjenn føttene mot bakken\n• Merk hvordan kroppen beveger seg\n• Observer omgivelsene - farger, lyder, lukter\n• La tankene komme og gå\n\nDu trenger ikke meditere i stillhet - mindfulness kan praktiseres overalt."
            },
            {
                "heading": "💡 Tips for å komme i gang",
                "text": "• Start smått - 5 minutter er nok\n• Velg et fast tidspunkt hver dag\n• Bruk en app som Headspace eller Insight Timer\n• Vær tålmodig - det tar tid å bygge vanen\n• Husk: Det finnes ingen \"perfekt\" meditasjon"
            }
        ]
    },
    "selfCareContent": {
        "title": "Egenomsorg",
        "sections": [
            {
                "heading": "📖 Hva er egenomsorg?",
                "text": "Egenomsorg handler om bevisste handlinger du gjør for å ta vare på din fysiske, mentale og emosjonelle helse. Det er ikke egoisme - det er nødvendig vedlikehold.\n\nSom de sier på flyet: \"Sett på din egen oksygenmaske først.\" Du kan ikke ta vare på andre hvis du selv er tom."
            },
            {
                "heading": "🏃 Fysisk egenomsorg",
                "text": "• Nok søvn (7-9 timer)\n• Regelmessig bevegelse\n• Sunn og variert mat\n• Drikk nok vann\n• Regelmessige helsesjekker\n• Begrens alkohol og koffein\n• Tid ute i frisk luft"
            },
            {
                "heading": "🧠 Mental egenomsorg",
                "text": "• Sett grenser for arbeid\n• Ta pauser gjennom dagen\n• Lær noe nytt\n• Begrens skjermtid og sosiale medier\n• Skriv dagbok\n• Praktiser mindfulness\n• Si nei til ting som tapper deg"
            },
            {
                "heading": "💜 Emosjonell egenomsorg",
                "text": "• Tillat deg å føle alle følelser\n• Snakk med noen du stoler på\n• Sett grenser i relasjoner\n• Praktiser selvmedfølelse\n• Gjør ting som gir deg glede\n• Unngå folk som tapper deg\n• Feir små seiere"
            },
            {
                "heading": "🎯 Lag din egenomsorg-plan",
                "text": "1. Identifiser hva som gir deg energi\n2. Finn ut hva som tapper deg\n3. Planlegg inn små pauser daglig\n4. Sett av tid til hobbyer ukentlig\n5. Lag en \"nød-kit\" for vanskelige dager\n\nEgenomsorg trenger ikke være spa og shopping - det kan være å si nei til en invitasjon eller gå en tur alene."
            }
        ]
    },
    "gratitudePracticeContent": {
        "title": "Takknemlighetspraksis",
        "sections": [
            {
                "heading": "📖 Kraften i takknemlighet",
                "text": "Takknemlighet er mer enn å si \"takk\" - det er en måte å se verden på som fokuserer på det gode. Forskning viser at regelmessig takknemlighetspraksis kan:\n\n• Øke lykkenivået\n• Forbedre søvn\n• Styrke relasjoner\n• Redusere stress\n• Forbedre fysisk helse"
            },
            {
                "heading": "✍️ Takknemlighetsjournal",
                "text": "Den enkleste praksisen:\n\n1. Hver kveld, skriv ned 3 ting du er takknemlig for\n2. Vær spesifikk - \"den varme koppen kaffe i morges\" fremfor bare \"kaffe\"\n3. Varier - finn nye ting å verdsette\n4. Inkluder både store og små ting\n5. Reflekter over hvorfor du er takknemlig"
            },
            {
                "heading": "💡 Andre måter å praktisere",
                "text": "• Send en takkemelding til noen\n• Stopp opp og sett pris på øyeblikket\n• Si høyt hva du setter pris på\n• Ta bilder av ting du er takknemlig for\n• Del takknemlighet med familien ved middag\n• Skriv et takkebrev (du trenger ikke sende det)"
            },
            {
                "heading": "🧠 Hvorfor det virker",
                "text": "Hjernen vår har en tendens til å fokusere på det negative - det var nyttig for overlevelse. Takknemlighet trener hjernen til å legge merke til det positive.\n\nJo mer du praktiserer, jo lettere blir det å se det gode - selv på vanskelige dager."
            },
            {
                "heading": "⚠️ Vanlige feller",
                "text": "• Å føle at du \"må\" være takknemlig\n• Å bruke takknemlighet til å undertrykke vanskelige følelser\n• Å sammenligne deg med andre som \"har det verre\"\n\nTakknemlighet handler ikke om å ignorere problemer, men om å se hele bildet - både utfordringer og gleder."
            }
        ]
    },
    "boundariesContent": {
        "title": "Grenser",
        "sections": [
            {
                "heading": "📖 Hva er grenser?",
                "text": "Grenser er de usynlige linjene som definerer hvor du slutter og andre begynner. De beskytter din tid, energi, følelser og velvære.\n\nÅ sette grenser er ikke egoistisk - det er nødvendig for å ta vare på deg selv og ha sunne relasjoner."
            },
            {
                "heading": "🔔 Typer grenser",
                "text": "• Fysiske: Personlig rom, berøring, privatliv\n• Emosjonelle: Hva du deler, hvordan folk snakker til deg\n• Tid: Hvor mye tid du gir til andre\n• Mentale: Dine meninger og verdier\n• Materielle: Dine ting og penger\n• Digitale: Tilgjengelighet, sosiale medier"
            },
            {
                "heading": "⚠️ Tegn på dårlige grenser",
                "text": "• Du sier ja når du vil si nei\n• Du tar ansvar for andres følelser\n• Du føler deg ofte utnyttet\n• Du overarbeider for å please andre\n• Du deler for mye for raskt\n• Du tolererer respektløs behandling\n• Du føler deg skyldig for å ta vare på deg selv"
            },
            {
                "heading": "💪 Slik setter du grenser",
                "text": "1. Kjenn dine egne behov og grenser\n2. Kommuniser tydelig og direkte\n3. Bruk \"jeg\"-setninger: \"Jeg trenger...\"\n4. Vær konsekvent - hold på grensene\n5. Forvent motstand - det er normalt\n6. Husk: \"Nei\" er en fullstendig setning\n\nEksempel: \"Jeg setter pris på at du tenker på meg, men jeg kan ikke ta på meg flere oppgaver nå.\""
            },
            {
                "heading": "🌱 Grenser og selvrespekt",
                "text": "Å sette grenser forteller andre (og deg selv) at du har verdi. Det er en handling av selvrespekt.\n\nMennesker som respekterer deg vil respektere grensene dine. De som ikke gjør det, viser deg hvem de er.\n\nDet blir lettere med øvelse - start med små grenser og bygg derfra."
            }
        ]
    },
    "shameContent": {
        "title": "Skam",
        "sections": [
            {
                "heading": "Hva er skam?",
                "text": "Skam er en av de mest smertefulle menneskelige følelsene. Mens skyld sier \"jeg gjorde noe galt\", sier skam \"jeg ER galt\".\n\nSkam handler om identitet - følelsen av å være fundamentalt feil, uverdig eller uakseptabel som menneske."
            },
            {
                "heading": "Forskjellen på skam og skyld",
                "text": "🔴 SKYLD handler om handling:\n• \"Jeg gjorde noe dumt\"\n• Kan repareres gjennom unnskyldning\n• Motiverer til å gjøre bedre\n\n🟤 SKAM handler om identitet:\n• \"Jeg er dum\"\n• Føles som om hele selvet er defekt\n• Fører ofte til tilbaketrekning"
            },
            {
                "heading": "Hvor kommer skam fra?",
                "text": "Skam utvikles ofte i barndommen gjennom:\n\n• Kritikk og nedverdigelse\n• Emosjonell neglekt\n• Mobbing fra jevnaldrende\n• Å bli fortalt at du er \"for mye\" eller \"ikke nok\"\n• Traumer og overgrep\n• Kulturelle og religiøse budskap"
            },
            {
                "heading": "Tegn på dyp skam",
                "text": "• Du føler deg fundamentalt annerledes eller feil\n• Du unngår intimitet av frykt for å bli \"avslørt\"\n• Du strever med perfeksjonisme\n• Du kritiserer deg selv konstant\n• Du føler deg uverdig til kjærlighet\n• Du isolerer deg fra andre"
            },
            {
                "heading": "Hvordan skam påvirker oss",
                "text": "🔹 Relasjoner: Vanskelig å være sårbar\n🔹 Psykisk helse: Knyttet til depresjon og angst\n🔹 Atferd: Perfeksjonisme eller tilbaketrekning\n🔹 Selvbilde: Forsterker \"ikke god nok\"-følelsen"
            },
            {
                "heading": "Hvordan håndtere skam",
                "text": "1️⃣ Gjenkjenn skammen - Navngi følelsen\n2️⃣ Snakk om det - Skam trives i hemmelighet\n3️⃣ Praktiser selvmedfølelse\n4️⃣ Skill handling fra identitet\n5️⃣ Søk støtte - Terapi kan være transformerende"
            },
            {
                "heading": "Brené Browns forskning",
                "text": "• Skam er universell - alle føler det\n• Skam trives i hemmelighet og taushet\n• Empati er motgiften mot skam\n• Sårbarhet er nøkkelen til tilhørighet\n\n\"Skam kan ikke overleve å bli snakket om.\" - Brené Brown"
            },
            {
                "heading": "Husk dette",
                "text": "Du er IKKE din skam. Følelsen av å være feil betyr ikke at du faktisk ER feil.\n\nSkam er en lært respons, og det som er lært kan avlæres. Med tid og støtte kan skammens grep løsne."
            }
        ]
    }
}

# Language mappings
LANGUAGES = {
    "sv": "Swedish",
    "da": "Danish", 
    "de": "German",
    "fr": "French",
    "es": "Spanish",
    "ru": "Russian",
    "ar": "Arabic",
    "pl": "Polish",
    "it": "Italian",
    "fi": "Finnish",
    "nl": "Dutch",
    "en": "English"
}

async def translate_content(content_key: str, content: dict, target_lang: str, lang_name: str) -> dict:
    """Translate a single content block to a target language."""
    
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        raise ValueError("EMERGENT_LLM_KEY not found in environment")
    
    chat = LlmChat(
        api_key=api_key,
        session_id=f"translate-{content_key}-{target_lang}",
        system_message=f"""You are a professional translator specializing in mental health content.
Translate the following content from Norwegian to {lang_name}.

IMPORTANT RULES:
1. Preserve all emojis exactly as they are
2. Maintain the same JSON structure
3. Translate naturally and idiomatically - not word-for-word
4. Keep mental health terminology accurate
5. Return ONLY the translated JSON object, no explanations
6. Ensure all quotes and special characters are properly escaped for JSON"""
    ).with_model("openai", "gpt-5.2")
    
    prompt = f"""Translate this Norwegian mental health content to {lang_name}:

{json.dumps(content, ensure_ascii=False, indent=2)}

Return ONLY the translated JSON object with the same structure."""

    user_message = UserMessage(text=prompt)
    response = await chat.send_message(user_message)
    
    # Clean the response to extract JSON
    response_text = response.strip()
    if response_text.startswith("```json"):
        response_text = response_text[7:]
    if response_text.startswith("```"):
        response_text = response_text[3:]
    if response_text.endswith("```"):
        response_text = response_text[:-3]
    
    return json.loads(response_text.strip())


async def main():
    """Main function to generate all translations."""
    
    output_dir = Path("/app/frontend/src/i18n/generated")
    output_dir.mkdir(exist_ok=True)
    
    # Content blocks that need translation for each language
    missing_content = {
        "en": ["mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent"],
        "de": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "fr": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "es": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "ru": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "ar": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "pl": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "sv": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "da": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "it": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "fi": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
        "nl": ["selfEsteemContent", "copingContent", "stressContent", "mindfulnessContent", "selfCareContent", "gratitudePracticeContent", "boundariesContent", "shameContent"],
    }
    
    # Process one language at a time
    for lang_code, missing_keys in missing_content.items():
        lang_name = LANGUAGES.get(lang_code, lang_code)
        print(f"\n=== Translating to {lang_name} ({lang_code}) ===")
        
        translations = {}
        for content_key in missing_keys:
            if content_key not in NORWEGIAN_CONTENT:
                print(f"  Skipping {content_key} - not in source content")
                continue
                
            print(f"  Translating {content_key}...")
            try:
                translated = await translate_content(
                    content_key, 
                    NORWEGIAN_CONTENT[content_key],
                    lang_code,
                    lang_name
                )
                translations[content_key] = translated
                print(f"    ✓ {content_key} translated successfully")
            except Exception as e:
                print(f"    ✗ Error translating {content_key}: {e}")
        
        # Save translations to file
        output_file = output_dir / f"{lang_code}_content.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(translations, f, ensure_ascii=False, indent=2)
        
        print(f"  Saved {len(translations)} translations to {output_file}")

if __name__ == "__main__":
    asyncio.run(main())
