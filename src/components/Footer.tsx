import { ArrowUpRight } from 'lucide-react';
import { DEVPOST_URL } from '../data/hackathonData';

export function Footer() {
  return (
    <footer className="border-t border-[#DDE3EC] bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <p className="font-display text-sm font-bold text-[#0B1220]">
            QNX Hackathon 2026 Briefing
          </p>
          <p className="text-xs leading-relaxed text-[#64748B]">
            Independent reference summary compiled from publicly listed BlackBerry QNX Global
            Hackathon 2026 details on Devpost. Always verify final eligibility, stacking, and
            submission rules directly on the official portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#475569]">
          <a href="#tracks" className="hover:text-[#0B1220] transition-colors whitespace-nowrap">
            Tracks
          </a>
          <a href="#prizes" className="hover:text-[#0B1220] transition-colors whitespace-nowrap">
            Prizes
          </a>
          <a href="#checklist" className="hover:text-[#0B1220] transition-colors whitespace-nowrap">
            Checklist
          </a>
          <a
            href={DEVPOST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#0057B8] hover:text-[#004494] transition-colors whitespace-nowrap"
          >
            qnx.devpost.com
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
