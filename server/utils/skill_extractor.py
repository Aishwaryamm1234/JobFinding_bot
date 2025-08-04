import spacy
from spacy.matcher import PhraseMatcher

nlp = spacy.load("en_core_web_sm")

# Add this globally in your utils
SKILL_ALIASES = {
    "node": "node.js", "nodejs": "node.js",
    "js": "javascript", "py": "python",
    "csharp": "c#", "cplusplus": "c++",
    "html5": "html", "css3": "css",
    "ts": "typescript", "next": "nextjs"
}

SKILLS = {
    'python', 'java', 'javascript', 'c++', 'c#', 'sql', 'html', 'css',
    'react', 'node.js', 'flutter', 'django', 'fastapi', 'mysql',
    'mongodb', 'firebase', 'docker', 'git', 'github', 'linux', 'azure',
    'go', 'typescript', 'nextjs', 'selenium', 'kubernetes'
}

matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
patterns = [nlp.make_doc(skill) for skill in SKILLS.union(SKILL_ALIASES.keys())]
matcher.add("SKILLS", patterns)

def extract_skills(text):
    doc = nlp(text.lower())
    matches = matcher(doc)
    found = set()

    for _, start, end in matches:
        raw_skill = doc[start:end].text.lower()
        normalized = SKILL_ALIASES.get(raw_skill, raw_skill)
        if normalized in SKILLS:
            found.add(normalized)


def extract_skills_and_location(text):
    doc = nlp(text.lower())

    # Skill Matching
    matches = matcher(doc)
    found_skills = set()
    for _, start, end in matches:
        raw_skill = doc[start:end].text.lower()
        normalized = SKILL_ALIASES.get(raw_skill, raw_skill)
        if normalized in SKILLS:
            found_skills.add(normalized)

    # Location Extraction using NER
    found_locations = set()
    for ent in doc.ents:
        if ent.label_ in ("GPE", "LOC"):  # Geo-political entity or general location
            found_locations.add(ent.text.strip())

    return {
        "skills": list(found_skills),
        "locations": list(found_locations)
    }


    return list(found)
