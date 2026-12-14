interface TopBarProps {
  onPlanClick: () => void;
}

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#tracks', label: 'Tracks' },
  { href: '#prizes', label: 'Prizes' },
  { href: '#judging', label: 'Judging' },
  { href: '#checklist', label: 'Checklist' },
];

export function TopBar({ onPlanClick }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DDE3EC] bg-[#F6F8FB]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#overview"
          className="font-display text-base font-bold tracking-tight text-[#0B1220] whitespace-nowrap shrink-0"
        >
          QNX Hackathon 2026
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0B1220] hover:underline underline-offset-4 decoration-[#0057B8]/50 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={onPlanClick}
          className="rounded-md bg-[#0057B8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#004494] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Plan Submission
        </button>
      </div>
    </header>
  );
}
