"""Generate glossary.json (from Section 2 definitions + curated concepts)
and seed updates.json. Run after parse_bns.py."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"

# Concept entries that aren't single terms in Section 2 but are essential to
# understanding the Sanhita. Each points to the sections where the concept lives.
CURATED = [
    {"term": "Common intention", "section": 3,
     "definition": "When a criminal act is done by several persons in furtherance of the common intention of all, each person is liable for that act as if he had done it alone. Basis of constructive liability under Section 3(5)."},
    {"term": "Criminal conspiracy", "section": 61,
     "definition": "An agreement between two or more persons to do an illegal act, or an act which is not illegal but is done by illegal means. No overt act is needed where the object is an offence punishable with death, life imprisonment, or rigorous imprisonment of 2 years or more."},
    {"term": "Abetment", "section": 45,
     "definition": "Instigating a person to commit an offence, engaging in a conspiracy to commit it, or intentionally aiding the act. An abettor can be punished even where the offence is attempted."},
    {"term": "Attempt", "section": 62,
     "definition": "Doing any act towards the commission of an offence, where the offence is punishable with imprisonment for life or other imprisonment. A person can be punished for an attempt even if the offence is never completed."},
    {"term": "Culpable homicide", "section": 98,
     "definition": "Causing death by an act done with the intention of causing death, or with the intention of causing bodily injury which the offender knows is likely to cause death, or with knowledge that the act is so imminently dangerous that death must probably result."},
    {"term": "Murder", "section": 99,
     "definition": "Culpable homicide is murder when the act is done with the intention of causing death, or with the intention of causing bodily injury which the offender knows to be sufficient in the ordinary course of nature to cause death, or when the bodily injury is intentional and sufficient in the ordinary course of nature to cause death, or when the act is so imminently dangerous that it must in all probability cause death."},
    {"term": "General Exceptions", "section": 14,
     "definition": "The defences in Chapter III (Sections 14 to 44) under which an act that would otherwise be an offence is not an offence: acts bound by law, judicial acts, accident, mistake of fact, infancy, mental illness, intoxication, consent, private defence, and others. Every offence definition is understood subject to these exceptions."},
    {"term": "Right of private defence", "section": 34,
     "definition": "The right to defend one's own body or another's body, and property, against certain offences. It never extends to inflicting more harm than necessary, and there is no right against acts done by public servants acting in good faith (with exceptions)."},
    {"term": "Organised crime", "section": 109,
     "definition": "Continuing unlawful activity by an individual or a group to gain financial or other benefit, involving violence, coercion, or other unlawful means. Punishable with imprisonment for life or a term not less than five years, and fine."},
    {"term": "Community service", "section": 4,
     "definition": "A form of punishment newly introduced by the BNS, defined as work which the Court may order a convict to perform for the benefit of the community, imposed for petty offences such as defamation, petty theft and public misconduct."},
    {"term": "Snatching", "section": 304,
     "definition": "Fraudulently taking movable property from a person by using force or suddenness so as to overcome resistance. Defined as a distinct offence for the first time, punishable with imprisonment up to three years."},
]


def main():
    secs = json.loads((DATA / "sections.json").read_text(encoding="utf-8"))
    defs_text = secs[1]["text"]  # Section 2

    # Entries look like: (3) "counterfeit". A person is said to ...
    parts = re.split(r"\((\d{1,2})\)\s+", defs_text)
    terms = []
    for i in range(1, len(parts) - 1, 2):
        body = parts[i + 1].strip()
        m = re.match(r'"([^"]+)"', body)
        if not m:
            continue
        term = m.group(1)
        definition = body[m.end():].strip()
        definition = re.sub(r"^[-.:\s]+", "", definition)
        if len(definition) < 10:
            continue
        terms.append({"term": term.capitalize() if term.islower() else term,
                      "section": 2, "definition": definition})

    glossary = terms + CURATED
    glossary.sort(key=lambda e: e["term"].lower())
    (DATA / "glossary.json").write_text(
        json.dumps(glossary, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"glossary.json: {len(glossary)} entries "
          f"({len(terms)} statutory + {len(CURATED)} curated)")
    print("terms:", [t["term"] for t in terms])

    updates = [
        {"date": "2023-08-11", "title": "Bill introduced in Lok Sabha",
         "summary": "The Bharatiya Nyaya Sanhita Bill, 2023 (Bill No. 121 of 2023) was introduced in the Lok Sabha to repeal and replace the Indian Penal Code, 1860. This website's section text is based on the text of this Bill as introduced.",
         "source": "https://sansad.in/ls/bills/textofbills/1688564400581.pdf"},
        {"date": "2023-12-21", "title": "Passed by Parliament",
         "summary": "The Bill was passed by the Lok Sabha (20 December 2023) and the Rajya Sabha (21 December 2023).",
         "source": "https://sansad.in/"},
        {"date": "2023-12-25", "title": "Presidential assent",
         "summary": "The Bharatiya Nyaya Sanhita, 2023 received the President's assent and became Act 45 of 2023.",
         "source": "https://indiacode.nic.in/"},
        {"date": "2024-07-01", "title": "BNS comes into force",
         "summary": "The Bharatiya Nyaya Sanhita, 2023 came into force across India, replacing the Indian Penal Code, 1860 after 163 years. Alongside it, the Bharatiya Nagarik Suraksha Sanhita, 2023 (replacing CrPC) and the Bharatiya Sakshya Adhiniyam, 2023 (replacing the Evidence Act) also commenced.",
         "source": "https://www.mha.gov.in/"},
        {"date": "2024-07-01", "title": "Key changes at a glance",
         "summary": "New offences added: organised crime (s. 109), petty organised crime (s. 110), terrorist act (s. 111), hit-and-run, snatching (s. 304), and sexual intercourse by deceitful means (s. 69). New punishments introduced: community service and solitary confinement limits. Section 356 repeals the IPC; savings protect past acts and proceedings.",
         "source": ""},
    ]
    (DATA / "updates.json").write_text(
        json.dumps(updates, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"updates.json: {len(updates)} entries")


if __name__ == "__main__":
    main()
