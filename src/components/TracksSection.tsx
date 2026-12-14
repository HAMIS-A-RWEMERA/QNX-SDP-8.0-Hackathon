import { useState } from 'react';
import { Check, GitPullRequest, Terminal } from 'lucide-react';
import { HackathonTrack, TRACKS, TrackId } from '../data/hackathonData';

interface TracksSectionProps {
  selectedTrackId: TrackId;
  onSelectTrack: (trackId: TrackId) => void;
}

function ToolingDiagram() {
  return (
    <div className="flex h-full min-h-[168px] flex-col justify-center rounded-md bg-[#F1F5F9] p-5 border border-[#DDE3EC]">
      <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#334155]">
        <div className="flex flex-col items-start gap-1">
          <Terminal className="h-4 w-4 text-[#0057B8]" aria-hidden="true" />
          <span className="font-semibold text-[#0B1220]">Host CLI</span>
          <span className="text-[11px] text-[#64748B]">qcc / CMake</span>
        </div>
        <svg
          viewBox="0 0 80 20"
          className="h-5 w-16 text-[#94A3B8] shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 10H72M65 4L73 10L65 16" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="flex flex-col items-start gap-1">
          <span className="font-semibold text-[#0B1220]">QEMU / Target</span>
          <span className="text-[11px] text-[#64748B]">SDP 8.0 guest</span>
        </div>
        <svg
          viewBox="0 0 80 20"
          className="h-5 w-16 text-[#94A3B8] shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 10H72M65 4L73 10L65 16" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="flex flex-col items-start gap-1">
          <span className="font-semibold text-[#0B1220]">Trace Output</span>
          <span className="text-[11px] text-[#64748B]">IRQ / IPC log</span>
        </div>
      </div>
    </div>
  );
}

function PortsDiagram() {
  return (
    <div className="flex h-full min-h-[168px] flex-col justify-center rounded-md bg-[#F1F5F9] p-5 border border-[#DDE3EC]">
      <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#334155]">
        <div className="flex flex-col items-start gap-1">
          <GitPullRequest className="h-4 w-4 text-[#0057B8]" aria-hidden="true" />
          <span className="font-semibold text-[#0B1220]">Upstream OSS</span>
          <span className="text-[11px] text-[#64748B]">source repo</span>
        </div>
        <svg
          viewBox="0 0 80 20"
          className="h-5 w-16 text-[#94A3B8] shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 10H72M65 4L73 10L65 16" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="flex flex-col items-start gap-1">
          <span className="font-semibold text-[#0B1220]">QNX 8.0 Patch</span>
          <span className="text-[11px] text-[#64748B]">POSIX / cross</span>
        </div>
        <svg
          viewBox="0 0 80 20"
          className="h-5 w-16 text-[#94A3B8] shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 10H72M65 4L73 10L65 16" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="flex flex-col items-start gap-1">
          <span className="font-semibold text-[#0B1220]">PR + Tests</span>
          <span className="text-[11px] text-[#64748B]">verified link</span>
        </div>
      </div>
    </div>
  );
}

