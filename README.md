# QNX DevPilot 8.0

[![QNX SDP 8.0](https://img.shields.io/badge/QNX-SDP%208.0-00E5FF?style=flat-square&labelColor=1E1E2E)](https://qnx.devpost.com/)
[![Gemini API](https://img.shields.io/badge/Gemini%20API-%40google%2Fgenai-50FA7B?style=flat-square&labelColor=1E1E2E)](https://aistudio.google.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F8FAFC?style=flat-square&labelColor=1E1E2E)](LICENSE)

A host-side developer workbench for **BlackBerry QNX SDP 8.0** (and SDP 7.1) that simplifies target configuration, Image Filesystem (`mkifs`) buildfile generation, QEMU virtual target bootstrapping, log diagnostics, and interactive codelab creation.

## Problem
Onboarding onto QNX SDP 8.0 involves stitching together architecture-specific startup binaries, `mkifs` buildfiles, `io-sock` VirtIO flags for QEMU, shared library dependencies, and real-time POSIX scheduling attributes. Debugging failures across `slogger2`, `mkifs`, and `pidin` slows down prototyping and increases setup friction for embedded developers.

## What QNX DevPilot 8.0 Includes

1. **Target & IFS Configurator**
   - Choose target architecture (`QEMU x86_64`, `QEMU ARM64 (Virt)`, `Raspberry Pi 5 (BCM2712)`, or `Custom Hardware Board`), SDP version (`QNX SDP 8.0` / `7.1`), and quick presets (`Robotics & Medical RTOS Node`, `Automotive ECU / Gateway`, `Minimal Microkernel Core`, `Developer Tooling & Debug Host`).
   - Configure SMP cores, RAM allocation, scheduling policy (`SCHED_FIFO`, `SCHED_RR`, `SCHED_SPORADIC`), priority bounds, Adaptive Partitioning (APS), networking stack (`io-sock` / `io-pkt-v4-hc`), IPC services, and diagnostic daemons (`slogger2`, `qconn`, `pidin`).
   - Generates a downloadable `target.build` IFS buildfile and `boot_qemu.sh` launch script via Gemini (with a deterministic **Load Template** option for offline inspection).

2. **QNX Error Doctor & Log Diagnostics**
   - Paste raw `slogger2` output, `mkifs` build errors, or POSIX C/C++ traces.
   - Includes three one-click sample failures: Thread Priority Inversion Bug, Missing Library Error, and QEMU Network Binding Crash.
   - Returns a structured 3-part diagnostic: **Root Cause Analysis**, **Line-by-Line Fix & Patched Code**, and **Preventative RTOS Best Practice** with a verification command.

3. **Instant Codelab & Tutorial Generator**
   - Enter any QNX topic or application goal (e.g., *Writing a Zero-Copy Shared Memory Driver on QNX SDP 8.0*).
   - Produces objectives, prerequisites, a step-by-step Markdown walkthrough, complete C source code, exact `qcc` cross-compilation commands, and QEMU verification steps.

4. **Devpost Submission Kit**
   - Auto-assembles your active session into a target architecture breakdown, elevator pitch, and GitHub-ready `README.md` with one-click copy and download.

## Architecture
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Express server (`server.ts`) exposing server-side API endpoints using `@google/genai` (`gemini-4-hydrogen`):
  - `GET /api/health` — checks whether `GEMINI_API_KEY` is configured on the server
  - `POST /api/generate-build` — generates `target.build` and `boot_qemu.sh`
  - `POST /api/diagnose-error` — returns structured 3-part QNX error diagnostics
  - `POST /api/generate-codelab` — generates runnable QNX codelabs and C/C++ code
- **Security:** `GEMINI_API_KEY` is read exclusively on the server via `process.env.GEMINI_API_KEY` and is never exposed to the browser.

## Run Locally

### Prerequisites
- Node.js 20+
- Optional: A Gemini API key for live AI generation (the app also includes deterministic offline templates/previews for every tab)

### Setup
```bash
npm install
```

Create a `.env` file in the project root (see `.env.example`):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the development server:
```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build
```bash
npm run build
npm run lint
npm start
```

## License
MIT
