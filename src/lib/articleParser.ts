import type { ArticleBlock, ParsedArticle } from '../types';

function slugifyHeading(text: string, idx: number): string {
  const clean = text
    .replace(/[*_`~#]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return clean ? `sec-${idx}-${clean}` : `sec-${idx}`;
}

function stripOuterBold(text: string): string {
  return text.replace(/^\*\*(.+)\*\*$/, '$1').trim();
}

function detectSpeaker(paragraph: string): 'ahgong' | 'pheem' | 'munich' | null {
  const hasQuote = /["“”«»]/.test(paragraph) || /ครับ|ลูก|หลาน/.test(paragraph);
  if (!hasQuote) return null;

  // Explicit speaker lead or primary quoted dialogue
  const p = paragraph.trim();
  // Short or direct spoken exchange where character is clearly speaking
  if (p.length > 520) return null;

  const isPheem =
    /(?:^["“]|น้องภีม|ภีม\s*(?:ถาม|ร้อง|พูด|เอ่ย|ตาโต|หัวเราะ|กระโดด|สงสัย|พูดขึ้น|รีบถาม))/.test(p) &&
    /(?:น้องภีม|ภีม)/.test(p);
  const isMunich =
    /(?:^["“]|น้องมิวนิค|มิวนิค\s*(?:ถาม|ร้อง|พูด|เอ่ย|ตาโต|หัวเราะ|พยักหน้า|สงสัย|เอียงคอ|หันมา))/.test(p) &&
    /(?:น้องมิวนิค|มิวนิค)/.test(p);
  const isAhGong =
    /(?:อากง(?:ชัย)?\s*(?:ยิ้ม|หัวเราะ|ตอบ|อธิบาย|เล่า|เฉลย|พูด|เสริม|พยักหน้า|หยิบ|หันมา|ฝาก|ชี้)|["“][^"”]*(?:หลาน|ลูกเอ๊ย|อากง)[^"”]*["”])/.test(
      p
    );

  // If paragraph opens directly with a child quote mentioning "อากง"
  if (/^["“]/.test(p)) {
    if (/(?:น้องภีม|ภีม)/.test(p)) return 'pheem';
    if (/(?:น้องมิวนิค|มิวนิค)/.test(p)) return 'munich';
    if (/อากงครับ|อากงๆ|อากงขา/.test(p)) return 'pheem';
    if (/(?:อากง|หลาน|ลูก)/.test(p)) return 'ahgong';
  }

  // Prioritize the character who starts the sentence
  const first30 = p.slice(0, 40);
  if (/น้องภีม|ภีม/.test(first30) && /["“]/.test(p)) return 'pheem';
  if (/น้องมิวนิค|มิวนิค/.test(first30) && /["“]/.test(p)) return 'munich';
  if (/อากง/.test(first30) && /["“]/.test(p)) return 'ahgong';

  // Fallback for single-character dialogue paragraphs
  const mentions = [isAhGong, isPheem, isMunich].filter(Boolean).length;
  if (mentions === 1) {
    if (isPheem && /["“]/.test(p)) return 'pheem';
    if (isMunich && /["“]/.test(p)) return 'munich';
    if (isAhGong && /["“]/.test(p)) return 'ahgong';
  }
  return null;
}

export function parseGongshareMarkdown(markdown: string, articleTitle: string): ParsedArticle {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleBlock[] = [];
  const headings: Array<{ id: string; text: string; level: 2 | 3 }> = [];
  const references: Array<{ label: string; url: string }> = [];

  let i = 0;
  let headingCounter = 0;
  let inReferences = false;
  let skippedFirstTitle = false;

  while (i < lines.length) {
    const raw = lines[i].trim();
    if (!raw) {
      i++;
      continue;
    }

    // Skip metadata summary line duplicated from Google Doc header
    if (/^\*\*หมวดหมู่:\*\*/.test(raw) && raw.includes('ผู้เขียน:')) {
      i++;
      continue;
    }

    // Headings (# / ## / ###)
    const hMatch = raw.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const levelRaw = hMatch[1].length;
      const cleanTitle = stripOuterBold(hMatch[2].trim());

      // Skip the very first H1 if it duplicates the article title shown in hero
      if (!skippedFirstTitle && (levelRaw === 1 || cleanTitle.slice(0, 24) === articleTitle.slice(0, 24))) {
        skippedFirstTitle = true;
        i++;
        continue;
      }

      if (/แหล่งข้อมูลอ้างอิง|อ้างอิง|ที่มา|References/i.test(cleanTitle)) {
        inReferences = true;
        i++;
        continue;
      }

      inReferences = false;
      headingCounter++;
      const level: 2 | 3 = levelRaw >= 3 ? 3 : 2;
      const id = slugifyHeading(cleanTitle, headingCounter);
      headings.push({ id, text: cleanTitle, level });
      blocks.push({ type: 'heading', level, id, text: cleanTitle });
      i++;
      continue;
    }

    // Bullet or numbered list
    const isUl = /^[-*•]\s+/.test(raw);
    const isOl = /^\d+\.\s+/.test(raw);
    if (isUl || isOl) {
      const items: string[] = [];
      const ordered = isOl;
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = ordered ? cur.match(/^\d+\.\s+(.+)$/) : cur.match(/^[-*•]\s+(.+)$/);
        if (!m) break;
        const itemText = m[1].trim();
        if (inReferences) {
          const linkMatch = itemText.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
          if (linkMatch) {
            references.push({ label: linkMatch[1], url: linkMatch[2] });
          } else {
            const bareUrl = itemText.match(/(https?:\/\/\S+)/);
            if (bareUrl) {
              references.push({ label: itemText.replace(bareUrl[1], '').trim() || bareUrl[1], url: bareUrl[1] });
            }
          }
        } else {
          items.push(itemText);
        }
        i++;
      }
      if (!inReferences && items.length > 0) {
        blocks.push({ type: 'list', ordered, items });
      }
      continue;
    }

    // If inside references section and plain link paragraph
    if (inReferences) {
      const linkMatch = raw.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
      if (linkMatch) {
        references.push({ label: linkMatch[1], url: linkMatch[2] });
      }
      i++;
      continue;
    }

    // Advisory / editorial note starting with *(หมายเหตุ:
    if (/^\*?\(หมายเหตุ/.test(raw)) {
      const cleanNote = raw.replace(/^\*|\*$/g, '').trim();
      blocks.push({ type: 'note', text: cleanNote });
      i++;
      continue;
    }

    // Regular paragraph — check if it's a Character Dialogue Callout!
    const speaker = detectSpeaker(raw);
    if (speaker) {
      blocks.push({ type: 'dialogue', speaker, text: raw });
    } else {
      blocks.push({ type: 'paragraph', text: raw });
    }
    i++;
  }

  return { headings, blocks, references };
}

/**
 * Fallback parser if live Google Docs /export?format=html is returned directly.
 * Converts clean Google Docs HTML into plain markdown-like lines so our rich
 * Character Dialogue Callout & TOC pipeline works identically in live mode too.
 */
export function htmlToSimpleMarkdown(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const out: string[] = [];
  const body = doc.body;
  if (!body) return '';

  body.querySelectorAll('h1, h2, h3, p, li').forEach((el) => {
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    const tag = el.tagName.toLowerCase();
    if (tag === 'h1' || tag === 'h2') out.push(`## ${text}`);
    else if (tag === 'h3') out.push(`### ${text}`);
    else if (tag === 'li') out.push(`* ${text}`);
    else out.push(text);
  });

  return out.join('\n\n');
}
