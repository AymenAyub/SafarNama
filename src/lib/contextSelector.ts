interface Section {
  title: string;
  body: string;
}

function splitSections(markdown: string): { preamble: string; sections: Section[] } | null {
  const lines = markdown.split("\n");
  // Try heading levels 2, 3, 1 and use the first one that gives at least 3 sections
  for (const level of [2, 3, 1]) {
    const marker = new RegExp(`^#{${level}}\\s+(.+)$`);
    const sections: Section[] = [];
    const pre: string[] = [];
    let current: Section | null = null;

    for (const line of lines) {
      const m = line.match(marker);
      if (m) {
        if (current) sections.push(current);
        current = { title: m[1].trim(), body: line + "\n" };
      } else if (current) {
        current.body += line + "\n";
      } else {
        pre.push(line);
      }
    }
    if (current) sections.push(current);
    if (sections.length >= 3) return { preamble: pre.join("\n").trim(), sections };
  }
  return null;
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "what", "when", "where", "how", "can", "you", "tell",
  "about", "best", "good", "from", "that", "this", "are", "any", "kya", "hai", "ko",
  "ke", "ki", "me", "mein", "aur", "se", "ka", "time", "plan", "trip", "places",
]);

function tokenize(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .split(/[^a-z0-9\u0600-\u06ff]+/)
        .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    )
  );
}

function countOccurrences(haystack: string, needle: string, cap = 3): number {
  let count = 0;
  let idx = haystack.indexOf(needle);
  while (idx !== -1 && count < cap) {
    count++;
    idx = haystack.indexOf(needle, idx + needle.length);
  }
  return count;
}

const GENERAL_TITLE = /general/i;
const MAX_DETAILED_SECTIONS = 2;
const MAX_SECTION_CHARS = 3200;

/**
 * Builds a compact knowledge context for the current question:
 * 1. the preamble,
 * 2. the "General" section (always, it holds budgets, family tips, itineraries),
 * 3. a one-line overview of every destination,
 * 4. the full text of the best matching destination sections.
 * Falls back to the whole file if content.md has no clear section structure.
 */
export function selectContext(markdown: string, query: string, maxChars = 12000): string {
  const parsed = splitSections(markdown);
  if (!parsed) return markdown.slice(0, maxChars * 2);

  const { preamble, sections } = parsed;
  const tokens = tokenize(query);

  const general = sections.filter((s) => GENERAL_TITLE.test(s.title));
  const destinations = sections.filter((s) => !GENERAL_TITLE.test(s.title));

  const scored = destinations
    .map((s) => {
      const title = s.title.toLowerCase();
      const body = s.body.toLowerCase();
      let score = 0;
      for (const t of tokens) {
        if (title.includes(t)) score += 5;
        score += countOccurrences(body, t);
      }
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_DETAILED_SECTIONS);

  const overview = destinations
    .map(
      (s) =>
        `- ${s.title}: ${s.body
          .replace(/\s+/g, " ")
          .slice(s.title.length + 2, s.title.length + 150)
          .trim()}`
    )
    .join("\n");

  const parts: string[] = [];
  if (preamble) parts.push(preamble.slice(0, 600));
  if (general.length > 0) {
    parts.push(general.map((s) => s.body.trim()).join("\n\n").slice(0, 4500));
  }
  parts.push(`ALL DESTINATIONS (short overview):\n${overview}`);
  if (scored.length > 0) {
    parts.push(
      "DETAILED INFO FOR THE MOST RELEVANT DESTINATIONS:\n" +
        scored.map((x) => x.s.body.trim().slice(0, MAX_SECTION_CHARS)).join("\n\n")
    );
  }
  return parts.join("\n\n").slice(0, maxChars);
}