export function TracksSection({ selectedTrackId, onSelectTrack }: TracksSectionProps) {
  const [inspectTrackId, setInspectTrackId] = useState<TrackId>(selectedTrackId);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const inspected: HackathonTrack =
    TRACKS.find((t) => t.id === inspectTrackId) ?? TRACKS[0];

  const handleCardInspect = (id: TrackId) => {
    setInspectTrackId(id);
  };

  return (
    <section id="tracks" className="py-14 md:py-16 border-t border-[#DDE3EC]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#475569]">Five official categories</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220]">
              Choose one primary track for Devpost
            </h2>
          </div>
          <p className="text-sm text-[#475569] max-w-sm">
            Every track awards <strong className="font-semibold text-[#0B1220]">$4,000 USD</strong>{' '}
            to its winner and <strong className="font-semibold text-[#0B1220]">$2,000 USD</strong>{' '}
            to its runner-up.
          </p>
        </div>

        {/* Top row: 3 photo-backed tracks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRACKS.slice(0, 3).map((track) => {
            const isInspected = inspectTrackId === track.id;
            const isSelected = selectedTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleCardInspect(track.id)}
                className={`group text-left flex flex-col overflow-hidden rounded-lg border bg-white transition-colors cursor-pointer ${
                  isInspected
                    ? 'border-[#0057B8]'
                    : 'border-[#DDE3EC] hover:border-[#94A3B8]'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8EEF5]">
                  {track.image && !failedImages[track.id] ? (
                    <img
                      src={track.image}
                      alt={track.imageAlt ?? track.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [track.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#EDF1F6] text-xs font-medium text-[#475569]">
                      {track.name}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                      <span className="font-mono tabular-nums">{track.index}.</span>
                      <span>
                        {isSelected ? 'Selected target track' : 'Category award $4,000'}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#0B1220]">
                      {track.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      {track.tagline}
                    </p>
                  </div>

                  <p className="text-xs font-semibold text-[#0057B8]">
                    {isInspected ? 'Viewing track details below' : 'Inspect primitives & ideas'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Second row: 2 asymmetric editorial diagram tracks */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {TRACKS.slice(3, 5).map((track) => {
            const isInspected = inspectTrackId === track.id;
            const isSelected = selectedTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleCardInspect(track.id)}
                className={`text-left flex flex-col gap-5 rounded-lg border bg-white p-5 transition-colors cursor-pointer ${
                  isInspected
                    ? 'border-[#0057B8]'
                    : 'border-[#DDE3EC] hover:border-[#94A3B8]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-mono tabular-nums">{track.index}.</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isSelected ? 'Selected target track' : 'Category award $4,000'}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#0B1220]">
                      {track.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#475569]">{track.tagline}</p>
                  </div>
                </div>

                {track.diagramType === 'tooling' ? <ToolingDiagram /> : <PortsDiagram />}

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#64748B]">
                    {track.qnxPrimitives.join(' · ')}
                  </span>
                  <span className="font-semibold text-[#0057B8] whitespace-nowrap shrink-0 ml-4">
                    {isInspected ? 'Viewing details' : 'Inspect'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive detail panel for the inspected track */}
        <div className="mt-8 rounded-lg border border-[#DDE3EC] bg-white p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-[#DDE3EC] pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#475569]">
                {inspected.index}. {inspected.name} · Winner: {inspected.winnerPrize} · Runner-up:{' '}
                {inspected.runnerUpPrize}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220]">
                {inspected.name} Requirements & Fit
              </h3>
              <p className="text-sm leading-relaxed text-[#334155]">
                {inspected.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTrack(inspected.id)}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTrackId === inspected.id
                  ? 'bg-[#EDF1F6] text-[#0B1220] border border-[#C6D0DE]'
                  : 'bg-[#0057B8] text-white hover:bg-[#004494]'
              }`}
            >
              {selectedTrackId === inspected.id ? (
                <>
                  <Check className="h-4 w-4 text-[#0057B8]" aria-hidden="true" />
                  Active target track
                </>
              ) : (
                'Set as target track'
              )}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-sm font-semibold text-[#0B1220]">
                Recommended QNX SDP 8.0 primitives
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[#334155]">
                {inspected.qnxPrimitives.map((item) => (
                  <li
                    key={item}
                    className="flex items-center justify-between border-b border-[#EDF1F6] pb-2"
                  >
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {inspected.extraRequirement && (
                <p className="mt-4 rounded-md border border-[#F5D08A] bg-[#FEF6E7] px-4 py-3 text-xs leading-relaxed text-[#7C3A06]">
                  <strong className="font-semibold">Extra Devpost field:</strong>{' '}
                  {inspected.extraRequirement}
                </p>
              )}
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#0B1220]">
                High-fit submission directions
              </h4>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                {inspected.exampleIdeas.map((idea, idx) => (
                  <li key={idea} className="flex gap-3">
                    <span className="font-mono text-xs text-[#64748B] pt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{idea}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
