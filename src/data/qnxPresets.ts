import {
  BuildGenerationResult,
  CodelabResult,
  DiagnosticResult,
  PresetDefinition,
  SampleLogEntry,
  TargetArchitecture,
  TargetConfig,
} from '../types/qnx';

export const TARGET_ARCHITECTURES: TargetArchitecture[] = [
  'QEMU x86_64',
  'QEMU ARM64 (Virt)',
  'Raspberry Pi 5 (BCM2712)',
  'Custom Hardware Board',
];

export const QNX_PRESETS: PresetDefinition[] = [
  {
    id: 'robotics-medical',
    label: 'Robotics & Medical RTOS Node',
    shortDesc: 'Deterministic FIFO control loop, APS isolation, shared-memory IPC, and slogger2 tracing.',
    services: {
      memoryLimitMb: 1024,
      cpuCores: 4,
      schedulingPolicy: 'SCHED_FIFO',
      priorityRangeMin: 15,
      priorityRangeMax: 63,
      latencyBoundUs: 50,
      enableAdaptivePartitioning: true,
      networkStack: 'io-sock',
      enableDhcp: true,
      enableSsh: false,
      ipcSharedMemory: true,
      ipcMessagePassing: true,
      ipcPulseTimers: true,
      enableSlogger2: true,
      enableQconn: true,
      enablePidinTools: true,
    },
  },
  {
    id: 'automotive-ecu',
    label: 'Automotive ECU / Gateway',
    shortDesc: 'High-throughput io-sock networking, sporadic task bounds, and partition-isolated messaging.',
    services: {
      memoryLimitMb: 2048,
      cpuCores: 4,
      schedulingPolicy: 'SCHED_SPORADIC',
      priorityRangeMin: 10,
      priorityRangeMax: 60,
      latencyBoundUs: 80,
      enableAdaptivePartitioning: true,
      networkStack: 'io-sock',
      enableDhcp: true,
      enableSsh: true,
      ipcSharedMemory: true,
      ipcMessagePassing: true,
      ipcPulseTimers: true,
      enableSlogger2: true,
      enableQconn: true,
      enablePidinTools: true,
    },
  },
  {
    id: 'minimal-core',
    label: 'Minimal Microkernel Core',
    shortDesc: 'Lean bootable IFS with procnto, serial console, and core POSIX message passing only.',
    services: {
      memoryLimitMb: 256,
      cpuCores: 1,
      schedulingPolicy: 'SCHED_FIFO',
      priorityRangeMin: 10,
      priorityRangeMax: 32,
      latencyBoundUs: 40,
      enableAdaptivePartitioning: false,
      networkStack: 'none',
      enableDhcp: false,
      enableSsh: false,
      ipcSharedMemory: false,
      ipcMessagePassing: true,
      ipcPulseTimers: true,
      enableSlogger2: true,
      enableQconn: false,
      enablePidinTools: false,
    },
  },
  {
    id: 'dev-tooling',
    label: 'Developer Tooling & Debug Host',
    shortDesc: 'Full io-sock + DHCP + SSH + qconn remote debugging setup for fast QEMU iteration.',
    services: {
      memoryLimitMb: 1024,
      cpuCores: 2,
      schedulingPolicy: 'SCHED_RR',
      priorityRangeMin: 10,
      priorityRangeMax: 50,
      latencyBoundUs: 250,
      enableAdaptivePartitioning: false,
      networkStack: 'io-sock',
      enableDhcp: true,
      enableSsh: true,
      ipcSharedMemory: true,
      ipcMessagePassing: true,
      ipcPulseTimers: true,
      enableSlogger2: true,
      enableQconn: true,
      enablePidinTools: true,
    },
  },
];

