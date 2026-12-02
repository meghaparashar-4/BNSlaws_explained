"""Parse the BNS 2023 PDF (extracted via pdftotext -raw) into structured JSON.

Usage: pdftotext -raw "Bharatiya_Nyaya_Sanhita,_2023.pdf" bns_raw.txt
       python scripts/parse_bns.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT.parent / "bns_raw.txt"
OUT = ROOT / "public" / "data"

BOILERPLATE = {
    "AS INTRODUCED IN LOK SABHA",
    "Bill No. 121 of 2023",
    "THE BHARATIYA NYAYA SANHITA, 2023",
    "A",
    "BILL",
}

# Standalone margin-note words too short for the title-fragment filter
STOPWORDS = {"and", "the", "of", "to", "in", "for", "or", "a", "an", "by", "is", "on"}

ROMAN = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6, "VII": 7, "VIII": 8,
         "IX": 9, "X": 10, "XI": 11, "XII": 12, "XIII": 13, "XIV": 14, "XV": 15,
         "XVI": 16, "XVII": 17, "XVIII": 18, "XIX": 19, "XX": 20}


def roman_to_int(s):
    return ROMAN.get(s.upper())


# Titles that the sequential parser can't recover because they contain numbers
# that look like section boundaries (e.g. "punishable by section 145.").
TITLE_OVERRIDES = {
    23: "Act of a person incapable of judgment by reason of intoxication caused against his will.",
    146: "Conspiracy to commit offences punishable by section 145.",
    147: "Collecting arms, etc., with intention of waging war against the Government of India.",
    153: "Receiving property taken by war or depredation mentioned in sections 153 and 154.",
    154: "Public servant voluntarily allowing prisoner of state or war to escape.",
    207: "Non-appearance in response to a proclamation under section 82 of the Act.",
    336: "Counterfeiting device or mark used for authenticating documents described in section 334, or possessing counterfeit marked material.",
    337: "Counterfeiting device or mark used for authenticating documents or other instruments described in section 336.",
    339: "Making or possessing counterfeit seal, etc., with intent to commit forgery punishable under section 336.",
    340: "Counterfeiting device or mark used for authenticating documents described in section 336, or possessing counterfeit marked material.",
    356: "Repeal and savings.",
}


def parse_arrangement(lines):
    """Parse the 'Arrangement of Clauses' at the top of the bill.

    Returns ({section_number: title}, {section_number: group},
             {chapter_num: chapter_title}, {chapter_num: [section_numbers]})
    """
    start = next(i for i, l in enumerate(lines) if "ARRANGEMENT OF CLAUSES" in l) + 1
    end = next(i for i, l in enumerate(lines) if "BE it enacted" in l)
    arr_lines = []
    for l in lines[start:end]:
        s = l.strip()
        if not s or s in BOILERPLATE or re.fullmatch(r"\d{1,3}", s) or re.fullmatch(r"\([ivxlc]+\)", s.lower()):
            continue
        arr_lines.append(s)
    text = " ".join(arr_lines)
    text = re.sub(r"-{3,}", " ", text)  # decorative dash lines
    text = re.sub(r"\bCLAUSES\b", " ", text)

    # Split into chapters (note: "CHAPTERII" appears glued together in raw mode)
    chapter_re = re.compile(r"CHAPTER\s*([IVXLC]+)\s+(.+?)(?=CHAPTER\s*[IVXLC]+\s|$)")
    titles, groups = {}, {}
    chapter_titles, chapter_sections = {}, {}
    num_re = re.compile(r"(\d{1,3})\.\s+")
    for m in chapter_re.finditer(text):
        numeral, body = m.group(1), m.group(2)
        cnum = roman_to_int(numeral)
        chapter_sections[cnum] = []
        # Walk the body with a sequential boundary check: a number only starts
        # a new entry if it is exactly one more than the previous entry.
        pos, expected = 0, None
        entries = []  # (number, title)
        while pos < len(body):
            m2 = num_re.search(body, pos)
            if not m2:
                break
            n = int(m2.group(1))
            if expected is None:
                expected = n
            if n != expected:
                pos = m2.end()  # number inside a title; skip it
                continue
            nxt = num_re.search(body, m2.end())
            while nxt and int(nxt.group(1)) != expected + 1:
                nxt = num_re.search(body, nxt.end())
            title = body[m2.end(): nxt.start() if nxt else len(body)]
            entries.append((n, " ".join(title.split())))
            chapter_sections[cnum].append(n)
            expected += 1
            pos = m2.end()
        # Chapter title = text before the first entry, minus the first
        # subgroup heading (e.g. "Of Sexual offences") if one is present.
        first = num_re.search(body)
        head_gap = " ".join(body[: first.start()].split()).strip(" -")
        parts = re.split(r"\s+Of\s+", head_gap, maxsplit=1)
        chapter_titles[cnum] = parts[0].strip()
        current_group = ("Of " + parts[1].strip()) if len(parts) > 1 else ""

        for num, title in entries:
            # A subgroup heading at the END of a title belongs to the
            # FOLLOWING sections, e.g. "...slight harm. Of the Right of Private Defence"
            gm = re.search(r"\.\s+(Of\s+.+)$", title)
            if gm:
                next_group = gm.group(1).strip()
                title = title[: gm.start() + 1].strip()
            else:
                next_group = None
            groups[num] = current_group
            titles[num] = title
            if next_group:
                current_group = next_group
    for num, title in TITLE_OVERRIDES.items():
        if num not in titles or re.search(r"\d", titles[num]):
            titles[num] = title
    return titles, groups, chapter_titles, chapter_sections


def is_garbage_line(line, title_ns, all_titles_ns=()):
    s = line.strip()
    if not s:
        return True
    if s in BOILERPLATE:
        return True
    if s.lower() in STOPWORDS:
        return True
    if re.fullmatch(r"\d{1,3}", s):  # margin line numbers and page numbers
        return True
    # Margin note fragments: short fragments of the section's own title
    frag = re.sub(r"\s+", "", s).lower().strip(".,;:")
    if len(frag) >= 4 and title_ns and frag in title_ns:
        return True
    # Margin-note fragments can belong to a section that starts lower on the page
    if len(frag) >= 6 and any(frag in t for t in all_titles_ns):
        return True
    return False


def main():
    lines = RAW.read_text(encoding="utf-8", errors="replace").splitlines()

    titles, groups, chapter_titles, chapter_sections = parse_arrangement(lines)
    print(f"Arrangement: {len(titles)} titled sections, chapters {sorted(chapter_sections)}")

    start = next(i for i, l in enumerate(lines) if re.match(r"^1\.\s+\(1\)\s+This Act may be called", l))
    end = next(i for i, l in enumerate(lines) if re.match(r"^Clause 1 of the Bill", l.strip()))
    # Cut the trailing title-page boilerplate of the printed bill
    for i in range(end - 1, start, -1):
        if lines[i].strip() == "LOK SABHA":
            end = i
            break
    body = lines[start:end]

    chapter_of = {}
    for cnum, secs in chapter_sections.items():
        for s in secs:
            chapter_of[s] = cnum
    all_titles_ns = [re.sub(r"\s+", "", t).lower().strip(".,;:") for t in titles.values()]

    sections = []
    current = None  # {number, lines}
    skip_until_section = False
    expected = 1

    def flush():
        nonlocal current
        if current is None:
            return
        n = current["number"]
        title = titles.get(n, "")
        title_ns = re.sub(r"\s+", "", title).lower().strip(".,;:")
        kept = []
        for l in current["lines"]:
            if is_garbage_line(l, title_ns, all_titles_ns):
                continue
            kept.append(l.strip())
        # Join, keeping a line break before sub-clauses for readability
        paras, buf = [], ""
        for l in kept:
            if re.match(r"^\(", l) and buf:
                paras.append(buf)
                buf = l
            else:
                buf = (buf + " " + l).strip()
        if buf:
            paras.append(buf)
        text = "\n".join(paras)
        text = text.replace("��", " ").strip()
        text = re.sub(r"[ \t]+", " ", text)
        text = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", text)  # OCR-glued words: ClausesAct
        cnum = chapter_of.get(n)
        sections.append({
            "number": n,
            "title": title,
            "group": groups.get(n, ""),
            "chapter": cnum,
            "chapterTitle": chapter_titles.get(cnum, ""),
            "text": text,
        })
        current = None

    for line in body:
        m = re.match(r"^(\d{1,3})\.\s*(.*)", line)
        if m and int(m.group(1)) == expected:
            flush()
            skip_until_section = False
            current = {"number": expected, "lines": [m.group(2)] if m.group(2) else []}
            expected += 1
            continue
        if skip_until_section:
            continue  # chapter heading + title lines before the next section
        if re.match(r"^CHAPTER\s*[IVXLC]+\s*$", line.strip()):
            skip_until_section = True
            continue
        if current is not None:
            current["lines"].append(line)
    flush()

    nums = [s["number"] for s in sections]
    missing = [n for n in range(1, expected) if n not in nums]
    print(f"Parsed {len(sections)} sections; expected {expected - 1}; missing: {missing}")
    empty = [s["number"] for s in sections if len(s["text"]) < 40]
    print(f"Suspiciously short sections: {empty}")
    untitled = [s["number"] for s in sections if not s["title"]]
    print(f"Sections without title: {untitled}")
    digit_titles = [(s["number"], s["title"]) for s in sections if re.search(r"\d", s["title"])]
    print(f"Titles containing digits (verify): {digit_titles}")

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "sections.json").write_text(
        json.dumps(sections, ensure_ascii=False, indent=1), encoding="utf-8")
    chapters = [{"number": c, "title": chapter_titles[c],
                 "sectionStart": min(chapter_sections[c]),
                 "sectionEnd": max(chapter_sections[c]),
                 "sectionCount": len(chapter_sections[c])}
                for c in sorted(chapter_sections)]
    (OUT / "chapters.json").write_text(
        json.dumps(chapters, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Wrote sections.json and chapters.json")


if __name__ == "__main__":
    sys.exit(main())
