"use client";

import { useEffect, useRef } from "react";

type Props = {
  value: string;
  onChange: (html: string) => void;
};

function cmd(command: string, value?: string) {
  document.execCommand(command, false, value);
}

function safeLinkUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (raw.startsWith("/") || raw.startsWith("#")) return raw;
  try {
    const url = new URL(raw);
    if (["http:", "https:", "mailto:", "tel:"].includes(url.protocol)) return raw;
  } catch {}
  return null;
}

function safeImageUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (raw.startsWith("/")) return raw;
  try {
    const url = new URL(raw);
    if (["http:", "https:"].includes(url.protocol)) return raw;
  } catch {}
  return null;
}

function ToolButton({
  label,
  onAction,
  title,
}: {
  label: string;
  onAction: () => void;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onAction();
      }}
      className="inline-flex h-8 min-w-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] px-2 text-[11px] font-semibold tracking-[0.06em] text-[#E8EBF1] transition-colors hover:bg-white/10"
    >
      {label}
    </button>
  );
}

export default function PostEditor({ value, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.innerHTML !== value) el.innerHTML = value;
  }, [value]);

  function emit() {
    onChange(ref.current?.innerHTML ?? "");
  }

  function insertImage() {
    const url = window.prompt("Image URL (https://… or /path.webp)");
    const safe = url ? safeImageUrl(url) : null;
    if (!safe) {
      if (url) window.alert("Use an https:// URL or a /path image.");
      return;
    }
    cmd("insertImage", safe);
    emit();
  }

  function setBlock(tag: "P" | "H2" | "H3" | "BLOCKQUOTE") {
    cmd("formatBlock", tag);
    emit();
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0B1C33]">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-white/[0.03] p-2">
        <ToolButton label="B" title="Bold" onAction={() => { cmd("bold"); emit(); }} />
        <ToolButton label="I" title="Italic" onAction={() => { cmd("italic"); emit(); }} />
        <ToolButton label="U" title="Underline" onAction={() => { cmd("underline"); emit(); }} />
        <span className="mx-1 h-5 w-px bg-white/10" />
        <ToolButton label="P" title="Paragraph" onAction={() => setBlock("P")} />
        <ToolButton label="H2" title="Heading 2" onAction={() => setBlock("H2")} />
        <ToolButton label="H3" title="Heading 3" onAction={() => setBlock("H3")} />
        <ToolButton label="“" title="Quote" onAction={() => setBlock("BLOCKQUOTE")} />
        <span className="mx-1 h-5 w-px bg-white/10" />
        <ToolButton label="• List" title="Bullet list" onAction={() => { cmd("insertUnorderedList"); emit(); }} />
        <ToolButton label="1. List" title="Numbered list" onAction={() => { cmd("insertOrderedList"); emit(); }} />
        <span className="mx-1 h-5 w-px bg-white/10" />
        <ToolButton label="Left" title="Align left" onAction={() => { cmd("justifyLeft"); emit(); }} />
        <ToolButton label="Center" title="Align center" onAction={() => { cmd("justifyCenter"); emit(); }} />
        <ToolButton label="Right" title="Align right" onAction={() => { cmd("justifyRight"); emit(); }} />
        <span className="mx-1 h-5 w-px bg-white/10" />
        <label className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 text-[11px] font-semibold text-[#E8EBF1]">
          Size
          <select
            defaultValue="3"
            onMouseDown={(e) => e.stopPropagation()}
            onChange={(e) => {
              cmd("fontSize", e.target.value);
              emit();
            }}
            className="bg-transparent text-[11px] text-[#E8EBF1] outline-none"
          >
            <option value="2" className="bg-[#000f23]">Small</option>
            <option value="3" className="bg-[#000f23]">Normal</option>
            <option value="4" className="bg-[#000f23]">Large</option>
            <option value="5" className="bg-[#000f23]">XL</option>
            <option value="6" className="bg-[#000f23]">Huge</option>
          </select>
        </label>
        <ToolButton
          label="Link"
          title="Insert link"
          onAction={() => {
            const answer = window.prompt("Link URL (https://… or /path)");
            const safe = answer ? safeLinkUrl(answer) : null;
            if (!safe) {
              if (answer) window.alert("Use an https://, mailto:, tel:, /path, or #anchor link.");
              return;
            }
            cmd("createLink", safe);
            emit();
          }}
        />
        <ToolButton label="Image" title="Insert image by URL" onAction={insertImage} />
        <ToolButton label="Clear" title="Clear formatting" onAction={() => { cmd("removeFormat"); emit(); }} />
      </div>

      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        className="journal-body min-h-[420px] max-w-none px-5 py-4 outline-none focus:bg-white/[0.01]"
        data-placeholder="Write your story here…"
      />
      <style jsx>{`
        [contenteditable][data-placeholder]:empty::before {
          content: attr(data-placeholder);
          color: rgba(199, 204, 214, 0.45);
        }
      `}</style>
    </div>
  );
}
