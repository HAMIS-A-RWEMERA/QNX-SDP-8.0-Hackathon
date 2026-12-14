import React, { useState } from 'react';
import { AlertCircle, FileCode2, Loader2, Play, Terminal } from 'lucide-react';
import {
  BuildGenerationResult,
  NetworkStack,
  QnxServiceConfig,
  SchedulingPolicy,
  TargetConfig,
} from '../types/qnx';
import { CodeBlock } from './CodeBlock';

interface ConfiguratorTabProps {
  config: TargetConfig;
  onServicesChange: (patch: Partial<QnxServiceConfig>) => void;
  result: BuildGenerationResult | null;
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
  onLoadTemplate: () => void;
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ConfiguratorTab: React.FC<ConfiguratorTabProps> = ({
  config,
  onServicesChange,
  result,
  loading,
  error,
  onGenerate,
  onLoadTemplate,
}) => {
  const [outputTab, setOutputTab] = useState<'buildfile' | 'qemu'>('buildfile');
  const { services } = config;

  const isArm =
    config.architecture === 'QEMU ARM64 (Virt)' ||
    config.architecture === 'Raspberry Pi 5 (BCM2712)';
  const ifsFilename = isArm ? 'ifs-arm64.bin' : 'ifs-x86_64.bin';

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Target &amp; IFS Configurator
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Configure microkernel scheduling, networking, IPC, and diagnostic daemons to generate a valid <code className="text-slate-200">mkifs</code> buildfile and matching QEMU boot script.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLoadTemplate}
            disabled={loading}
            className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            Load Template
          </button>
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1220] bg-[#00E5FF] hover:bg-[#33EAFF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            Generate QNX Buildfile &amp; QEMU Script
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-white">
            01. Microkernel Memory &amp; Scheduling
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#252536] border border-white/10 rounded-lg p-5">
            <div>
              <label
                htmlFor="memory-mb"
                className="block text-xs text-slate-300 mb-1.5"
              >
                RAM Allocation (MB)
              </label>
              <input
                id="memory-mb"
                type="number"
                min={128}
                max={16384}
                step={128}
                value={services.memoryLimitMb}
                onChange={(e) =>
                  onServicesChange({
                    memoryLimitMb: Math.max(128, Number(e.target.value) || 512),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181825] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40"
              />
            </div>

            <div>
              <label
                htmlFor="cpu-cores"
                className="block text-xs text-slate-300 mb-1.5"
              >
                SMP CPU Cores
              </label>
              <input
                id="cpu-cores"
                type="number"
                min={1}
                max={16}
                value={services.cpuCores}
                onChange={(e) =>
                  onServicesChange({
                    cpuCores: Math.min(16, Math.max(1, Number(e.target.value) || 1)),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181825] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40"
              />
            </div>

            <div>
              <label
                htmlFor="sched-policy"
                className="block text-xs text-slate-300 mb-1.5"
              >
                Scheduling Policy
              </label>
              <select
                id="sched-policy"
                value={services.schedulingPolicy}
                onChange={(e) =>
                  onServicesChange({
                    schedulingPolicy: e.target.value as SchedulingPolicy,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#181825] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40 cursor-pointer"
              >
                <option value="SCHED_FIFO" className="bg-[#181825]">SCHED_FIFO (Hard RT)</option>
                <option value="SCHED_RR" className="bg-[#181825]">SCHED_RR (Round Robin)</option>
                <option value="SCHED_SPORADIC" className="bg-[#181825]">SCHED_SPORADIC (Bounded)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="latency-us"
                className="block text-xs text-slate-300 mb-1.5"
              >
                Target Latency Bound (µs)
              </label>
              <input
                id="latency-us"
                type="number"
                min={10}
                max={5000}
                step={10}
                value={services.latencyBoundUs}
                onChange={(e) =>
                  onServicesChange({
                    latencyBoundUs: Math.max(10, Number(e.target.value) || 100),
                  })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#181825] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40"
              />
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-300">Priority Band</span>
                <input
                  type="number"
                  min={1}
                  max={63}
                  aria-label="Minimum priority"
                  value={services.priorityRangeMin}
                  onChange={(e) =>
                    onServicesChange({
                      priorityRangeMin: Math.min(62, Math.max(1, Number(e.target.value) || 10)),
                    })
                  }
                  className="w-16 px-2 py-1 text-xs font-mono tabular-nums bg-[#181825] text-slate-100 border border-white/10 rounded"
                />
                <span className="text-xs text-slate-500">to</span>
                <input
                  type="number"
                  min={2}
                  max={63}
                  aria-label="Maximum priority"
                  value={services.priorityRangeMax}
                  onChange={(e) =>
                    onServicesChange({
                      priorityRangeMax: Math.min(63, Math.max(2, Number(e.target.value) || 63)),
                    })
                  }
                  className="w-16 px-2 py-1 text-xs font-mono tabular-nums bg-[#181825] text-slate-100 border border-white/10 rounded"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={services.enableAdaptivePartitioning}
                  onChange={(e) =>
                    onServicesChange({
                      enableAdaptivePartitioning: e.target.checked,
                    })
                  }
                  className="accent-[#00E5FF] rounded cursor-pointer"
                />
                Adaptive Partitioning (APS)
              </label>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-white">
            02. Networking, IPC &amp; Diagnostics
          </h2>
          <div className="bg-[#252536] border border-white/10 rounded-lg p-5 space-y-5">
            <div>
              <label
                htmlFor="net-stack"
                className="block text-xs text-slate-300 mb-1.5"
              >
                Networking Stack
              </label>
              <select
                id="net-stack"
                value={services.networkStack}
                onChange={(e) =>
                  onServicesChange({
                    networkStack: e.target.value as NetworkStack,
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#181825] text-slate-100 border border-white/10 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00E5FF]/40 cursor-pointer"
              >
                <option value="io-sock" className="bg-[#181825]">io-sock (Recommended for SDP 8.0)</option>
                <option value="io-pkt-v4-hc" className="bg-[#181825]">io-pkt-v4-hc (Legacy SDP 7.1)</option>
                <option value="none" className="bg-[#181825]">Disabled (Air-gapped / Minimal)</option>
              </select>
              {services.networkStack !== 'none' && (
                <div className="flex flex-wrap gap-5 mt-3">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={services.enableDhcp}
                      onChange={(e) => onServicesChange({ enableDhcp: e.target.checked })}
                      className="accent-[#00E5FF] cursor-pointer"
                    />
                    DHCP Client (dhclient)
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={services.enableSsh}
                      onChange={(e) => onServicesChange({ enableSsh: e.target.checked })}
                      className="accent-[#00E5FF] cursor-pointer"
                    />
                    OpenSSH Server
                  </label>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-slate-300">
                  Inter-Process Communication
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={services.ipcMessagePassing}
                    onChange={(e) => onServicesChange({ ipcMessagePassing: e.target.checked })}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  Message Passing (MsgSend/Receive)
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={services.ipcSharedMemory}
                    onChange={(e) => onServicesChange({ ipcSharedMemory: e.target.checked })}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  POSIX Shared Memory
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={services.ipcPulseTimers}
                    onChange={(e) => onServicesChange({ ipcPulseTimers: e.target.checked })}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  Pulse &amp; Timer Notifications
                </label>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-medium text-slate-300">
                  Diagnostic Services
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={services.enableSlogger2}
                    onChange={(e) => onServicesChange({ enableSlogger2: e.target.checked })}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  slogger2 Event Logger
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={services.enableQconn}
                    onChange={(e) => onServicesChange({ enableQconn: e.target.checked })}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  qconn Remote Debug Daemon
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={services.enablePidinTools}
                    onChange={(e) => onServicesChange({ enablePidinTools: e.target.checked })}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  pidin &amp; Shell Inspection Tools
                </label>
              </div>
            </div>
          </div>
        </section>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-400" />
          <div className="space-y-1">
            <div className="font-medium text-rose-100">Generation failed</div>
            <p className="text-xs text-rose-200/90">{error}</p>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-[#181825] border border-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => setOutputTab('buildfile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                outputTab === 'buildfile'
                  ? 'bg-[#252536] text-[#00E5FF]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              target.build
            </button>
            <button
              type="button"
              onClick={() => setOutputTab('qemu')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                outputTab === 'qemu'
                  ? 'bg-[#252536] text-[#00E5FF]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              boot_qemu.sh
            </button>
          </div>

          {result && (
            <div className="text-xs text-slate-400 font-mono">
              Source: {result.source === 'gemini' ? 'Gemini API' : 'Offline Template'}
              <span aria-hidden="true" className="mx-2">·</span>
              Output: {ifsFilename}
            </div>
          )}
        </div>

        {loading ? (
          <div className="rounded-lg border border-white/10 bg-[#181825] p-12 flex flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="w-6 h-6 text-[#00E5FF] animate-spin" />
            <div className="text-sm font-medium">
              Generating {config.sdpVersion} buildfile and QEMU command...
            </div>
          </div>
        ) : result ? (
          <div className="space-y-5">
            {outputTab === 'buildfile' ? (
              <CodeBlock
                code={result.buildfile}
                language="buildfile"
                filename="target.build"
                onDownload={() => downloadTextFile('target.build', result.buildfile)}
              />
            ) : (
              <CodeBlock
                code={result.qemuScript}
                language="bash"
                filename="boot_qemu.sh"
                onDownload={() => downloadTextFile('boot_qemu.sh', result.qemuScript)}
              />
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Architecture Summary
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {result.summary}
                </p>
                <ul className="space-y-1.5 pt-1 text-xs text-slate-300 font-mono">
                  {result.architectureBreakdown.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Engineering Notes
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                  {result.notes.map((note, idx) => (
                    <li key={idx} className="pb-2 border-b border-white/5 last:border-b-0">
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-white/15 bg-[#181825]/60 p-10 text-center space-y-2">
            <div className="text-sm font-medium text-slate-200">
              No buildfile generated yet
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Adjust your target parameters above and click &ldquo;Generate QNX Buildfile &amp; QEMU Script&rdquo; or load the deterministic reference template.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
