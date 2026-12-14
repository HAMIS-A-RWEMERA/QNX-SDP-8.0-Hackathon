import React, { useEffect, useState } from 'react';
import { BookOpen, PackageCheck, Rocket, Stethoscope } from 'lucide-react';
import {
  BuildGenerationResult,
  CodelabResult,
  DiagnosticResult,
  QnxSdpVersion,
  QnxServiceConfig,
  QuickPresetId,
  TargetArchitecture,
  TargetConfig,
  WorkbenchTab,
} from './types/qnx';
import {
  DEFAULT_CODELAB_TOPICS,
  QNX_PRESETS,
  buildOfflineCodelab,
  buildOfflineDiagnostic,
  buildOfflineTemplate,
} from './data/qnxPresets';
import { Sidebar } from './components/Sidebar';
import { ConfiguratorTab } from './components/ConfiguratorTab';
import { ErrorDoctorTab } from './components/ErrorDoctorTab';
import { CodelabTab } from './components/CodelabTab';
import { SubmissionKitTab } from './components/SubmissionKitTab';

const DEFAULT_CONFIG: TargetConfig = {
  architecture: 'QEMU x86_64',
  sdpVersion: 'QNX SDP 8.0',
  presetId: 'robotics-medical',
  projectName: 'qnx-devpilot-node',
  services: { ...QNX_PRESETS[0].services },
};

const TABS: { id: WorkbenchTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'configurator', label: 'Configurator', icon: Rocket },
  { id: 'doctor', label: 'Error Doctor', icon: Stethoscope },
  { id: 'codelab', label: 'Codelab', icon: BookOpen },
  { id: 'submission', label: 'Submission Kit', icon: PackageCheck },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('configurator');
  const [config, setConfig] = useState<TargetConfig>(DEFAULT_CONFIG);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  // Tab 1 state
  const [buildResult, setBuildResult] = useState<BuildGenerationResult | null>(null);
  const [buildLoading, setBuildLoading] = useState(false);
  const [buildError, setBuildError] = useState<string | null>(null);

  // Tab 2 state
  const [logInput, setLogInput] = useState('');
  const [diagnosticResult, setDiagnosticResult] = useState<DiagnosticResult | null>(null);
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);
  const [diagnosticError, setDiagnosticError] = useState<string | null>(null);

  // Tab 3 state
  const [codelabTopic, setCodelabTopic] = useState(DEFAULT_CODELAB_TOPICS[0]);
  const [codelabResult, setCodelabResult] = useState<CodelabResult | null>(null);
  const [codelabLoading, setCodelabLoading] = useState(false);
  const [codelabError, setCodelabError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        setGeminiConfigured(Boolean(data.geminiConfigured));
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, []);

  const handlePresetSelect = (presetId: QuickPresetId) => {
    const preset = QNX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setConfig((prev) => ({
      ...prev,
      presetId,
      services: { ...preset.services },
    }));
  };

  const handleServicesChange = (patch: Partial<QnxServiceConfig>) => {
    setConfig((prev) => ({
      ...prev,
      services: { ...prev.services, ...patch },
    }));
  };

  const handleResetSession = () => {
    setConfig(DEFAULT_CONFIG);
    setBuildResult(null);
    setBuildError(null);
    setLogInput('');
    setDiagnosticResult(null);
    setDiagnosticError(null);
    setCodelabTopic(DEFAULT_CODELAB_TOPICS[0]);
    setCodelabResult(null);
    setCodelabError(null);
  };

  const handleGenerateBuild = async () => {
    setBuildLoading(true);
    setBuildError(null);
    try {
      const response = await fetch('/api/generate-build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate buildfile.');
      }
      setBuildResult(data as BuildGenerationResult);
    } catch (err) {
      setBuildError(err instanceof Error ? err.message : 'Unable to reach backend server.');
    } finally {
      setBuildLoading(false);
    }
  };

  const handleDiagnoseError = async () => {
    setDiagnosticLoading(true);
    setDiagnosticError(null);
    try {
      const response = await fetch('/api/diagnose-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logText: logInput,
          architecture: config.architecture,
          sdpVersion: config.sdpVersion,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to diagnose QNX log.');
      }
      setDiagnosticResult(data as DiagnosticResult);
    } catch (err) {
      setDiagnosticError(err instanceof Error ? err.message : 'Unable to reach backend server.');
    } finally {
      setDiagnosticLoading(false);
    }
  };

  const handleGenerateCodelab = async () => {
    setCodelabLoading(true);
    setCodelabError(null);
    try {
      const response = await fetch('/api/generate-codelab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: codelabTopic,
          architecture: config.architecture,
          sdpVersion: config.sdpVersion,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate codelab.');
      }
      setCodelabResult(data as CodelabResult);
    } catch (err) {
      setCodelabError(err instanceof Error ? err.message : 'Unable to reach backend server.');
    } finally {
      setCodelabLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1E2E] text-slate-100 flex flex-col">
      <header className="h-14 border-b border-white/10 bg-[#181825] px-6 flex items-center justify-between gap-8 shrink-0">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('configurator');
          }}
          className="font-semibold text-[15px] tracking-tight text-white whitespace-nowrap shrink-0"
        >
          QNX DevPilot 8.0
        </a>

        <nav className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#00E5FF]/12 text-[#00E5FF]'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setActiveTab('submission')}
          className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-[#0B1220] bg-[#00E5FF] hover:bg-[#33EAFF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Export Kit
        </button>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <Sidebar
          config={config}
          onArchitectureChange={(arch: TargetArchitecture) =>
            setConfig((prev) => ({ ...prev, architecture: arch }))
          }
          onSdpVersionChange={(version: QnxSdpVersion) =>
            setConfig((prev) => ({ ...prev, sdpVersion: version }))
          }
          onPresetSelect={handlePresetSelect}
          onProjectNameChange={(name: string) =>
            setConfig((prev) => ({ ...prev, projectName: name }))
          }
          onResetSession={handleResetSession}
          geminiConfigured={geminiConfigured}
        />

        <main className="flex-1 min-w-0 p-6 lg:p-10 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'configurator' && (
              <ConfiguratorTab
                config={config}
                onServicesChange={handleServicesChange}
                result={buildResult}
                loading={buildLoading}
                error={buildError}
                onGenerate={handleGenerateBuild}
                onLoadTemplate={() => {
                  setBuildError(null);
                  setBuildResult(buildOfflineTemplate(config));
                }}
              />
            )}

            {activeTab === 'doctor' && (
              <ErrorDoctorTab
                config={config}
                logInput={logInput}
                onLogInputChange={setLogInput}
                result={diagnosticResult}
                loading={diagnosticLoading}
                error={diagnosticError}
                onDiagnose={handleDiagnoseError}
                onLoadOfflinePreview={() => {
                  setDiagnosticError(null);
                  setDiagnosticResult(buildOfflineDiagnostic(logInput));
                }}
              />
            )}

            {activeTab === 'codelab' && (
              <CodelabTab
                config={config}
                topic={codelabTopic}
                onTopicChange={setCodelabTopic}
                result={codelabResult}
                loading={codelabLoading}
                error={codelabError}
                onGenerate={handleGenerateCodelab}
                onLoadTemplate={() => {
                  setCodelabError(null);
                  setCodelabResult(buildOfflineCodelab(codelabTopic, config));
                }}
              />
            )}

            {activeTab === 'submission' && (
              <SubmissionKitTab
                config={config}
                buildResult={buildResult}
                diagnosticResult={diagnosticResult}
                codelabResult={codelabResult}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
