import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  maxHeightClass?: string;
  onDownload?: () => void;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'text',
  filename,
  maxHeightClass = 'max-h-[460px]',
  onDownload,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="rounded-lg border border-white/10 bg-[#181825] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-white/10 bg-[#1E1E2E]">
        <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
          {filename && <span className="font-mono text-slate-200 truncate">{filename}</span>}
          {filename && <span aria-hidden="true">·</span>}
          <span className="uppercase tracking-wider">{language}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              copied
                ? 'bg-[#50FA7B]/15 text-[#50FA7B]'
                : 'text-slate-300 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre
        className={`p-4 text-[13px] leading-relaxed font-mono tabular-nums text-slate-200 overflow-auto ${maxHeightClass}`}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};
