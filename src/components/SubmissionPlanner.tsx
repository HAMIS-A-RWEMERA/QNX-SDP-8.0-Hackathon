import { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import {
  CHECKLIST_ITEMS,
  COMMAND_SNIPPETS,
  TRACKS,
  TrackId,
} from '../data/hackathonData';

export interface SubmissionDraft {
  projectTitle: string;
  targetRuntime: 'QEMU (x86_64 / aarch64le)' | 'Raspberry Pi 5' | 'Both QEMU and Raspberry Pi 5';
  repoUrl: string;
  demoVideoUrl: string;
  upstreamPrUrl: string;
  codelabUrl: string;
  summary: string;
}

interface SubmissionPlannerProps {
  selectedTrackId: TrackId;
  onSelectTrack: (id: TrackId) => void;
  includeCodelabBonus: boolean;
  onToggleCodelabBonus: (next: boolean) => void;
  checkedIds: Record<string, boolean>;
  onToggleCheck: (id: string) => void;
  onResetChecklist: () => void;
  draft: SubmissionDraft;
  onChangeDraft: (next: SubmissionDraft) => void;
}

export function SubmissionPlanner({
  selectedTrackId,
  onSelectTrack,
  includeCodelabBonus,
  onToggleCodelabBonus,
  checkedIds,
  onToggleCheck,
  onResetChecklist,
  draft,
  onChangeDraft,
}: SubmissionPlannerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const activeTrack = TRACKS.find((t) => t.id === selectedTrackId) ?? TRACKS[0];

  const visibleItems = useMemo(
    () =>
      CHECKLIST_ITEMS.filter((item) => {
        if (item.conditionalTrack && item.conditionalTrack !== selectedTrackId) {
          return false;
        }
        if (item.conditionalBonus === 'codelab' && !includeCodelabBonus) {
          return false;
        }
        return true;
      }),
    [selectedTrackId, includeCodelabBonus]
  );

  const completedCount = visibleItems.filter((item) => checkedIds[item.id]).length;
  const progressPct =
    visibleItems.length > 0 ? Math.round((completedCount / visibleItems.length) * 100) : 0;

  const groupedItems = useMemo(() => {
    const groups: Array<'Core Deliverables' | 'Technical Verification' | 'Optional & Bonus'> = [
      'Core Deliverables',
      'Technical Verification',
      'Optional & Bonus',
    ];
    return groups
      .map((name) => ({
        name,
        items: visibleItems.filter((item) => item.group === name),
      }))
      .filter((g) => g.items.length > 0);
  }, [visibleItems]);

  const markdownBrief = useMemo(() => {
    const lines = [
      `# ${draft.projectTitle.trim() || 'Untitled QNX 8.0 Project'}`,
      '',
      `- **Track:** ${activeTrack.name}`,
      `- **Target Platform:** QNX SDP 8.0 on ${draft.targetRuntime}`,
      `- **Repository:** ${draft.repoUrl.trim() || 'https://github.com/your-org/your-repo'}`,
      `- **Demo Video (<3:00):** ${draft.demoVideoUrl.trim() || 'https://youtube.com/watch?v=...'}`,
    ];

    if (selectedTrackId === 'open-source-ports') {
      lines.push(
        `- **Upstream Project / PR:** ${draft.upstreamPrUrl.trim() || 'https://github.com/upstream/project/pull/...'}`
      );
    }

    if (includeCodelabBonus) {
      lines.push(
        `- **Codelab / Tutorial URL:** ${draft.codelabUrl.trim() || 'https://...'}`
      );
    }

    lines.push(
      '',
      '## Overview & Why QNX 8.0',
      draft.summary.trim() ||
        'Describe the real-time or mission-critical problem, how your processes communicate, and why QNX SDP 8.0 fits.',
      '',
      '## Build & Run Instructions',
      '```bash',
      'source "$HOME/qnx800/qnxsdp-env.sh"',
      'qcc -Vgcc_ntoaarch64le -O2 -Wall -o bin/app src/main.c',
      '```',
      '',
      '## Readiness Snapshot',
      ...visibleItems.map((item) => `- [${checkedIds[item.id] ? 'x' : ' '}] ${item.label}`),
      ''
    );

    return lines.join('\n');
  }, [draft, activeTrack.name, selectedTrackId, includeCodelabBonus, visibleItems, checkedIds]);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  const downloadMarkdown = () => {
    const slug = (draft.projectTitle.trim() || 'qnx-2026-submission')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([markdownBrief], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'qnx-2026-submission'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    onResetChecklist();
    setConfirmReset(false);
  };

  return (
    <section id="checklist" className="py-14 md:py-16 border-t border-[#DDE3EC]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#475569]">Saved locally in your browser</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220]">
              Submission readiness checklist & brief builder
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-sm font-semibold tabular-nums text-[#0B1220]">
              {completedCount} / {visibleItems.length} complete ({progressPct}%)
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE3EC] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0B1220] hover:border-[#94A3B8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {confirmReset ? 'Confirm reset' : 'Reset'}
            </button>
          </div>
        </div>

        <div className="mb-8 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <div
            className="h-full rounded-full bg-[#0057B8] transition-transform duration-200 origin-left"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Track-aware checklist */}
          <div className="lg:col-span-6 space-y-6">
            {groupedItems.map((group) => (
              <div
                key={group.name}
                className="rounded-lg border border-[#DDE3EC] bg-white overflow-hidden"
              >
                <div className="border-b border-[#DDE3EC] bg-[#F6F8FB] px-5 py-3">
                  <h3 className="text-xs font-semibold text-[#475569]">{group.name}</h3>
                </div>
                <ul className="divide-y divide-[#EDF1F6]">
                  {group.items.map((item) => {
                    const isChecked = Boolean(checkedIds[item.id]);
                    return (
                      <li key={item.id}>
                        <label className="flex items-start gap-3.5 px-5 py-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggleCheck(item.id)}
                            className="mt-0.5 h-4 w-4 rounded border-[#C6D0DE] accent-[#0057B8] shrink-0"
                          />
                          <span className="space-y-1">
                            <span
                              className={`block text-sm font-semibold ${
                                isChecked
                                  ? 'text-[#64748B] line-through decoration-[#94A3B8]'
                                  : 'text-[#0B1220]'
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="block text-xs leading-relaxed text-[#475569]">
                              {item.detail}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* Right: Devpost Markdown Brief Builder */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-lg border border-[#DDE3EC] bg-white p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-[#DDE3EC] pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1220]">
                    Devpost submission draft
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Generate a clean Markdown README & Devpost summary
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyText('brief', markdownBrief)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0057B8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#004494] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedId === 'brief' ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy Markdown
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={downloadMarkdown}
                    aria-label="Download submission brief as Markdown"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE3EC] bg-white px-3 py-2 text-xs font-semibold text-[#0B1220] hover:border-[#94A3B8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    .md
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-[#334155]">Project title</span>
                  <input
                    type="text"
                    value={draft.projectTitle}
                    onChange={(e) =>
                      onChangeDraft({ ...draft, projectTitle: e.target.value })
                    }
                    placeholder="e.g., Deterministic CAN-FD Fault Monitor"
                    className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155]">Primary track</span>
                  <select
                    value={selectedTrackId}
                    onChange={(e) => onSelectTrack(e.target.value as TrackId)}
                    className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220]"
                  >
                    {TRACKS.map((track) => (
                      <option key={track.id} value={track.id}>
                        {track.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155]">Target runtime</span>
                  <select
                    value={draft.targetRuntime}
                    onChange={(e) =>
                      onChangeDraft({
                        ...draft,
                        targetRuntime: e.target.value as SubmissionDraft['targetRuntime'],
                      })
                    }
                    className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220]"
                  >
                    <option value="QEMU (x86_64 / aarch64le)">QEMU (x86_64 / aarch64le)</option>
                    <option value="Raspberry Pi 5">Raspberry Pi 5</option>
                    <option value="Both QEMU and Raspberry Pi 5">Both QEMU and Raspberry Pi 5</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155]">Public repository URL</span>
                  <input
                    type="url"
                    value={draft.repoUrl}
                    onChange={(e) => onChangeDraft({ ...draft, repoUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#334155]">YouTube demo URL (&lt;3:00)</span>
                  <input
                    type="url"
                    value={draft.demoVideoUrl}
                    onChange={(e) => onChangeDraft({ ...draft, demoVideoUrl: e.target.value })}
                    placeholder="https://youtu.be/..."
                    className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8]"
                  />
                </label>

                {selectedTrackId === 'open-source-ports' && (
                  <label className="block space-y-1.5 sm:col-span-2">
                    <span className="text-xs font-semibold text-[#334155]">
                      Upstream project / pull request URL
                    </span>
                    <input
                      type="url"
                      value={draft.upstreamPrUrl}
                      onChange={(e) =>
                        onChangeDraft({ ...draft, upstreamPrUrl: e.target.value })
                      }
                      placeholder="https://github.com/upstream/repo/pull/123"
                      className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8]"
                    />
                  </label>
                )}

                <div className="sm:col-span-2 flex items-center justify-between gap-4 border-t border-[#EDF1F6] pt-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeCodelabBonus}
                      onChange={(e) => onToggleCodelabBonus(e.target.checked)}
                      className="h-4 w-4 rounded border-[#C6D0DE] accent-[#0057B8]"
                    />
                    Include Best Codelab / Tutorial URL ($3,500 bonus)
                  </label>
                </div>

                {includeCodelabBonus && (
                  <label className="block space-y-1.5 sm:col-span-2">
                    <span className="text-xs font-semibold text-[#334155]">
                      Codelab or tutorial URL
                    </span>
                    <input
                      type="url"
                      value={draft.codelabUrl}
                      onChange={(e) => onChangeDraft({ ...draft, codelabUrl: e.target.value })}
                      placeholder="https://dev.to/..."
                      className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8]"
                    />
                  </label>
                )}

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-[#334155]">
                    Architecture summary & why QNX 8.0
                  </span>
                  <textarea
                    rows={3}
                    value={draft.summary}
                    onChange={(e) => onChangeDraft({ ...draft, summary: e.target.value })}
                    placeholder="Outline processes, IPC/PPS channels, measured latency or test outcome..."
                    className="w-full rounded-md border border-[#C6D0DE] bg-white px-3 py-2 text-sm text-[#0B1220] placeholder:text-[#94A3B8] resize-y"
                  />
                </label>
              </div>
            </div>

            {/* Starter README Command Reference */}
            <div className="rounded-lg border border-[#DDE3EC] bg-white p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#0B1220]">
                  README build snippet templates
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Copyable QNX SDP 8.0 starter commands to verify against your own environment
                </p>
              </div>
              <div className="space-y-3">
                {COMMAND_SNIPPETS.map((snippet) => (
                  <div
                    key={snippet.id}
                    className="rounded-md border border-[#DDE3EC] bg-[#F6F8FB] overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-[#DDE3EC] px-3.5 py-2">
                      <div>
                        <p className="text-xs font-semibold text-[#0B1220]">{snippet.title}</p>
                        <p className="text-[11px] text-[#64748B]">{snippet.context}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(snippet.id, snippet.code)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#0057B8] hover:bg-white transition-colors cursor-pointer shrink-0"
                      >
                        {copiedId === snippet.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto px-3.5 py-3 font-mono text-xs leading-relaxed text-[#1E293B]">
                      <code>{snippet.code}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