export const SAMPLE_LOGS: SampleLogEntry[] = [
  {
    id: 'priority-inversion',
    label: 'Load Sample Thread Priority Inversion Bug',
    category: 'Scheduling / POSIX Mutex',
    log: `Jan 01 00:00:14.212   actuator_ctrl.4109   CRITICAL  0  control_loop missed 1000us deadline (actual: 18420us)
Jan 01 00:00:14.213   actuator_ctrl.4109   ERROR     0  tid=3 (prio=50, SCHED_FIFO) blocked on MUTEX 0x1048f2a0 owned by tid=1 (prio=10)
Jan 01 00:00:14.214   telemetry_tx.4112    WARN      0  tid=2 (prio=30, SCHED_RR) preempting tid=1 during I2C write burst
# Snippet from actuator_ctrl.c:
pthread_mutex_t bus_lock;
pthread_mutex_init(&bus_lock, NULL);`,
  },
  {
    id: 'missing-library',
    label: 'Load Sample Missing Library Error',
    category: 'mkifs / Dynamic Linker',
    log: `Path=0 - QNX x86_64
ldd:FATAL: Could not load library libjson-c.so.5
Unable to start /proc/boot/sensor_fusion (2)
Process 4099 (sensor_fusion) exited status=1
# Excerpt from target.build:
[+script] startup-script = {
    display_msg Booting QNX SDP 8.0 node...
    slogger2 &
    sensor_fusion &
}
libc.so
libm.so`,
  },
  {
    id: 'qemu-network',
    label: 'Load Sample QEMU Network Binding Crash',
    category: 'io-sock / QEMU VirtIO',
    log: `Jan 01 00:00:03.008   io-sock.4102   ERROR   0  devs-virtio.so: failed to attach device (ENODEV)
Jan 01 00:00:03.011   dhclient.4105  ERROR   0  no interfaces found matching vtnet0
Jan 01 00:00:03.014   qconn.4108     WARN    0  bind(0.0.0.0:8000): Address not available
# QEMU launch command used:
qemu-system-x86_64 -m 1024 -smp 2 -kernel ifs-x86_64.bin -nographic`,
  },
];

export const DEFAULT_CODELAB_TOPICS = [
  'Writing a Zero-Copy Shared Memory Driver on QNX SDP 8.0',
  'Building a QNX Resource Manager with MsgReceive and MsgReply',
  'Deterministic Control Loop with POSIX Timers and Pulses',
  'Setting up Adaptive Partitioning (APS) for Robotics Workloads',
];

function getTargetToolchain(arch: TargetArchitecture): string {
  if (arch === 'QEMU ARM64 (Virt)' || arch === 'Raspberry Pi 5 (BCM2712)') {
    return 'aarch64le';
  }
  return 'x86_64';
}

