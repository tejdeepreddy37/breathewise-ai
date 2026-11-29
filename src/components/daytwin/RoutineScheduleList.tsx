import React from 'react';
import { Lock, Unlock } from 'lucide-react';
import type { EvaluatedActivityResult } from '../../engines/dayTwin';
import type { CommuteMode } from '../../types/engines';
import { MASK_EFFICIENCIES } from '../../engines/inhaledDose';
import { formatHourLabel } from '../../engines/dayTwinInsights';

interface RoutineScheduleListProps {
  hasOptimized: boolean;
  displayedActivities: EvaluatedActivityResult[];
  baselineActivities: EvaluatedActivityResult[];
  onUpdateCommuteMode: (id: string, mode: CommuteMode) => void;
  onUpdateMaskType: (id: string, mask: keyof typeof MASK_EFFICIENCIES) => void;
  onToggleMovable: (id: string) => void;
}

export const RoutineScheduleList: React.FC<RoutineScheduleListProps> = ({
  hasOptimized,
  displayedActivities,
  baselineActivities,
  onUpdateCommuteMode,
  onUpdateMaskType,
  onToggleMovable,
}) => {
  return (
    <div className="lg:col-span-5 h-full rounded-2xl bg-white border border-white p-5 shadow-[0_12px_32px_-8px_rgba(14,165,233,0.16),0_2px_6px_rgba(15,44,76,0.05)] flex flex-col space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[14px] font-extrabold text-[#0C2340]">
          {hasOptimized
            ? 'Optimized 24-Hour Schedule (Constraints Respected)'
            : 'Baseline 24-Hour Routine (Edit Constraints)'}
        </h3>
        <span className="text-[11px] font-semibold text-[#5A7896]">
          Click lock icon to toggle Fixed vs. Flexible
        </span>
      </div>

      <div className="space-y-2 flex-1">
        {displayedActivities.map((act) => {
          const baseMatch = baselineActivities.find((b) => b.id === act.id);
          const wasModified =
            hasOptimized &&
            baseMatch &&
            (baseMatch.startHour !== act.startHour ||
              baseMatch.commuteMode !== act.commuteMode ||
              baseMatch.purifierOn !== act.purifierOn);

          return (
            <div
              key={act.id}
              className={`rounded-xl border px-3 py-2 text-xs space-y-1.5 ${
                wasModified ? 'bg-[#ECFDF5]/80 border-[#A7F3D0]' : 'bg-[#F8FBFF] border-[#E5EEF6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="font-mono text-[11px] font-bold text-[#0369A1] bg-[#E0F2FE] px-2 py-0.5 rounded-md tabular-nums whitespace-nowrap shrink-0">
                    {formatHourLabel(act.startHour)} – {formatHourLabel(act.endHour)}
                  </span>
                  <span className="font-extrabold text-[#0C2340]">{act.title}</span>
                  {wasModified && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#D1FAE5] text-[#065F46] whitespace-nowrap">
                      Optimized
                    </span>
                  )}
                </div>
                <span className="font-extrabold text-[#0C2340] tabular-nums whitespace-nowrap shrink-0">
                  {act.inhaledUg} µg
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[11px] text-[#5A7896] flex flex-wrap items-center gap-x-1.5 min-w-0">
                  <span className="capitalize">{act.environment}</span>
                  <span>•</span>
                  <span>{act.constraintNote}</span>
                  {act.purifierOn && <span className="text-[#059669] font-semibold">• HEPA ON</span>}
                </div>

                <div className="flex items-center flex-wrap gap-1.5 shrink-0">
                  {!hasOptimized && act.environment === 'commute' && (
                    <select
                      aria-label={`${act.title} mode`}
                      value={act.commuteMode || 'two_wheeler_open'}
                      onChange={(e) => onUpdateCommuteMode(act.id, e.target.value as CommuteMode)}
                      className="bg-white border border-[#CBE0F2] rounded-lg py-1 px-2 text-[11px] font-bold text-[#0C2340] cursor-pointer"
                    >
                      <option value="two_wheeler_open">Two-Wheeler</option>
                      <option value="auto_rickshaw">Auto</option>
                      <option value="non_ac_bus">Non-AC Bus</option>
                      <option value="ac_cab">AC Cab</option>
                      <option value="ac_metro">AC Metro</option>
                    </select>
                  )}

                  {!hasOptimized && (act.environment === 'outdoor' || act.environment === 'commute') && (
                    <select
                      aria-label={`${act.title} mask`}
                      value={act.maskType}
                      onChange={(e) =>
                        onUpdateMaskType(act.id, e.target.value as keyof typeof MASK_EFFICIENCIES)
                      }
                      className="bg-white border border-[#CBE0F2] rounded-lg py-1 px-2 text-[11px] font-bold text-[#0C2340] cursor-pointer"
                    >
                      <option value="none">No Mask</option>
                      <option value="surgical">Surgical</option>
                      <option value="n95">N95</option>
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleMovable(act.id)}
                    aria-label={act.movable ? `Lock ${act.title} as fixed` : `Unlock ${act.title} as flexible`}
                    className={`inline-flex items-center space-x-1 px-2 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer ${
                      act.movable
                        ? 'bg-white border-[#BAE6FD] text-[#0284C7]'
                        : 'bg-slate-100 border-slate-200 text-[#476788]'
                    }`}
                  >
                    {act.movable ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                    <span>{act.movable ? 'Flexible' : 'Fixed'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
