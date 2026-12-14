import React from 'react';
import { AlertCircle, CheckCircle2, Loader2, Stethoscope } from 'lucide-react';
import { DiagnosticResult, TargetConfig } from '../types/qnx';
import { SAMPLE_LOGS } from '../data/qnxPresets';
import { CodeBlock } from './CodeBlock';

interface ErrorDoctorTabProps {
  config: TargetConfig;
  logInput: string;
  onLogInputChange: (val: string) => void;
  result: DiagnosticResult | null;
  loading: boolean;
  error: string | null;
  onDiagnose: () => void;
  onLoadOfflinePreview: () => void;
}

export const ErrorDoctorTab: React.FC<ErrorDoctorTabProps> = ({
  config,
  logInput,
  onLogInputChange,
  result,
  loading,
  error,
  onDiagnose,
  onLoadOfflinePreview,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            QNX Error Doctor &amp; Log Diagnostics
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Paste raw <code className="text-slate-200">slogger2</code> logs, <code className="text-slate-200">mkifs</code> build errors, or POSIX thread fault traces for root-cause analysis and patched code.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLoadOfflinePreview}
            disabled={loading || !logInput.trim()}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            Offline Preview
          </button>
          <button
            type="button"
            onClick={onDiagnose}
            disabled={loading || !logInput.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1220] bg-[#00E5FF] hover:bg-[#33EAFF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Stethoscope className="w-3.5 h-3.5" />
            )}
            Diagnose &amp; Fix Error
          </button>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Quick samples:</span>
          {SAMPLE_LOGS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onLogInputChange(sample.log)}
              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#252536] hover:bg-[#2F2F44] border border-white/10 rounded-md transition-colors cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>

        <textarea
          value={logInput}
          onChange={(e) => onLogInputChange(e.target.value)}
          rows={9}
          spellCheck={false}
          placeholder={`Paste slogger2 output, mkifs errors, or POSIX C/C++ crash trace for ${config.architecture} (${config.sdpVersion})...`}
          className="w-full p-4 text-[13px] leading-relaxed font-mono bg-[#181825] text-slate-100 placeholder:text-slate-500 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40 resize-y"
        />
      </section>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
          <div className="space-y-1">
            <div className="font-medium text-rose-100">Diagnostic failed</div>
            <p className="text-xs text-rose-200/90">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-lg border border-white/10 bg-[#181825] p-12 flex flex-col items-center justify-center gap-3 text-slate-300">
          <Loader2 className="w-6 h-6 text-[#00E5FF] animate-spin" />
          <div className="text-sm font-medium">
            Analyzing kernel &amp; POSIX semantics...
          </div>
        </div>
      ) : result ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h2 className="text-lg font-semibold text-white">{result.title}</h2>
              <div className="text-xs text-slate-400 mt-1">
                Severity: <span className={result.severity === 'Critical' ? 'text-rose-400 font-medium' : result.severity === 'High' ? 'text-amber-300 font-medium' : 'text-slate-200'}>{result.severity}</span>
                <span aria-hidden="true" className="mx-2">·</span>
                {result.category}
                <span aria-hidden="true" className="mx-2">·</span>
                Source: {result.source === 'gemini' ? 'Gemini API' : 'Offline Preview'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-2.5 bg-[#252536] border border-white/10 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-white">
                1. Root Cause Analysis
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {result.rootCause}
              </p>
            </div>

            <div className="space-y-2.5 bg-[#252536] border border-white/10 rounded-lg p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#50FA7B] shrink-0" />
                <h3 className="text-sm font-semibold text-white">
                  3. Preventative RTOS Best Practice
                </h3>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {result.bestPractice}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">
              2. Line-by-Line Fix &amp; Patched Output
            </h3>
            <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#181825]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-[#252536] text-slate-300">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Location</th>
                    <th className="px-4 py-2.5 font-medium">Detected Issue</th>
                    <th className="px-4 py-2.5 font-medium">Recommended Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-slate-300">
                  {result.lineByLineFix.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-mono text-[#00E5FF] whitespace-nowrap align-top">
                        {row.lineRef}
                      </td>
                      <td className="px-4 py-3 align-top leading-relaxed">
                        {row.issue}
                      </td>
                      <td className="px-4 py-3 align-top leading-relaxed text-[#50FA7B]">
                        {row.replacement}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <CodeBlock
              code={result.fixedCode}
              language="patch / source"
              filename="patched_snippet"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-300">
              Target Verification Command
            </div>
            <CodeBlock
              code={result.verificationCommand}
              language="sh"
              maxHeightClass="max-h-24"
            />
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-white/15 bg-[#181825]/60 p-10 text-center space-y-2">
          <div className="text-sm font-medium text-slate-200">
            Ready to inspect QNX logs
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Load one of the sample failures above or paste your own log output, then click &ldquo;Diagnose &amp; Fix Error&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
};
