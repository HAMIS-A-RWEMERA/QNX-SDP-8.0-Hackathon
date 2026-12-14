import { useEffect, useState } from 'react';
import { ArrowUpRight, Cpu } from 'lucide-react';
import {
  DEADLINE_ISO,
  DEVPOST_URL,
  HERO_IMAGE,
  VERIFIED_FACTS,
} from '../data/hackathonData';

interface HeroSectionProps {
  onJumpToChecklist: () => void;
}

interface TimeRemaining {
  totalMs: number;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isClosed: boolean;
}

function computeTimeRemaining(deadlineIso: string): TimeRemaining {
  const diff = new Date(deadlineIso).getTime() - Date.now();
  if (diff <= 0) {
    return {
      totalMs: 0,
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      isClosed: true,
    };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isClosed: false,
  };
}

export function HeroSection({ onJumpToChecklist }: HeroSectionProps) {
  const [countdown, setCountdown] = useState<TimeRemaining>(() =>
    computeTimeRemaining(DEADLINE_ISO)
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(computeTimeRemaining(DEADLINE_ISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isUnder48Hours = !countdown.isClosed && countdown.totalMs <= 48 * 3600 * 1000;

  return (
    <section id="overview" className="pt-10 pb-12 md:pt-14 md:pb-16">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#475569]">
                <span>BlackBerry QNX · Devpost</span>
                <span aria-hidden="true">/</span>
                <span>qnx.devpost.com</span>
                <span aria-hidden="true">/</span>
                <span className={isUnder48Hours ? 'text-[#B45309] font-semibold' : 'text-[#475569]'}>
                  {countdown.isClosed ? 'Submissions closed' : 'Final day window'}
                </span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-[#0B1220] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
                  textWrap: 'balance',
                }}
              >
                QNX Global Hackathon 2026: Verified Briefing
              </h1>

              <p className="text-base leading-relaxed text-[#334155] max-w-[58ch]">
                Yes — the competition is real, open globally at zero cost via{' '}
                <strong className="font-semibold text-[#0B1220]">QNX Everywhere</strong>, and
                challenges developers to ship real-time, embedded, or developer-tooling projects
                targeting <strong className="font-semibold text-[#0B1220]">QNX SDP 8.0</strong> on
                QEMU or a Raspberry Pi 5.
              </p>

              <p className="text-sm leading-relaxed text-[#475569] max-w-[58ch]">
                Note on your listing: Devpost lists the Grand Prize executive session as a coffee
                chat with <strong className="font-medium text-[#0B1220]">QNX CEO John Wall</strong>{' '}
                plus a <em>Code the Future</em> podcast feature. The five category winners each
                receive a chat with a QNX senior executive.
              </p>
            </div>

            <div className="space-y-6">
              <div className="border-t border-b border-[#DDE3EC] py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#475569]">
                      Time until Dec 15, 2026 · 2:00 PM EST (19:00 UTC)
                    </p>
                    <p
                      className={`mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight ${
                        isUnder48Hours ? 'text-[#B45309]' : 'text-[#0B1220]'
                      }`}
                    >
                      {countdown.isClosed
                        ? '00d : 00h : 00m : 00s'
                        : `${countdown.days}d : ${countdown.hours}h : ${countdown.minutes}m : ${countdown.seconds}s`}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#475569]">
                    {countdown.isClosed ? 'Deadline passed' : 'Submission clock (live UTC)'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={DEVPOST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[#0057B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004494] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Devpost Portal
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onJumpToChecklist}
                  className="inline-flex items-center px-3 py-2.5 text-sm font-semibold text-[#0B1220] hover:text-[#0057B8] underline underline-offset-4 decoration-[#C6D0DE] hover:decoration-[#0057B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Jump to submission checklist
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-lg border border-[#DDE3EC] bg-[#E8EEF5]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Embedded single-board computer in a matte aluminum enclosure connected to a waveform display on a minimalist engineering bench"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#EDF1F6] to-[#DCE4EE] p-8 text-center">
                  <Cpu className="h-10 w-10 text-[#0057B8]" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-[#0B1220]">
                    QNX SDP 8.0 Embedded Target
                  </p>
                  <p className="text-sm text-[#475569]">
                    Build and verify on QEMU or Raspberry Pi 5 hardware
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1220]/85 via-[#0B1220]/40 to-transparent p-5">
                <p className="text-xs font-medium text-white/85">
                  Supported targets · QEMU x86_64 / aarch64le · Raspberry Pi 5 · QNX Hypervisor
                </p>
              </div>
            </div>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-[#DDE3EC] divide-y sm:divide-y-0 sm:divide-x divide-[#DDE3EC] bg-white">
          {VERIFIED_FACTS.map((fact) => (
            <div key={fact.label} className="px-5 py-5">
              <dt className="text-xs font-medium text-[#475569]">{fact.label}</dt>
              <dd className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#0B1220] tabular-nums">
                {fact.value}
              </dd>
              <p className="mt-1 text-xs text-[#64748B]">{fact.sublabel}</p>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
