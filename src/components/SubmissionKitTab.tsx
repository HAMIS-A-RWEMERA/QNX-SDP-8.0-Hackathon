import React, { useMemo } from 'react';
import { Check, Download, Minus } from 'lucide-react';
import {
  BuildGenerationResult,
  CodelabResult,
  DiagnosticResult,
  TargetConfig,
} from '../types/qnx';
import { generateSubmissionMarkdown } from '../data/qnxPresets';
import { CodeBlock } from './CodeBlock';

interface SubmissionKitTabProps {
  config: TargetConfig;
  buildResult: BuildGenerationResult | null;
  diagnosticResult: DiagnosticResult | null;
  codelabResult: CodelabResult | null;
}

function downloadFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const SubmissionKitTab: React.FC<SubmissionKitTabProps> = ({
  config,
  buildResult,
  diagnosticResult,
  codelabResult,
}) => {
  const { readme, pitch } = useMemo(
    () =>
      generateSubmissionMarkdown({
        config,
        buildResult,
        diagnosticResult,
        codelabResult,
      }),
    [config, buildResult, diagnosticResult, codelabResult],
  );

  const sessionArtifacts = [
    {
      name: 'Target IFS Buildfile & QEMU Script',
      ready: Boolean(buildResult),
      detail: buildResult ? buildResult.summary : 'Generate in Tab 1',
    },
    {
      name: 'Error Doctor Diagnostic',
      ready: Boolean(diagnosticResult),
      detail: diagnosticResult ? diagnosticResult.title : 'Run analysis in Tab 2',
    },
    {
      name: 'Interactive Codelab Guide',
      ready: Boolean(codelabResult),
      detail: codelabResult ? codelabResult.title : 'Create codelab in Tab 3',
    },
  ];

  const readyCount = sessionArtifacts.filter((a) => a.ready).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Devpost Submission Kit
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Auto-assembled project summary, GitHub-ready <code className="text-slate-200">README.md</code>, and submission elevator pitch based on your active QNX DevPilot session.
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadFile('README.md', readme)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1220] bg-[#00E5FF] hover:bg-[#33EAFF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download README.md
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#252536] border border-white/10 rounded-lg p-4">
          <div className="text-xs text-slate-400">Target Architecture</div>
          <div className="text-sm font-semibold text-white mt-1 truncate">
            {config.architecture}
          </div>
        </div>
        <div className="bg-[#252536] border border-white/10 rounded-lg p-4">
          <div className="text-xs text-slate-400">QNX Version</div>
          <div className="text-sm font-semibold font-mono text-white mt-1">
            {config.sdpVersion}
          </div>
        </div>
        <div className="bg-[#252536] border border-white/10 rounded-lg p-4">
          <div className="text-xs text-slate-400">Scheduling Policy</div>
          <div className="text-sm font-semibold font-mono text-white mt-1">
            {config.services.schedulingPolicy}
          </div>
        </div>
        <div className="bg-[#252536] border border-white/10 rounded-lg p-4">
          <div className="text-xs text-slate-400">Session Artifacts</div>
          <div className="text-sm font-semibold font-mono tabular-nums text-[#50FA7B] mt-1">
            {readyCount} / 3 ready
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-white">
          Session Artifact Breakdown
        </h2>
        <div className="rounded-lg border border-white/10 bg-[#181825] divide-y divide-white/8">
          {sessionArtifacts.map((item) => (
            <div
              key={item.name}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-2.5 text-slate-200 font-medium">
                {item.ready ? (
                  <Check className="w-4 h-4 text-[#50FA7B] shrink-0" />
                ) : (
                  <Minus className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span>{item.name}</span>
              </div>
              <div className="text-xs text-slate-400 sm:text-right truncate max-w-md">
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-white">
          Devpost Elevator Pitch
        </h2>
        <div className="bg-[#252536] border border-white/10 rounded-lg p-5 space-y-4">
          <p className="text-sm text-slate-200 leading-relaxed">{pitch}</p>
          <CodeBlock
            code={pitch}
            language="text"
            filename="devpost_pitch.txt"
            maxHeightClass="max-h-36"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-white">
          GitHub-Ready README.md
        </h2>
        <CodeBlock
          code={readme}
          language="markdown"
          filename="README.md"
          maxHeightClass="max-h-[480px]"
          onDownload={() => downloadFile('README.md', readme)}
        />
      </section>
    </div>
  );
};
