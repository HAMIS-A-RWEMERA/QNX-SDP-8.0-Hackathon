import React from 'react';
import { AlertCircle, BookOpen, Loader2 } from 'lucide-react';
import { CodelabResult, TargetConfig } from '../types/qnx';
import { DEFAULT_CODELAB_TOPICS } from '../data/qnxPresets';
import { CodeBlock } from './CodeBlock';

interface CodelabTabProps {
  config: TargetConfig;
  topic: string;
  onTopicChange: (val: string) => void;
  result: CodelabResult | null;
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
  onLoadTemplate: () => void;
}

function downloadFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Lightweight safe Markdown renderer using React elements (no raw HTML injection).
 */
const SafeMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={i} className="text-sm font-semibold text-white pt-2">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={i} className="text-base font-semibold text-white pt-2">
              {trimmed.slice(3)}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={i} className="text-lg font-semibold text-white pt-2">
              {trimmed.slice(2)}
            </h2>
          );
        }
        if (trimmed.startsWith('```')) {
          const lines = trimmed.split('\n');
          const codeBody = lines.slice(1, lines[lines.length - 1] === '```' ? -1 : undefined).join('\n');
          return (
            <pre
              key={i}
              className="p-3 rounded-md bg-[#181825] border border-white/10 font-mono text-xs text-slate-200 overflow-x-auto"
            >
              <code>{codeBody}</code>
            </pre>
          );
        }
        if (trimmed.split('\n').every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
          return (
            <ul key={i} className="list-disc pl-5 space-y-1">
              {trimmed.split('\n').map((line, li) => (
                <li key={li}>{line.trim().slice(2)}</li>
              ))}
            </ul>
          );
        }
        const parts = trimmed.split(/(`[^`]+`)/g);
        return (
          <p key={i}>
            {parts.map((part, pi) =>
              part.startsWith('`') && part.endsWith('`') ? (
                <code
                  key={pi}
                  className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[12px] text-[#00E5FF]"
                >
                  {part.slice(1, -1)}
                </code>
              ) : (
                <React.Fragment key={pi}>{part}</React.Fragment>
              ),
            )}
          </p>
        );
      })}
    </div>
  );
};

export const CodelabTab: React.FC<CodelabTabProps> = ({
  config,
  topic,
  onTopicChange,
  result,
  loading,
  error,
  onGenerate,
  onLoadTemplate,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Instant Codelab &amp; Tutorial Generator
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Generate a hands-on <code className="text-slate-200">{config.sdpVersion}</code> guide with objectives, compilable C/C++ source, <code className="text-slate-200">qcc</code> build commands, and QEMU verification steps.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLoadTemplate}
            disabled={loading}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            Load Template
          </button>
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading || !topic.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1220] bg-[#00E5FF] hover:bg-[#33EAFF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <BookOpen className="w-3.5 h-3.5" />
            )}
            Create Interactive Codelab
          </button>
        </div>
      </div>

      <section className="space-y-3">
        <label htmlFor="codelab-topic" className="block text-xs font-medium text-slate-300">
          QNX Subtopic or Application Goal
        </label>
        <input
          id="codelab-topic"
          type="text"
          value={topic}
          onChange={(e) => onTopicChange(e.target.value)}
          placeholder="e.g., Writing a Zero-Copy Shared Memory Driver on QNX SDP 8.0"
          className="w-full px-4 py-2.5 text-sm bg-[#181825] text-slate-100 placeholder:text-slate-500 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40"
        />
        <div className="flex flex-wrap gap-2 pt-1">
          {DEFAULT_CODELAB_TOPICS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onTopicChange(suggestion)}
              className="px-2.5 py-1.5 text-xs text-slate-300 bg-[#252536] hover:bg-[#2F2F44] border border-white/8 rounded-md transition-colors cursor-pointer"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
          <div className="space-y-1">
            <div className="font-medium text-rose-100">Codelab generation failed</div>
            <p className="text-xs text-rose-200/90">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-lg border border-white/10 bg-[#181825] p-12 flex flex-col items-center justify-center gap-3 text-slate-300">
          <Loader2 className="w-6 h-6 text-[#00E5FF] animate-spin" />
          <div className="text-sm font-medium">
            Drafting codelab walkthrough and C/C++ example...
          </div>
        </div>
      ) : result ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-xl font-semibold text-white">{result.title}</h2>
              <div className="text-xs text-slate-400 mt-1 font-mono">
                {config.architecture}
                <span aria-hidden="true" className="mx-2">·</span>
                ~{result.estimatedMinutes} min
                <span aria-hidden="true" className="mx-2">·</span>
                Source: {result.source === 'gemini' ? 'Gemini API' : 'Offline Template'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => downloadFile('codelab.md', result.markdown)}
              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors cursor-pointer"
            >
              Export Markdown
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#252536] border border-white/10 rounded-lg p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-white">Objectives</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {result.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>

            <div className="bg-[#252536] border border-white/10 rounded-lg p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-white">Prerequisites</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                {result.prerequisites.map((pre, idx) => (
                  <li key={idx}>{pre}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-[#252536] border border-white/10 rounded-lg p-6">
            <SafeMarkdown text={result.markdown} />
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">Complete Source Code</h3>
            <CodeBlock
              code={result.sourceCode}
              language="c"
              filename={result.sourceFilename}
              onDownload={() => downloadFile(result.sourceFilename, result.sourceCode)}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">
                Build Command (qcc)
              </div>
              <CodeBlock code={result.buildCommand} language="bash" maxHeightClass="max-h-24" />
            </div>
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">
                QEMU Verification Command
              </div>
              <CodeBlock code={result.verifyCommand} language="bash" maxHeightClass="max-h-24" />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-white/15 bg-[#181825]/60 p-10 text-center space-y-2">
          <div className="text-sm font-medium text-slate-200">
            No codelab generated yet
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Pick a suggested topic or describe your own QNX application goal, then click &ldquo;Create Interactive Codelab&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
};