export function buildOfflineTemplate(config: TargetConfig): BuildGenerationResult {
  const isArm = config.architecture === 'QEMU ARM64 (Virt)' || config.architecture === 'Raspberry Pi 5 (BCM2712)';
  const isSdp8 = config.sdpVersion === 'QNX SDP 8.0';
  const virtualDirective = isArm ? '[virtual=aarch64le,elf] .bootstrap = {' : '[virtual=x86_64,bios] .bootstrap = {';
  const startupBin =
    config.architecture === 'Raspberry Pi 5 (BCM2712)'
      ? 'startup-bcm2712-rpi5 -v -D pl011'
      : isArm
        ? 'startup-qemu-virt-arm64 -v'
        : 'startup-x86 -v';
  const netDaemon =
    config.services.networkStack === 'io-sock'
      ? 'io-sock -m pci'
      : config.services.networkStack === 'io-pkt-v4-hc'
        ? 'io-pkt-v4-hc -d virtio'
        : '# Networking disabled in this profile';

  const bootSteps: string[] = [
    `display_msg "Booting ${config.projectName} (${config.sdpVersion} / ${config.architecture})"`,
    'PATH=/proc/boot:/bin:/usr/bin LD_LIBRARY_PATH=/proc/boot:/lib:/usr/lib',
  ];
  if (config.services.enableSlogger2) {
    bootSteps.push('slogger2 -U 0:0 &');
    bootSteps.push('waitfor /dev/slog2 4');
  }
  if (config.services.networkStack !== 'none') {
    bootSteps.push(`${netDaemon} &`);
    bootSteps.push('waitfor /dev/socket 4');
    if (config.services.enableDhcp) {
      bootSteps.push('dhclient -d wm0 &');
    }
    if (config.services.enableSsh) {
      bootSteps.push('# Start sshd once host keys are mounted');
      bootSteps.push('# sshd -f /etc/ssh/sshd_config &');
    }
  }
  if (config.services.enableQconn) {
    bootSteps.push('qconn &');
  }
  bootSteps.push('devc-pty &');
  bootSteps.push('reopen /dev/ser1');
  bootSteps.push('[+session] sh &');

  const files: string[] = [
    'libc.so',
    'libm.so',
    'libslog2.so',
    'sh=ksh',
    'ls',
    'cat',
    'devc-pty',
  ];
  if (config.services.enableSlogger2) files.push('slogger2', 'slog2info');
  if (config.services.enablePidinTools) files.push('pidin', 'use', 'slay');
  if (config.services.enableQconn) files.push('qconn');
  if (config.services.networkStack === 'io-sock') {
    files.push('io-sock', 'libsocket.so', 'devs-virtio.so', 'dhclient', 'ifconfig');
  } else if (config.services.networkStack === 'io-pkt-v4-hc') {
    files.push('io-pkt-v4-hc', 'libsocket.so', 'devnp-virtio.so', 'dhclient', 'ifconfig');
  }
  if (config.services.ipcSharedMemory) files.push('libregex.so');

  const buildfile = `# ${config.projectName} — ${config.sdpVersion} (${config.architecture})
# Offline reference template — generate with Gemini for tailored drivers and tuning.

${virtualDirective}
    ${startupBin}
    PATH=/proc/boot:/bin:/usr/bin LD_LIBRARY_PATH=/proc/boot:/lib:/usr/lib \\
      procnto-smp-instr${config.services.enableAdaptivePartitioning ? ' -ae' : ''}
}

[+script] startup-script = {
    ${bootSteps.join('\n    ')}
}

# Symlinks
[type=link] /bin/sh=/proc/boot/ksh
[type=link] /dev/console=/dev/ser1

# Core Libraries and Runtime Utilities
[data=c]
${files.join('\n')}
`;

  const ifsName = isArm ? 'ifs-arm64.bin' : 'ifs-x86_64.bin';
  let qemuScript = '';
  if (config.architecture === 'QEMU ARM64 (Virt)') {
    qemuScript = `#!/usr/bin/env bash
set -euo pipefail

# Build IFS image
mkifs -v target.build ${ifsName}

# Boot QNX ARM64 Virt target in QEMU
qemu-system-aarch64 \\
  -machine virt \\
  -cpu cortex-a57 \\
  -smp ${config.services.cpuCores} \\
  -m ${config.services.memoryLimitMb} \\
  -kernel ${ifsName} \\
  -nographic \\
  -serial mon:stdio${
    config.services.networkStack !== 'none'
      ? ` \\
  -netdev user,id=net0,hostfwd=tcp::8000-:8000,hostfwd=tcp::2222-:22 \\
  -device virtio-net-device,netdev=net0`
      : ''
  }`;
  } else if (config.architecture === 'Raspberry Pi 5 (BCM2712)') {
    qemuScript = `#!/usr/bin/env bash
set -euo pipefail

# Build IFS image for Raspberry Pi 5 (BCM2712)
mkifs -v target.build ${ifsName}

# Copy ${ifsName} to the FAT32 boot partition of your SD card as kernel8.img
# Add to config.txt:
#   arm_64bit=1
#   enable_uart=1
#   kernel=kernel8.img
cp ${ifsName} /Volumes/BOOT/kernel8.img`;
  } else if (config.architecture === 'Custom Hardware Board') {
    qemuScript = `#!/usr/bin/env bash
set -euo pipefail

# Build IFS image for Custom Hardware Board
mkifs -v target.build ${ifsName}

# Deploy via TFTP/U-Boot or JTAG to target RAM load address:
#   tftpboot 0x80000000 ${ifsName}
#   go 0x80000000
echo "Built ${ifsName} (${config.services.memoryLimitMb}MB target profile, ${config.services.cpuCores} cores)"`;
  } else {
    qemuScript = `#!/usr/bin/env bash
set -euo pipefail

# Build IFS image
mkifs -v target.build ${ifsName}

# Boot QNX x86_64 target in QEMU
qemu-system-x86_64 \\
  -m ${config.services.memoryLimitMb} \\
  -smp ${config.services.cpuCores} \\
  -cpu max \\
  -kernel ${ifsName} \\
  -nographic \\
  -serial mon:stdio${
    config.services.networkStack !== 'none'
      ? ` \\
  -netdev user,id=net0,hostfwd=tcp::8000-:8000,hostfwd=tcp::2222-:22 \\
  -device virtio-net-pci,netdev=net0`
      : ''
  }`;
  }

  return {
    buildfile,
    qemuScript,
    summary: `Reference ${config.sdpVersion} buildfile for ${config.architecture} with ${config.services.schedulingPolicy} (${config.services.priorityRangeMin}–${config.services.priorityRangeMax}) and ${config.services.networkStack === 'none' ? 'no network stack' : config.services.networkStack}.`,
    architectureBreakdown: [
      `Microkernel: procnto-smp-instr on ${config.services.cpuCores} core(s), ${config.services.memoryLimitMb} MB RAM`,
      `Scheduler: ${config.services.schedulingPolicy}, priorities ${config.services.priorityRangeMin}–${config.services.priorityRangeMax}, ${config.services.latencyBoundUs} us target latency`,
      `Network: ${config.services.networkStack === 'none' ? 'Disabled (minimal footprint)' : `${config.services.networkStack}${isSdp8 ? ' (SDP 8.0 native)' : ''}${config.services.enableDhcp ? ' + DHCP' : ''}`}`,
      `Diagnostics: ${[config.services.enableSlogger2 && 'slogger2', config.services.enableQconn && 'qconn', config.services.enablePidinTools && 'pidin'].filter(Boolean).join(', ') || 'Minimal serial console'}`,
    ],
    notes: [
      'Offline template loaded. Run "Generate with Gemini" for tailored hardware flags and driver tuning.',
      config.services.enableQconn
        ? 'qconn listens on TCP port 8000; QEMU hostfwd maps localhost:8000 to target:8000.'
        : 'Enable qconn if you plan to attach Momentics IDE or remote GDB.',
    ],
    source: 'template',
    generatedAt: new Date().toISOString(),
  };
}

