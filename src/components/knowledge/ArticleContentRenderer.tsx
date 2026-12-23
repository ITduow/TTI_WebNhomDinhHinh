import React from "react";
import Link from "next/link";

export const ARTICLE_CATEGORIES = [
  { code: "ky-thuat", label: "Kỹ thuật 6063-T5" },
  { code: "so-sanh", label: "So sánh mã nhôm" },
  { code: "phu-kien", label: "Phụ kiện lắp ráp" },
  { code: "huong-dan", label: "Hướng dẫn cắt & Dự toán" },
] as const;

export const ARTICLE_CATEGORY_MAP = new Map<string, string>(
  ARTICLE_CATEGORIES.map((c) => [c.code, c.label])
);

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface TocHeading {
  id: string;
  text: string;
}

export function extractArticleToc(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      const text = line.replace(/^##\s+/, "").trim();
      headings.push({ id: slugifyHeading(text), text });
    }
  }
  return headings;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      const isInternal = href.startsWith("/");
      nodes.push(
        isInternal ? (
          <Link
            key={`lnk-${keyIdx++}`}
            href={href}
            className="font-semibold text-[#004C97] underline decoration-[#004C97]/40 underline-offset-2 hover:text-[#002F6C] hover:decoration-[#002F6C]"
          >
            {label}
          </Link>
        ) : (
          <a
            key={`ext-${keyIdx++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#004C97] underline"
          >
            {label}
          </a>
        )
      );
    } else if (match[4]) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-[#002F6C]">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded border border-[#DCE5F0] bg-[#F4F8FC] px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[#004C97]"
        >
          {match[5]}
        </code>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export function ArticleContentRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // H2 Heading
    if (line.startsWith("## ")) {
      const text = line.replace(/^##\s+/, "").trim();
      const id = slugifyHeading(text);
      blocks.push(
        <h2
          key={`h2-${i}`}
          id={id}
          className="mt-8 scroll-mt-24 border-l-4 border-[#004C97] pl-3 text-xl font-extrabold text-[#002F6C] first:mt-0 sm:text-2xl"
        >
          {text}
        </h2>
      );
      i++;
      continue;
    }

    // H3 Heading
    if (line.startsWith("### ")) {
      const text = line.replace(/^###\s+/, "").trim();
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="mt-6 text-base font-extrabold text-[#002F6C] sm:text-lg"
        >
          {text}
        </h3>
      );
      i++;
      continue;
    }

    // Markdown Table
    if (line.startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const parseRow = (row: string) =>
        row
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(tableLines[0]);
      const dataRows = tableLines
        .slice(2) // skip separator row
        .map(parseRow)
        .filter((r) => r.length > 0);

      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-5 overflow-x-auto rounded-xl border border-[#DCE5F0]"
        >
          <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
            <thead className="border-b border-[#DCE5F0] bg-[#F4F8FC] text-[11px] font-extrabold uppercase tracking-wider text-[#002F6C]">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3.5 py-2.5">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F8] bg-white">
              {dataRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#F8FBFF]">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3.5 py-2.5 text-slate-700 ${
                        cIdx === 0 ? "font-mono font-bold text-[#004C97]" : ""
                      }`}
                    >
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

    // Unordered List
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().replace(/^-\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2 pl-5 list-disc text-sm leading-relaxed text-slate-700 sm:text-[15px]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-4 space-y-2 pl-5 list-decimal text-sm leading-relaxed text-slate-700 sm:text-[15px]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    blocks.push(
      <p
        key={`p-${i}`}
        className="my-3.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]"
      >
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="max-w-none">{blocks}</div>;
}
