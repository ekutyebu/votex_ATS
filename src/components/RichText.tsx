'use client';

import React from 'react';

interface RichTextProps {
  content: string;
  className?: string;
  isUser?: boolean;
}

export default function RichText({ content, className = '', isUser = false }: RichTextProps) {
  if (isUser) {
    return <span className={`whitespace-pre-wrap ${className}`}>{content}</span>;
  }

  // Parse lines and blocks
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let listItems: React.ReactNode[] = [];
  let listType: 'bullet' | 'number' | null = null;

  const flushList = () => {
    if (listItems.length > 0) {
      if (listType === 'bullet') {
        elements.push(
          <ul key={`ul-${elements.length}`} className="my-1.5 space-y-1 pl-1">
            {listItems}
          </ul>
        );
      } else {
        elements.push(
          <ol key={`ol-${elements.length}`} className="my-1.5 space-y-1 pl-1">
            {listItems}
          </ol>
        );
      }
      listItems = [];
      listType = null;
    }
  };

  const flushCodeBlock = () => {
    if (codeBlockContent.length > 0) {
      elements.push(
        <div
          key={`code-${elements.length}`}
          className="my-2 p-2.5 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] overflow-x-auto border border-slate-800 shadow-inner"
        >
          <pre>{codeBlockContent.join('\n')}</pre>
        </div>
      );
      codeBlockContent = [];
    }
  };

  // Helper to parse inline markdown (bold, code, percentages, FCFA)
  const parseInline = (text: string): React.ReactNode => {
    if (!text) return null;

    // Pattern to catch **bold**, `code`, percentages like 92.5%, and currency like 35 000 000 FCFA
    const regex = /(\*\*[^*]+\*\*|`[^`]+`|\b\d{1,3}(?:\.\d+)?%|\b[\d\s,]+(?:\s+FCFA)\b)/g;
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      if (!part) return null;

      // Bold: **text**
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }

      // Inline code: `text`
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 rounded-md bg-slate-200/90 text-rose-700 font-mono text-[10px] font-semibold border border-slate-300/50"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // Percentage / AI Match Score: e.g. 92% or 88.5%
      if (/^\d{1,3}(?:\.\d+)?%$/.test(part)) {
        const val = parseFloat(part);
        const isHigh = val >= 75;
        const isMid = val >= 50 && val < 75;
        const badgeColor = isHigh
          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
          : isMid
          ? 'bg-amber-100 text-amber-800 border-amber-300'
          : 'bg-rose-100 text-rose-800 border-rose-300';

        return (
          <span
            key={idx}
            className={`inline-flex items-center px-1.5 py-0.2 rounded-md font-mono text-[10px] font-bold border ${badgeColor} mx-0.5`}
          >
            {part}
          </span>
        );
      }

      // FCFA Currency amounts: e.g. 25 000 000 FCFA
      if (/\bFCFA\b/.test(part)) {
        return (
          <span
            key={idx}
            className="inline-flex items-center px-1.5 py-0.2 rounded-md bg-amber-50 text-amber-900 border border-amber-200/80 font-mono text-[10px] font-bold mx-0.5"
          >
            {part}
          </span>
        );
      }

      return <span key={idx}>{part}</span>;
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Code block fences
    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        flushCodeBlock();
        inCodeBlock = false;
      } else {
        flushList();
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(rawLine);
      continue;
    }

    // Horizontal divider
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      flushList();
      elements.push(<hr key={`hr-${i}`} className="my-2 border-slate-200" />);
      continue;
    }

    // Blank line
    if (!trimmed) {
      flushList();
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h4 key={`h4-${i}`} className="font-extrabold text-slate-900 text-xs mt-2.5 mb-1 flex items-center space-x-1.5">
          <span className="w-1.5 h-3 bg-rose-600 rounded-sm inline-block"></span>
          <span>{parseInline(trimmed.substring(4))}</span>
        </h4>
      );
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h3 key={`h3-${i}`} className="font-extrabold text-slate-900 text-sm mt-3 mb-1.5 flex items-center space-x-1.5">
          <span className="w-2 h-3.5 bg-rose-600 rounded-sm inline-block"></span>
          <span>{parseInline(trimmed.substring(3))}</span>
        </h3>
      );
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushList();
      elements.push(
        <h2 key={`h2-${i}`} className="font-black text-slate-950 text-base mt-3 mb-2 flex items-center space-x-2">
          <span className="w-2.5 h-4 bg-rose-600 rounded-sm inline-block"></span>
          <span>{parseInline(trimmed.substring(2))}</span>
        </h2>
      );
      continue;
    }

    // Bullet points: • or - or *
    const bulletMatch = trimmed.match(/^([•\-\*])\s+(.+)$/);
    if (bulletMatch) {
      if (listType !== 'bullet') {
        flushList();
        listType = 'bullet';
      }
      listItems.push(
        <li key={`li-${i}`} className="flex items-start space-x-2 text-slate-700 leading-snug">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
          <span className="flex-1">{parseInline(bulletMatch[2])}</span>
        </li>
      );
      continue;
    }

    // Numbered lists: 1. or 2.
    const numMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numMatch) {
      if (listType !== 'number') {
        flushList();
        listType = 'number';
      }
      listItems.push(
        <li key={`num-${i}`} className="flex items-start space-x-2 text-slate-700 leading-snug">
          <span className="px-1.5 py-0.2 rounded bg-slate-200 font-mono text-[9px] font-bold text-slate-700 mt-0.5 shrink-0">
            {numMatch[1]}
          </span>
          <span className="flex-1">{parseInline(numMatch[2])}</span>
        </li>
      );
      continue;
    }

    // Normal paragraph line
    flushList();
    elements.push(
      <p key={`p-${i}`} className="text-slate-800 leading-relaxed my-1">
        {parseInline(rawLine)}
      </p>
    );
  }

  flushList();
  if (inCodeBlock) flushCodeBlock();

  return <div className={`rich-text space-y-0.5 text-xs ${className}`}>{elements}</div>;
}