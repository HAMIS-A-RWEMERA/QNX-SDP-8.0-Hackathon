export type TrackId =
  | 'robotics-medical'
  | 'automotive-mobility'
  | 'low-level'
  | 'developer-tooling'
  | 'open-source-ports';

export interface HackathonTrack {
  id: TrackId;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image?: string;
  imageAlt?: string;
  diagramType?: 'tooling' | 'ports';
  qnxPrimitives: string[];
  exampleIdeas: string[];
  extraRequirement?: string;
  winnerPrize: string;
  runnerUpPrize: string;
}

export interface PrizeTier {
  id: string;
  title: string;
  winners: number;
  amountEach: number;
  totalAmount: number;
  perks: string;
  category: 'grand' | 'track' | 'bonus' | 'mention' | 'community';
}

export interface TimelineEvent {
  dateLabel: string;
  timeLabel: string;
  title: string;
  detail: string;
  status: 'upcoming' | 'critical' | 'future';
}

export interface JudgingPillar {
  index: string;
  name: string;
  summary: string;
  demoTip: string;
}

export interface ChecklistItemDef {
  id: string;
  label: string;
  detail: string;
  group: 'Core Deliverables' | 'Technical Verification' | 'Optional & Bonus';
  conditionalTrack?: TrackId;
  conditionalBonus?: 'codelab';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CommandSnippet {
  id: string;
  title: string;
  context: string;
  code: string;
}

export const DEADLINE_ISO = '2026-12-15T19:00:00Z'; // Dec 15, 2026 2:00 PM EST / 11:00 AM PST
export const DEVPOST_URL = 'https://qnx.devpost.com/';

export const HERO_IMAGE = '/src/assets/images/hero_qnx_embedded_bench_1797266984766.jpg';

export const VERIFIED_FACTS = [
  {
    label: 'Cash prize pool',
    value: '$50,000 USD',
    sublabel: '16 cash awards plus Community Choice',
  },
  {
    label: 'Submission close',
    value: 'Dec 15, 2026',
    sublabel: '2:00 PM EST / 11:00 AM PST',
  },
  {
    label: 'Entry fee & access',
    value: 'Free globally',
    sublabel: 'Non-commercial QNX Everywhere license',
  },
  {
    label: 'Runtime targets',
    value: 'QNX SDP 8.0',
    sublabel: 'QEMU emulation or Raspberry Pi 5',
  },
];

export const TRACKS: HackathonTrack[] = [
  {
    id: 'robotics-medical',
    index: '01',
    name: 'Robotics and Medical',
    shortName: 'Robotics & Medical',
    tagline: 'Deterministic control loops, sensor fusion, and safety-critical actuation.',
    description:
      'Build real-time robotics stacks, medical monitoring pipelines, teleoperation interfaces, or fail-safe actuator controllers that exploit QNX 8.0 microkernel isolation and bounded interrupt latency.',
    image: '/src/assets/images/track_robotics_medical_1797266984790.jpg',
    imageAlt: 'Machined aluminum collaborative robotic arm joint inside a bright laboratory',
    qnxPrimitives: ['High-resolution timers', 'Priority-inheritance mutexes', 'Resource managers'],
    exampleIdeas: [
      'Deterministic PID joint controller with watchdog recovery on Raspberry Pi 5',
      'Isolated ECG / vital-sign waveform ingest daemon with lock-free ring buffer',
      'Fault-injected robotic emergency-stop supervisor using QNX pulse events',
    ],
    winnerPrize: '$4,000 USD + Senior Exec Chat',
    runnerUpPrize: '$2,000 USD',
  },
  {
    id: 'automotive-mobility',
    index: '02',
    name: 'Automotive and Mobility',
    shortName: 'Automotive & Mobility',
    tagline: 'Digital cockpits, vehicle bus telemetry, and mixed-criticality consolidation.',
    description:
      'Target software-defined vehicles, autonomous sensing, EV battery management dashboards, or CAN/Ethernet telemetry bridges using QNX 8.0 and QNX Hypervisor separation.',
    image: '/src/assets/images/track_automotive_mobility_1797266984638.jpg',
    imageAlt: 'Minimalist digital automotive cockpit prototype inside a daylight engineering studio',
    qnxPrimitives: ['QNX Hypervisor', 'PPS (Persistent Publish/Subscribe)', 'IPC message passing'],
    exampleIdeas: [
      'Dual-domain cluster separating critical brake alerts from infotainment rendering',
      'Real-time CAN-FD anomaly monitor with deterministic frame replay in QEMU',
      'EV thermal-management scheduler broadcasting state over QNX PPS',
    ],
    winnerPrize: '$4,000 USD + Senior Exec Chat',
    runnerUpPrize: '$2,000 USD',
  },
  {
    id: 'low-level',
    index: '03',
    name: 'Low-level Software',
    shortName: 'Low-level Software',
    tagline: 'Drivers, custom resource managers, schedulers, and kernel-adjacent primitives.',
    description:
      'Go close to the metal with custom device drivers, high-throughput IPC transports, filesystems, networking stacks, or adaptive partitioning demos tailored to QNX SDP 8.0.',
    image: '/src/assets/images/track_systems_kernel_1797266985667.jpg',
    imageAlt: 'Macro photograph of a dark printed circuit board microprocessor probed by an oscilloscope',
    qnxPrimitives: ['Neutrino microkernel IPC', 'iofunc / resmgr framework', 'Adaptive Partitioning'],
    exampleIdeas: [
      'Zero-copy shared-memory ring buffer library for multi-process QNX services',
      'Custom /dev/ resource manager exposing virtual I2C/SPI sensor feeds under QEMU',
      'Latency-jitter profiler measuring IRQ dispatch times under synthetic load',
    ],
    winnerPrize: '$4,000 USD + Senior Exec Chat',
    runnerUpPrize: '$2,000 USD',
  },
  {
    id: 'developer-tooling',
    index: '04',
    name: 'Developer Tooling and Host Tools',
    shortName: 'Dev Tooling',
    tagline: 'Accelerate cross-compilation, debugging, QEMU workflows, and tracing.',
    description:
      'Create CLIs, VS Code extensions, CI templates, build-system integrations, or live trace visualizers that make developing and verifying QNX 8.0 software noticeably faster for other engineers.',
    diagramType: 'tooling',
    qnxPrimitives: ['qcc / q++ toolchain', 'tracelogger events', 'QEMU guest orchestration'],
    exampleIdeas: [
      'One-command QEMU image builder & SSH deploy CLI with live serial capture',
      'Interactive flamegraph viewer converting QNX tracelogger captures to browser timelines',
      'GitHub Actions reusable workflow compiling and smoke-testing SDP 8.0 binaries',
    ],
    winnerPrize: '$4,000 USD + Senior Exec Chat',
    runnerUpPrize: '$2,000 USD',
  },
  {
    id: 'open-source-ports',
    index: '05',
    name: 'Open-Source Contribution and Ports',
    shortName: 'OSS & Ports',
    tagline: 'Bring established open-source libraries, runtimes, and utilities to QNX 8.0.',
    description:
      'Port a useful open-source package or contribute QNX 8.0 compatibility fixes directly upstream. Judges look for clean patches, reproducible cross-build recipes, and verified tests running on QNX.',
    diagramType: 'ports',
    qnxPrimitives: ['POSIX compatibility layer', 'CMake / Meson cross files', 'Upstream patch hygiene'],
    exampleIdeas: [
      'Porting an embedded telemetry library, CLI tool, or lightweight database to aarch64le',
      'Submitting upstream CI build verification and PR patches for QNX SDP 8.0',
      'Packaging reproducible build scripts with full test-suite verification logs',
    ],
    extraRequirement:
      'Devpost requires the URL of the upstream open-source project ported or contributed to, plus your pull request URL if one has been opened.',
    winnerPrize: '$4,000 USD + Senior Exec Chat',
    runnerUpPrize: '$2,000 USD',
  },
];

export const PRIZE_TIERS: PrizeTier[] = [
  {
    id: 'grand-prize',
    title: 'Grand Prize',
    winners: 1,
    amountEach: 10000,
    totalAmount: 10000,
    perks: 'Code the Future podcast feature + coffee chat with QNX CEO John Wall',
    category: 'grand',
  },
  {
    id: 'category-winners',
    title: 'Best in Category (5 Tracks)',
    winners: 5,
    amountEach: 4000,
    totalAmount: 20000,
    perks: 'Coffee chat with a QNX senior executive (1 winner per track)',
    category: 'track',
  },
  {
    id: 'category-runners-up',
    title: 'Category Runners-Up (5 Tracks)',
    winners: 5,
    amountEach: 2000,
    totalAmount: 10000,
    perks: 'Recognition across Devpost and QNX developer showcase',
    category: 'track',
  },
  {
    id: 'best-codelab',
    title: 'Bonus: Best Codelab or Tutorial',
    winners: 1,
    amountEach: 3500,
    totalAmount: 3500,
    perks: 'Requires URL to a tutorial created during the submission window teaching QNX 8.0',
    category: 'bonus',
  },
  {
    id: 'best-qnx-tech',
    title: 'Bonus: Best Use of QNX-Specific Technologies',
    winners: 1,
    amountEach: 3500,
    totalAmount: 3500,
    perks: 'Rewards deep use of microkernel IPC, resource managers, PPS, or Hypervisor',
    category: 'bonus',
  },
  {
    id: 'honorable-mentions',
    title: 'Honorable Mentions',
    winners: 3,
    amountEach: 1000,
    totalAmount: 3000,
    perks: 'Selected for standout execution across all tracks',
    category: 'mention',
  },
  {
    id: 'community-choice',
    title: 'Community Choice Award',
    winners: 1,
    amountEach: 0,
    totalAmount: 0,
    perks: 'Official QNX blog and social feature plus QNX swag (non-cash)',
    category: 'community',
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    dateLabel: 'December 15, 2026',
    timeLabel: '2:00 PM EST / 11:00 AM PST / 19:00 UTC',
    title: 'Submission deadline',
    detail:
      'All public repositories, Devpost descriptions, build steps, and 3-minute YouTube demos must be finalized and submitted on qnx.devpost.com.',
    status: 'critical',
  },
  {
    dateLabel: 'January 15 – 29, 2027',
    timeLabel: '14-day review window',
    title: 'Judging and public voting',
    detail:
      'Expert QNX judges score eligible submissions across the four pillars while community voting selects the Community Choice Award.',
    status: 'upcoming',
  },
  {
    dateLabel: 'Around February 4, 2027',
    timeLabel: 'Official Devpost announcement',
    title: 'Winners announced',
    detail:
      'All 16 cash award recipients and the Community Choice winner are published on Devpost and QNX developer channels.',
    status: 'future',
  },
];

export const JUDGING_PILLARS: JudgingPillar[] = [
  {
    index: '01',
    name: 'Technological Implementation',
    summary:
      'How cleanly and robustly QNX SDP 8.0 or QNX-specific mechanisms are integrated, compiled, and executed on QEMU or target hardware.',
    demoTip:
      'Show the actual running QNX 8.0 target terminal or board output—not just host-side slides.',
  },
  {
    index: '02',
    name: 'Design and Architecture',
    summary:
      'Engineering discipline, process isolation, modularity, error recovery, and overall usability of the app, tool, driver, or port.',
    demoTip:
      'Include one concise block diagram explaining how processes exchange messages or pulses.',
  },
  {
    index: '03',
    name: 'Potential Impact',
    summary:
      'Practical usefulness and real-world value for mission-critical embedded systems, robotics, automotive, IoT, or the developer community.',
    demoTip:
      'Name the concrete latency, reliability, or developer-time problem your project solves.',
  },
  {
    index: '04',
    name: 'Quality of Idea',
    summary:
      'Originality, creativity, and clarity of problem-solving—why this concept belongs on a real-time microkernel OS.',
    demoTip:
      'State within the first 25 seconds of your video why QNX 8.0 fits better than a general-purpose OS.',
  },
];

export const CHECKLIST_ITEMS: ChecklistItemDef[] = [
  {
    id: 'repo-public',
    label: 'Public open-source repository published',
    detail: 'Verify GitHub, GitLab, or Bitbucket visibility is public and includes an OSI license.',
    group: 'Core Deliverables',
  },
  {
    id: 'track-selected',
    label: 'Single primary track chosen on Devpost',
    detail: 'Select exactly one category from the five official tracks in the submission form.',
    group: 'Core Deliverables',
  },
  {
    id: 'description-complete',
    label: 'Architecture & implementation write-up ready',
    detail: 'Explain problem statement, process architecture, and how QNX SDP 8.0 is used.',
    group: 'Core Deliverables',
  },
  {
    id: 'demo-video',
    label: 'Public YouTube demo video under 3:00',
    detail: 'Judges are only required to watch the first 3 minutes. Verify link is public, not private.',
    group: 'Core Deliverables',
  },
  {
    id: 'upstream-pr',
    label: 'Upstream project URL and pull request link attached',
    detail: 'Mandatory for Open-Source Contribution and Ports submissions (include PR link if opened).',
    group: 'Core Deliverables',
    conditionalTrack: 'open-source-ports',
  },
  {
    id: 'build-instructions',
    label: 'Reproducible build & run steps documented',
    detail: 'Specify QNX SDP 8.0 version, toolchain target (e.g., x86_64 or aarch64le), and run commands.',
    group: 'Technical Verification',
  },
  {
    id: 'target-env',
    label: 'Runtime target confirmed (QEMU or Raspberry Pi 5)',
    detail: 'State clearly whether judges should reproduce via QEMU emulation or physical hardware.',
    group: 'Technical Verification',
  },
  {
    id: 'qnx-tech-note',
    label: 'QNX-specific APIs highlighted for bonus eligibility',
    detail: 'Document microkernel IPC, resource managers, PPS, Adaptive Partitioning, or Hypervisor usage.',
    group: 'Optional & Bonus',
  },
  {
    id: 'codelab-url',
    label: 'Codelab or tutorial URL published',
    detail: 'Required if entering the $3,500 Best Codelab or Tutorial bonus prize.',
    group: 'Optional & Bonus',
    conditionalBonus: 'codelab',
  },
  {
    id: 'final-devpost-submit',
    label: 'Submit clicked on qnx.devpost.com before 19:00 UTC',
    detail: 'Confirm draft status flips to Submitted with timestamp prior to Dec 15, 2:00 PM EST.',
    group: 'Core Deliverables',
  },
];

export const COMMAND_SNIPPETS: CommandSnippet[] = [
  {
    id: 'env-init',
    title: 'Source SDP 8.0 environment',
    context: 'Host shell template for README build instructions',
    code: `# Load QNX SDP 8.0 compiler & sysroot variables
source "$HOME/qnx800/qnxsdp-env.sh"

# Verify qcc compiler target toolchain
qcc -V`,
  },
  {
    id: 'cross-build',
    title: 'Cross-compile for aarch64le (Pi 5 / QEMU)',
    context: 'Replace main.c with your project entry source',
    code: `# Build optimized release binary for 64-bit ARM QNX 8.0
qcc -Vgcc_ntoaarch64le -O2 -Wall -o bin/app src/main.c

# Or x86_64 target for QEMU x86_64 guest
qcc -Vgcc_ntox86_64 -O2 -Wall -o bin/app_x86 src/main.c`,
  },
  {
    id: 'cmake-note',
    title: 'CMake cross-compilation checklist line',
    context: 'Useful snippet to drop into your repository README',
    code: `cmake -B build -DCMAKE_BUILD_TYPE=Release \\
  -DCMAKE_TOOLCHAIN_FILE=cmake/qnx-sdp8-aarch64.cmake
cmake --build build -j`,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Is the Grand Prize meeting with the QNX President or QNX CEO?',
    answer:
      'Public Devpost and announcement details list the Grand Prize perk as a coffee chat with QNX CEO John Wall plus a feature on the Code the Future podcast. The five Category Winners each receive a coffee chat with a QNX senior executive.',
  },
  {
    question: 'Do I need a Raspberry Pi 5 or paid license to compete?',
    answer:
      'No. QNX Everywhere provides free non-commercial access to QNX SDP 8.0, Developer Desktop, and the QNX Hypervisor. Physical hardware like a Raspberry Pi 5 is optional—you can build, test, and record your demo using QEMU.',
  },
  {
    question: 'Who is eligible to enter?',
    answer:
      'The competition is open globally to individuals who have reached the legal age of majority (18+ in most jurisdictions), teams, and organizations, subject to standard Devpost and OFAC regional exclusions listed in the official rules.',
  },
  {
    question: 'How strict is the 3-minute video rule?',
    answer:
      'Your public YouTube demo can technically be longer, but judges are only required to watch up to the first 3 minutes. Front-load the working QNX 8.0 demonstration and architectural rationale right at the start.',
  },
  {
    question: 'Are the $50,000 awards guaranteed to sum as listed?',
    answer:
      'Yes: Grand Prize ($10,000) + 5 Category Winners ($20,000) + 5 Category Runners-Up ($10,000) + Best Codelab/Tutorial ($3,500) + Best Use of QNX-Specific Tech ($3,500) + 3 Honorable Mentions ($3,000) equals $50,000 USD across 16 cash award slots, plus the non-cash Community Choice Award.',
  },
];
