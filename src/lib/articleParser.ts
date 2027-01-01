import type { ArticleBlock, DialogueMood, ParsedArticle } from '../types';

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

function detectDialogue(
  paragraph: string
): { speaker: 'ahgong' | 'pheem' | 'munich'; mood: DialogueMood } | null {
  const p = paragraph.trim();
  if (p.length > 560) return null;

  const hasQuote = /["“”«»]/.test(p);
  const hasConversationalCue = /ครับ|ลูกเอ๊ย|หลานรัก|หลานๆ|โอ้โห|ว้าว/.test(p);
  if (!hasQuote && !hasConversationalCue) return null;

  let speaker: 'ahgong' | 'pheem' | 'munich' | null = null;

  // Check if paragraph opens directly with a quote (or italic quote *"..."*)
  if (/^\*?["“]/.test(p)) {
    if (/(?:น้องภีม|ภีม)/.test(p)) speaker = 'pheem';
    else if (/(?:น้องมิวนิค|มิวนิค)/.test(p)) speaker = 'munich';
    else if (/อากงครับ|อากงๆ|อากงขา/.test(p)) speaker = 'pheem';
    else if (/(?:อากง|หลาน|ลูก)/.test(p)) speaker = 'ahgong';
  }

  // Check leading character subject within first 48 chars
  if (!speaker && hasQuote) {
    const lead = p.slice(0, 48);
    if (/น้องภีม|ภีม/.test(lead)) speaker = 'pheem';
    else if (/น้องมิวนิค|มิวนิค/.test(lead)) speaker = 'munich';
    else if (/อากง/.test(lead)) speaker = 'ahgong';
  }

  // Fallback for single-character quoted speech
  if (!speaker && hasQuote) {
    const hasPheem = /น้องภีม|ภีม/.test(p);
    const hasMunich = /น้องมิวนิค|มิวนิค/.test(p);
    const hasAhGong = /อากง/.test(p);
    if (hasPheem && !hasMunich && /ถาม|ร้อง|พูด|ตาโต|หัวเราะ|กระโดด|สงสัย/.test(p)) {
      speaker = 'pheem';
    } else if (hasMunich && !hasPheem && /ถาม|ร้อง|พูด|ตาโต|หัวเราะ|พยักหน้า|สงสัย|เอียงคอ|หันมา/.test(p)) {
      speaker = 'munich';
    } else if (hasAhGong && /ยิ้ม|หัวเราะ|ตอบ|อธิบาย|เล่า|เฉลย|พูด|เสริม|ฝากข้อคิด/.test(p)) {
      speaker = 'ahgong';
    }
  }

  if (!speaker) return null;

  // Determine expressive Manga/Comic bubble mood!
  let mood: DialogueMood = 'warm';
  if (/!|โอ้โห|ว้าว|สุดยอด|เจ๋ง/.test(p) && speaker !== 'ahgong') {
    mood = 'shout';
  } else if (/\?|ทำไม|ยังไง|ตรงไหน|เหรอครับ|ไหมครับ/.test(p)) {
    mood = speaker === 'munich' ? 'dreamy' : 'question';
  } else if (speaker === 'munich') {
    mood = 'dreamy';
  } else if (speaker === 'pheem') {
    mood = 'shout';
  }

  return { speaker, mood };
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

    if (/^\*\*หมวดหมู่:\*\*/.test(raw) && raw.includes('ผู้เขียน:')) {
      i++;
      continue;
    }

    const hMatch = raw.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const levelRaw = hMatch[1].length;
      const cleanTitle = stripOuterBold(hMatch[2].trim());

      if (
        !skippedFirstTitle &&
        (levelRaw === 1 || cleanTitle.slice(0, 24) === articleTitle.slice(0, 24))
      ) {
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
              references.push({
                label: itemText.replace(bareUrl[1], '').trim() || bareUrl[1],
                url: bareUrl[1],
              });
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

    if (inReferences) {
      const linkMatch = raw.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
      if (linkMatch) {
        references.push({ label: linkMatch[1], url: linkMatch[2] });
      }
      i++;
      continue;
    }

    if (/^\*?\(หมายเหตุ/.test(raw)) {
      const cleanNote = raw.replace(/^\*|\*$/g, '').trim();
      blocks.push({ type: 'note', text: cleanNote });
      i++;
      continue;
    }

    const dlg = detectDialogue(raw);
    if (dlg) {
      blocks.push({
        type: 'dialogue',
        speaker: dlg.speaker,
        mood: dlg.mood,
        text: raw,
      });
    } else {
      blocks.push({ type: 'paragraph', text: raw });
    }
    i++;
  }

  return { headings, blocks, references };
}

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
