import React from 'react';

interface InlineRichTextProps {
  text: string;
}

/**
 * Safely renders inline Markdown (**bold**, *italic*, [text](url)) as React nodes
 * without dangerouslySetInnerHTML.
 */
export function InlineRichText({ text }: InlineRichTextProps) {
  const tokenRegex = /(\[[^\]]+\]\(https?:\/\/[^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;

        const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
        if (linkMatch) {
          return (
            <a
              key={idx}
              href={linkMatch[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-amber-500/60 underline-offset-4 hover:decoration-amber-600"
            >
              {linkMatch[1]}
            </a>
          );
        }

        const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
        if (boldMatch) {
          return <strong key={idx}>{boldMatch[1]}</strong>;
        }

        const italicMatch = part.match(/^\*([^*\n]+)\*$/);
        if (italicMatch) {
          return (
            <em key={idx} className="italic">
              {italicMatch[1]}
            </em>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
