import React from "react";
import { CheckCircle2 } from "lucide-react";

/**
 * Parses inline markdown bold (**text**) and italic (*text*) into React nodes.
 */
function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push(
        <strong key={key++} className="font-bold text-solar-navy">
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith("*") && raw.endsWith("*")) {
      tokens.push(
        <em key={key++} className="italic text-solar-navy/85">
          {raw.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export default function ArticleRenderer({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    // Skip empty lines
    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(
        <hr key={blockKey++} className="my-7 border-t border-solar-border/80" />
      );
      i++;
      continue;
    }

    // Headings (##, ###, ####)
    const headingMatch = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();
      if (level === 2) {
        blocks.push(
          <h2
            key={blockKey++}
            className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-8 mb-3"
          >
            {renderInline(headingText)}
          </h2>
        );
      } else if (level === 3) {
        blocks.push(
          <h3
            key={blockKey++}
            className="font-display font-extrabold text-xl sm:text-2xl text-solar-navy tracking-tight mt-7 mb-3 flex items-center gap-2.5"
          >
            <span className="w-1.5 h-6 bg-solar-amber rounded-full shrink-0" />
            <span>{renderInline(headingText)}</span>
          </h3>
        );
      } else {
        blocks.push(
          <h4
            key={blockKey++}
            className="font-display font-bold text-base sm:text-lg text-solar-navy mt-5 mb-2"
          >
            {renderInline(headingText)}
          </h4>
        );
      }
      i++;
      continue;
    }

    // Markdown Table (starts with |)
    if (trimmed.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }

      if (tableLines.length >= 2) {
        const parseRow = (rowStr: string) =>
          rowStr
            .split("|")
            .slice(1, -1)
            .map((cell) => cell.trim());

        const headers = parseRow(tableLines[0]);
        const isSeparator = (rowStr: string) =>
          /^[\|\s\-:]+$/.test(rowStr);
        const bodyRows = tableLines
          .slice(1)
          .filter((r) => !isSeparator(r))
          .map(parseRow);

        blocks.push(
          <div
            key={blockKey++}
            className="my-6 overflow-x-auto rounded-2xl border border-solar-border shadow-2xs"
          >
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-solar-navy text-white">
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-3 font-display font-bold tracking-wide"
                    >
                      {renderInline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-solar-border bg-white">
                {bodyRows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={rIdx % 2 === 1 ? "bg-solar-alabaster/60" : "bg-white"}
                  >
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3 text-solar-navy/90">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
    }

    // Ordered List (1. , 2. , etc.)
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={blockKey++} className="my-4 space-y-3">
          {listItems.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 bg-solar-alabaster/70 border border-solar-border/80 rounded-2xl px-4 py-3 text-sm sm:text-[15px] text-solar-navy/90 leading-relaxed"
            >
              <span className="w-6 h-6 rounded-full bg-solar-navy text-solar-amber font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet List (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={blockKey++} className="my-4 space-y-2.5">
          {listItems.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-sm sm:text-[15px] text-solar-navy/90 leading-relaxed pl-1"
            >
              <CheckCircle2 className="w-4 h-4 text-solar-emerald shrink-0 mt-1" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Standard Paragraph (collect consecutive plain text lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("|") &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    const paraText = paraLines.join(" ");
    const isItalicCallout =
      paraText.startsWith("*") &&
      paraText.endsWith("*") &&
      !paraText.startsWith("**");

    if (isItalicCallout) {
      blocks.push(
        <blockquote
          key={blockKey++}
          className="my-6 bg-solar-amber/10 border-l-4 border-solar-amber rounded-r-2xl px-5 py-4 text-sm sm:text-[15px] text-solar-navy leading-relaxed"
        >
          {renderInline(paraText)}
        </blockquote>
      );
    } else {
      blocks.push(
        <p
          key={blockKey++}
          className="text-sm sm:text-base text-solar-navy/85 leading-relaxed my-3.5 font-sans"
        >
          {renderInline(paraText)}
        </p>
      );
    }
  }

  return <div className="space-y-1">{blocks}</div>;
}
