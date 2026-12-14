import { useMemo, useState } from 'react';
import {
  FAQ_ITEMS,
  JUDGING_PILLARS,
  PRIZE_TIERS,
  TIMELINE_EVENTS,
} from '../data/hackathonData';

interface PrizesAndTimelineProps {
  includeCodelabBonus: boolean;
  onToggleCodelabBonus: (next: boolean) => void;
}

type PrizeFilter = 'all' | 'track' | 'bonus';

function formatUsd(amount: number): string {
  if (amount === 0) return 'Non-cash';
  return `$${amount.toLocaleString('en-US')}`;
}

export function PrizesAndTimeline({
  includeCodelabBonus,
  onToggleCodelabBonus,
}: PrizesAndTimelineProps) {
  const [filter, setFilter] = useState<PrizeFilter>('all');
  const [includeQnxTechBonus, setIncludeQnxTechBonus] = useState<boolean>(true);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const filteredTiers = useMemo(() => {
    if (filter === 'all') return PRIZE_TIERS;
    if (filter === 'track') {
      return PRIZE_TIERS.filter((t) => t.category === 'grand' || t.category === 'track');
    }
    return PRIZE_TIERS.filter((t) => t.category === 'bonus' || t.category === 'community');
  }, [filter]);

  const cashTotalFiltered = useMemo(
    () => filteredTiers.reduce((sum, t) => sum + t.totalAmount, 0),
    [filteredTiers]
  );

  const targetBonusAddOn =
    (includeCodelabBonus ? 3500 : 0) + (includeQnxTechBonus ? 3500 : 0);

  return (
    <>
      <section id="prizes" className="py-14 md:py-16 border-t border-[#DDE3EC]">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#475569]">
                $50,000 USD total cash pool · 16 cash award slots
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220]">
                Prize breakdown & executive perks
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter prize tiers"
              className="inline-flex items-center gap-1 rounded-md border border-[#DDE3EC] bg-[#EDF1F6] p-1 self-start"
            >
              {(
                [
                  { id: 'all', label: 'All Awards' },
                  { id: 'track', label: 'Grand & Tracks' },
                  { id: 'bonus', label: 'Bonus & Community' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white text-[#0B1220] shadow-xs'
                      : 'text-[#475569] hover:text-[#0B1220]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#DDE3EC] bg-white">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DDE3EC] bg-[#F6F8FB] text-xs font-semibold text-[#475569]">
                  <th className="py-3.5 px-5">Award tier</th>
                  <th className="py-3.5 px-4 text-right">Winners</th>
                  <th className="py-3.5 px-4 text-right">Each</th>
                  <th className="py-3.5 px-4 text-right">Subtotal</th>
                  <th className="py-3.5 px-5 w-[34%]">Share & perks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F6] text-sm">
                {filteredTiers.map((tier) => {
                  const pct = Math.round((tier.totalAmount / 50000) * 100);
                  return (
                    <tr key={tier.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-4 px-5 font-semibold text-[#0B1220]">{tier.title}</td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#334155]">
                        {tier.winners}
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#334155]">
                        {formatUsd(tier.amountEach)}
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-semibold tabular-nums text-[#0B1220]">
                        {formatUsd(tier.totalAmount)}
                      </td>
                      <td className="py-4 px-5">
                        {tier.totalAmount > 0 && (
                          <div className="mb-1.5 flex items-center gap-2">
                            <div className="h-1.5 flex-1 rounded-full bg-[#EDF1F6] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0057B8]"
                                style={{ width: `${Math.max(pct, 6)}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] tabular-nums text-[#64748B]">
                              {pct}%
                            </span>
                          </div>
                        )}
                        <p className="text-xs leading-relaxed text-[#475569]">{tier.perks}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#DDE3EC] bg-[#F6F8FB] text-sm font-semibold text-[#0B1220]">
                  <td className="py-3.5 px-5" colSpan={3}>
                    Filtered cash subtotal
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                    {formatUsd(cashTotalFiltered)}
                  </td>
                  <td className="py-3.5 px-5 text-xs font-normal text-[#475569]">
                    Full verified pool equals $50,000 USD across 16 cash awards
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="mt-6 rounded-lg border border-[#DDE3EC] bg-white p-5 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-[#0B1220]">
                  Bonus prize targeting
                </h3>
                <p className="text-xs text-[#475569]">
                  Toggling Best Codelab also adds the tutorial URL check to your submission
                  checklist below. Confirm prize-stacking rules directly on Devpost.
                </p>
              </div>
              <p className="font-mono text-sm font-semibold tabular-nums text-[#0B1220] whitespace-nowrap">
                Bonus pool targeted: +{formatUsd(targetBonusAddOn)} USD
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-5 text-sm text-[#334155]">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeQnxTechBonus}
                  onChange={(e) => setIncludeQnxTechBonus(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C6D0DE] accent-[#0057B8]"
                />
                <span>Best Use of QNX-Specific Technologies ($3,500)</span>
              </label>
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCodelabBonus}
                  onChange={(e) => onToggleCodelabBonus(e.target.checked)}
                  className="h-4 w-4 rounded border-[#C6D0DE] accent-[#0057B8]"
                />
                <span>Best Codelab or Tutorial ($3,500)</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      <section id="judging" className="py-14 md:py-16 border-t border-[#DDE3EC]">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#475569]">How judges evaluate</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220]">
                  Four core judging pillars
                </h2>
              </div>

              <div className="divide-y divide-[#DDE3EC] border-t border-b border-[#DDE3EC] bg-white rounded-lg border">
                {JUDGING_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="p-5 sm:p-6">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-[#64748B] tabular-nums">
                        {pillar.index}.
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#0B1220]">
                        {pillar.name}
                      </h3>
                    </div>
                    <p className="mt-2 pl-7 text-sm leading-relaxed text-[#334155]">
                      {pillar.summary}
                    </p>
                    <p className="mt-2.5 pl-7 text-xs text-[#0057B8] font-medium">
                      3-minute video tip: {pillar.demoTip}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#475569]">Official schedule</p>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1220]">
                    Key dates
                  </h2>
                </div>

                <ol className="space-y-4 rounded-lg border border-[#DDE3EC] bg-white p-5 sm:p-6">
                  {TIMELINE_EVENTS.map((ev, idx) => (
                    <li
                      key={ev.title}
                      className={idx < TIMELINE_EVENTS.length - 1 ? 'border-b border-[#EDF1F6] pb-4' : ''}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            ev.status === 'critical' ? 'text-[#B45309]' : 'text-[#0057B8]'
                          }`}
                        >
                          {ev.dateLabel}
                        </span>
                        <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                          {ev.timeLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-bold text-[#0B1220]">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">{ev.detail}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#0B1220]">
                  Quick verification FAQ
                </h3>
                <div className="divide-y divide-[#DDE3EC] rounded-lg border border-[#DDE3EC] bg-white">
                  {FAQ_ITEMS.map((item, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={item.question}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-semibold text-[#0B1220] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                        >
                          <span>{item.question}</span>
                          <span className="font-mono text-xs text-[#64748B] shrink-0">
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>
                        {isOpen && (
                          <p className="px-5 pb-4 text-xs leading-relaxed text-[#475569]">
                            {item.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
