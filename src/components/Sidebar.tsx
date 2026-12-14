import React from 'react';
import { Cpu, Layers, RotateCcw } from 'lucide-react';
import {
  QnxSdpVersion,
  QuickPresetId,
  TargetArchitecture,
  TargetConfig,
} from '../types/qnx';
import { QNX_PRESETS, TARGET_ARCHITECTURES } from '../data/qnxPresets';

interface SidebarProps {
  config: TargetConfig;
  onArchitectureChange: (arch: TargetArchitecture) => void;
  onSdpVersionChange: (version: QnxSdpVersion) => void;
  onPresetSelect: (presetId: QuickPresetId) => void;
  onProjectNameChange: (name: string) => void;
  onResetSession: () => void;
  geminiConfigured: boolean | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  config,
  onArchitectureChange,
  onSdpVersionChange,
  onPresetSelect,
  onProjectNameChange,
  onResetSession,
  geminiConfigured,
}) => {
  const activePreset = QNX_PRESETS.find((p) => p.id === config.presetId);

  return (
    <aside className="w-full lg:w-[290px] shrink-0 bg-[#181825] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col">
      <div className="p-6 space-y-6 flex-1">
        <div>
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-8 h-8 rounded-lg bg-[#00E5FF]/10 border border-[#00E5FF]/30 flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4 text-[#00E5FF]" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-[15px] tracking-tight truncate">
                Target Profile
              </div>
              <div className="text-xs text-slate-400 truncate">
                Host-side configuration
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="project-name"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              value={config.projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
              placeholder="qnx-devpilot-node"
              className="w-full px-3 py-2 text-sm bg-[#1E1E2E] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50 focus:border-[#00E5FF]/60 font-mono"
            />
          </div>

          <div>
            <label
              htmlFor="target-arch"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Target Architecture
            </label>
            <select
              id="target-arch"
              value={config.architecture}
              onChange={(e) =>
                onArchitectureChange(e.target.value as TargetArchitecture)
              }
              className="w-full px-3 py-2 text-sm bg-[#1E1E2E] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50 focus:border-[#00E5FF]/60 cursor-pointer"
            >
              {TARGET_ARCHITECTURES.map((arch) => (
                <option key={arch} value={arch} className="bg-[#1E1E2E] text-slate-100">
                  {arch}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sdp-version"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              QNX SDP Version
            </label>
            <select
              id="sdp-version"
              value={config.sdpVersion}
              onChange={(e) =>
                onSdpVersionChange(e.target.value as QnxSdpVersion)
              }
              className="w-full px-3 py-2 text-sm bg-[#1E1E2E] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/50 focus:border-[#00E5FF]/60 cursor-pointer"
            >
              <option value="QNX SDP 8.0" className="bg-[#1E1E2E] text-slate-100">
                QNX SDP 8.0 (Default)
              </option>
              <option value="QNX SDP 7.1" className="bg-[#1E1E2E] text-slate-100">
                QNX SDP 7.1
              </option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Layers className="w-3.5 h-3.5 text-[#00E5FF]" />
            Quick Presets
          </div>
          <div className="space-y-2">
            {QNX_PRESETS.map((preset) => {
              const isActive = config.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onPresetSelect(preset.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#00E5FF]/10 border-[#00E5FF]/50 text-white'
                      : 'bg-[#1E1E2E]/70 border-white/8 text-slate-300 hover:bg-[#1E1E2E] hover:border-white/20 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-medium leading-snug">
                    {preset.label}
                  </div>
                </button>
              );
            })}
          </div>
          {activePreset && (
            <p className="text-xs text-slate-400 leading-relaxed pt-1">
              {activePreset.shortDesc}
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs">
          <div className="text-slate-400">Active Spec</div>
          <dl className="grid grid-cols-2 gap-y-1.5 font-mono tabular-nums text-[12px]">
            <dt className="text-slate-400">Memory</dt>
            <dd className="text-right text-slate-200">
              {config.services.memoryLimitMb} MB
            </dd>
            <dt className="text-slate-400">Cores</dt>
            <dd className="text-right text-slate-200">
              {config.services.cpuCores}
            </dd>
            <dt className="text-slate-400">Policy</dt>
            <dd className="text-right text-slate-200">
              {config.services.schedulingPolicy.replace('SCHED_', '')}
            </dd>
            <dt className="text-slate-400">Network</dt>
            <dd className="text-right text-slate-200">
              {config.services.networkStack}
            </dd>
          </dl>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-slate-400">
        <span>
          {geminiConfigured === null
            ? 'Checking backend'
            : geminiConfigured
              ? 'Server AI ready'
              : 'Offline templates'}
        </span>
        <button
          type="button"
          onClick={onResetSession}
          className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </aside>
  );
};
