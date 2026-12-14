export type TargetArchitecture =
  | 'QEMU x86_64'
  | 'QEMU ARM64 (Virt)'
  | 'Raspberry Pi 5 (BCM2712)'
  | 'Custom Hardware Board';

export type QnxSdpVersion = 'QNX SDP 8.0' | 'QNX SDP 7.1';

export type QuickPresetId =
  | 'robotics-medical'
  | 'automotive-ecu'
  | 'minimal-core'
  | 'dev-tooling';

export type SchedulingPolicy = 'SCHED_FIFO' | 'SCHED_RR' | 'SCHED_SPORADIC';
export type NetworkStack = 'io-sock' | 'io-pkt-v4-hc' | 'none';

export interface QnxServiceConfig {
  memoryLimitMb: number;
  cpuCores: number;
  schedulingPolicy: SchedulingPolicy;
  priorityRangeMin: number;
  priorityRangeMax: number;
  latencyBoundUs: number;
  enableAdaptivePartitioning: boolean;
  networkStack: NetworkStack;
  enableDhcp: boolean;
  enableSsh: boolean;
  ipcSharedMemory: boolean;
  ipcMessagePassing: boolean;
  ipcPulseTimers: boolean;
  enableSlogger2: boolean;
  enableQconn: boolean;
  enablePidinTools: boolean;
}

export interface TargetConfig {
  architecture: TargetArchitecture;
  sdpVersion: QnxSdpVersion;
  presetId: QuickPresetId;
  projectName: string;
  services: QnxServiceConfig;
}

export interface BuildGenerationResult {
  buildfile: string;
  qemuScript: string;
  summary: string;
  architectureBreakdown: string[];
  notes: string[];
  source: 'gemini' | 'template';
  generatedAt: string;
}

export interface DiagnosticFixStep {
  lineRef: string;
  issue: string;
  replacement: string;
}

export interface DiagnosticResult {
  title: string;
  severity: 'Critical' | 'High' | 'Moderate';
  category: string;
  rootCause: string;
  lineByLineFix: DiagnosticFixStep[];
  fixedCode: string;
  bestPractice: string;
  verificationCommand: string;
  source: 'gemini' | 'template';
  generatedAt: string;
}

export interface CodelabResult {
  title: string;
  estimatedMinutes: number;
  objectives: string[];
  prerequisites: string[];
  markdown: string;
  sourceFilename: string;
  sourceCode: string;
  buildCommand: string;
  verifyCommand: string;
  source: 'gemini' | 'template';
  generatedAt: string;
}

export interface PresetDefinition {
  id: QuickPresetId;
  label: string;
  shortDesc: string;
  services: QnxServiceConfig;
}

export interface SampleLogEntry {
  id: string;
  label: string;
  category: string;
  log: string;
}

export type WorkbenchTab = 'configurator' | 'doctor' | 'codelab' | 'submission';
