"use client";

import React from "react";
import { parseItalicSegments } from "@/lib/textFormat";

interface ItalicTextProps {
  text: string;
  className?: string;
}

export function ItalicText({ text, className }: ItalicTextProps) {
  const segments = parseItalicSegments(text);
  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.italic ? (
          <em key={idx} className="italic">
            {seg.text}
          </em>
        ) : (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        )
      )}
    </span>
  );
}