export function buildOfflineDiagnostic(logText: string): DiagnosticResult {
  const lower = logText.toLowerCase();
  if (lower.includes('ldd:fatal') || lower.includes('could not load library')) {
    return {
      title: 'Missing Shared Library in QNX IFS Image',
      severity: 'Critical',
      category: 'Dynamic Linker / mkifs',
      rootCause:
        'The QNX dynamic linker failed to resolve libjson-c.so.5 inside /proc/boot or /lib because the library was omitted from the mkifs buildfile [data=c] section.',
      lineByLineFix: [
        {
          lineRef: 'target.build (library list)',
          issue: 'libjson-c.so.5 is not staged into the IFS image.',
          replacement: 'Add libjson-c.so.5 under [data=c] and ensure LD_LIBRARY_PATH includes /proc/boot:/lib.',
        },
        {
          lineRef: 'startup-script',
          issue: 'Application starts immediately without waiting for slogger2.',
          replacement: 'Insert "waitfor /dev/slog2 4" before launching sensor_fusion.',
        },
      ],
      fixedCode: `[+script] startup-script = {
    display_msg Booting QNX SDP 8.0 node...
    PATH=/proc/boot:/bin:/usr/bin LD_LIBRARY_PATH=/proc/boot:/lib:/usr/lib
    slogger2 &
    waitfor /dev/slog2 4
    sensor_fusion &
}

[data=c]
libc.so
libm.so
libslog2.so
libjson-c.so.5
sensor_fusion`,
      bestPractice:
        'Always inspect compiled QNX binaries with the target-specific objdump or ldd before running mkifs, and include versioned SONAME symlinks (e.g., libjson-c.so.5) inside the buildfile.',
      verificationCommand: 'ntox86_64-objdump -p sensor_fusion | grep NEEDED',
      source: 'template',
      generatedAt: new Date().toISOString(),
    };
  }

  if (lower.includes('io-sock') || lower.includes('virtio') || lower.includes('vtnet')) {
    return {
      title: 'QEMU VirtIO NIC Missing for io-sock',
      severity: 'High',
      category: 'Networking / QEMU Configuration',
      rootCause:
        'io-sock loaded devs-virtio.so, but QEMU was launched without a virtual NIC device (-netdev / -device virtio-net-pci). As a result, vtnet0 never attached and qconn failed to bind port 8000.',
      lineByLineFix: [
        {
          lineRef: 'qemu-system-x86_64 flags',
          issue: 'Missing -netdev and -device arguments.',
          replacement: 'Append -netdev user,id=net0,hostfwd=tcp::8000-:8000 -device virtio-net-pci,netdev=net0.',
        },
        {
          lineRef: 'startup-script',
          issue: 'dhclient executes before /dev/socket is ready.',
          replacement: 'Run "waitfor /dev/socket 4" before dhclient or qconn.',
        },
      ],
      fixedCode: `qemu-system-x86_64 \\
  -m 1024 \\
  -smp 2 \\
  -cpu max \\
  -kernel ifs-x86_64.bin \\
  -nographic \\
  -serial mon:stdio \\
  -netdev user,id=net0,hostfwd=tcp::8000-:8000 \\
  -device virtio-net-pci,netdev=net0`,
      bestPractice:
        'Gate dependent network daemons (dhclient, sshd, qconn) behind explicit waitfor /dev/socket checks in startup-script so cold boots stay deterministic.',
      verificationCommand: 'ifconfig -a && slog2info | grep -i virtio',
      source: 'template',
      generatedAt: new Date().toISOString(),
    };
  }

  return {
    title: 'Unbounded Priority Inversion on POSIX Mutex',
    severity: 'Critical',
    category: 'Real-Time Scheduling / Synchronization',
    rootCause:
      'High-priority control_loop thread (prio 50, SCHED_FIFO) blocked on a default mutex held by tid=1 (prio 10). While waiting, medium-priority telemetry_tx (prio 30, SCHED_RR) preempted tid=1, causing an 18.4 ms deadline overrun.',
    lineByLineFix: [
      {
        lineRef: 'actuator_ctrl.c: pthread_mutex_init',
        issue: 'NULL mutex attributes disable priority inheritance.',
        replacement: 'Configure pthread_mutexattr_setprotocol(&attr, PTHREAD_PRIO_INHERIT) before initializing bus_lock.',
      },
      {
        lineRef: 'actuator_ctrl.c: cleanup',
        issue: 'Ensure mutex attribute object is destroyed after initialization.',
        replacement: 'Call pthread_mutexattr_destroy(&attr) immediately after pthread_mutex_init.',
      },
    ],
    fixedCode: `pthread_mutex_t bus_lock;
pthread_mutexattr_t attr;

pthread_mutexattr_init(&attr);
pthread_mutexattr_setprotocol(&attr, PTHREAD_PRIO_INHERIT);
if (pthread_mutex_init(&bus_lock, &attr) != 0) {
    perror("pthread_mutex_init");
    exit(EXIT_FAILURE);
}
pthread_mutexattr_destroy(&attr);`,
    bestPractice:
      'Always initialize shared mutexes accessed across priority bands with PTHREAD_PRIO_INHERIT (or PTHREAD_PRIO_PROTECT) and keep critical sections free of blocking I/O calls.',
    verificationCommand: 'pidin -p actuator_ctrl threads && pidin sched',
    source: 'template',
    generatedAt: new Date().toISOString(),
  };
}

export function buildOfflineCodelab(topic: string, config: TargetConfig): CodelabResult {
  const arch = getTargetToolchain(config.architecture);
  const title = topic.trim() || 'Zero-Copy Shared Memory IPC on QNX SDP 8.0';
  return {
    title,
    estimatedMinutes: 20,
    objectives: [
      `Create and map a POSIX shared memory object on ${config.sdpVersion}`,
      'Synchronize producer and consumer threads without copying payload buffers',
      `Cross-compile with qcc targeting ${arch} and verify inside QEMU`,
    ],
    prerequisites: [
      `${config.sdpVersion} installed with qnxsdp-env.sh sourced`,
      'QEMU image built with libc.so and libslog2.so',
      'Terminal access to the target serial console',
    ],
    markdown: `### Overview
Zero-copy IPC avoids kernel buffer copies when moving sensor frames or telemetry between processes on QNX Neutrino.

### Step 1: Allocate the Shared Memory Region
Call \`shm_open("/qnx_ring", O_CREAT | O_RDWR, 0600)\`, size it with \`ftruncate()\`, and map it into both processes using \`mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0)\`.

### Step 2: Synchronize Safely
Pair the shared ring buffer with a process-shared mutex (\`PTHREAD_PROCESS_SHARED\`) and \`PTHREAD_PRIO_INHERIT\` so high-priority control loops remain bounded.

### Step 3: Build & Run on QEMU
Compile with \`qcc\`, copy the binary into your IFS buildfile under \`[data=c]\`, rebuild with \`mkifs\`, and launch QEMU.`,
    sourceFilename: 'shm_demo.c',
    sourceCode: `#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <unistd.h>

#define SHM_NAME "/qnx_devpilot_shm"
#define SHM_SIZE 4096

int main(void) {
    int fd = shm_open(SHM_NAME, O_CREAT | O_RDWR, 0600);
    if (fd == -1) {
        perror("shm_open");
        return EXIT_FAILURE;
    }
    if (ftruncate(fd, SHM_SIZE) == -1) {
        perror("ftruncate");
        close(fd);
        return EXIT_FAILURE;
    }

    char *region = mmap(NULL, SHM_SIZE, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0);
    if (region == MAP_FAILED) {
        perror("mmap");
        close(fd);
        return EXIT_FAILURE;
    }

    snprintf(region, SHM_SIZE, "QNX SDP 8.0 zero-copy frame ready on %s", "${config.architecture}");
    printf("Mapped %d bytes at %p -> %s\\n", SHM_SIZE, (void *)region, region);

    munmap(region, SHM_SIZE);
    close(fd);
    shm_unlink(SHM_NAME);
    return EXIT_SUCCESS;
}`,
    buildCommand: `qcc -Vgcc_nto${arch} -O2 -Wall -o shm_demo shm_demo.c`,
    verifyCommand: './shm_demo && ls -l /dev/shmem',
    source: 'template',
    generatedAt: new Date().toISOString(),
  };
}

export function generateSubmissionMarkdown(params: {
  config: TargetConfig;
  buildResult: BuildGenerationResult | null;
  diagnosticResult: DiagnosticResult | null;
  codelabResult: CodelabResult | null;
}): { readme: string; pitch: string } {
  const { config, buildResult, diagnosticResult, codelabResult } = params;
  const pitch = `${config.projectName} is built with QNX DevPilot 8.0—a host-side developer workbench that turns complex QNX SDP 8.0 onboarding into a fast, repeatable workflow. Instead of hand-debugging mkifs buildfiles, QEMU VirtIO flags, and POSIX priority inversions across scattered docs, teams configure a target (${config.architecture}, ${config.services.schedulingPolicy}), generate a ready-to-boot IFS buildfile, diagnose slogger2/mkifs failures with root-cause patches, and produce runnable qcc codelabs in minutes.`;

  const readme = `# ${config.projectName}

Built with **QNX DevPilot 8.0** for **${config.sdpVersion}** targeting **${config.architecture}**.

## Target Architecture Summary
- **Platform:** ${config.architecture}
- **OS Version:** ${config.sdpVersion}
- **CPU / Memory:** ${config.services.cpuCores} core(s) · ${config.services.memoryLimitMb} MB RAM
- **Scheduling Policy:** \`${config.services.schedulingPolicy}\` (priorities ${config.services.priorityRangeMin}–${config.services.priorityRangeMax}, ${config.services.latencyBoundUs} us target latency)
- **Adaptive Partitioning (APS):** ${config.services.enableAdaptivePartitioning ? 'Enabled' : 'Disabled'}
- **Network Stack:** ${config.services.networkStack === 'none' ? 'Disabled' : `\`${config.services.networkStack}\`${config.services.enableDhcp ? ' + DHCP' : ''}${config.services.enableSsh ? ' + SSH' : ''}`}
- **Diagnostics:** ${[config.services.enableSlogger2 && 'slogger2', config.services.enableQconn && 'qconn', config.services.enablePidinTools && 'pidin'].filter(Boolean).join(', ') || 'Serial console only'}

## Artifacts Generated in This Session
- **Target Buildfile & QEMU Script:** ${buildResult ? `Ready (${buildResult.source === 'gemini' ? 'Gemini-generated' : 'Offline template'})` : 'Not generated yet'}
- **Error Diagnostic Report:** ${diagnosticResult ? diagnosticResult.title : 'Not run yet'}
- **Interactive Codelab:** ${codelabResult ? codelabResult.title : 'Not generated yet'}

## Quickstart
\`\`\`bash
source ~/qnx800/qnxsdp-env.sh
mkifs -v target.build ifs-target.bin
bash boot_qemu.sh
\`\`\`

${buildResult ? `## QEMU Launch Command\n\`\`\`bash\n${buildResult.qemuScript}\n\`\`\`\n` : ''}${codelabResult ? `## Companion Codelab Build\n\`\`\`bash\n${codelabResult.buildCommand}\n${codelabResult.verifyCommand}\n\`\`\`\n` : ''}
## License
MIT`;

  return { readme, pitch };
}
