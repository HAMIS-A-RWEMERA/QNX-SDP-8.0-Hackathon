import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(res: Response, err: unknown, fallbackLabel: string): void {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
    res.status(403).json({
      error: 'Gemini API authentication failed. Verify your GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error: 'Gemini API quota exceeded. Try again shortly or check your billing tier in Settings > Secrets.',
    });
    return;
  }
  if (message.includes('NOT_FOUND') || message.includes('404')) {
    res.status(404).json({
      error: `The configured Gemini model (${MODEL_NAME}) was not found.`,
    });
    return;
  }
  res.status(502).json({
    error: `${fallbackLabel}: ${message}`,
  });
}

function parseJsonSafe<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    model: MODEL_NAME,
  });
});

app.post('/api/generate-build', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets, or use the offline template loader.',
    });
    return;
  }

  const { architecture, sdpVersion, projectName, presetId, services } = req.body ?? {};
  if (!architecture || !sdpVersion || !services) {
    res.status(400).json({ error: 'Missing required target configuration fields.' });
    return;
  }

  const prompt = `You are a Principal Embedded Systems Engineer specializing in BlackBerry QNX SDP 8.0 and 7.1, microkernels, mkifs Image Filesystem (IFS) buildfiles, and QEMU virtualization.

Generate a production-quality, syntactically valid QNX buildfile and QEMU launch script for this target configuration:
- Project Name: ${String(projectName || 'qnx-devpilot-node').slice(0, 80)}
- Target Architecture: ${String(architecture).slice(0, 60)}
- QNX SDP Version: ${String(sdpVersion).slice(0, 30)}
- Preset Profile: ${String(presetId || 'custom').slice(0, 50)}
- Memory: ${Number(services.memoryLimitMb) || 512} MB
- CPU Cores: ${Number(services.cpuCores) || 2}
- Scheduling Policy: ${String(services.schedulingPolicy || 'SCHED_FIFO')} (priorities ${Number(services.priorityRangeMin) || 10}..${Number(services.priorityRangeMax) || 63})
- Target Latency Bound: ${Number(services.latencyBoundUs) || 100} us
- Adaptive Partitioning (APS): ${Boolean(services.enableAdaptivePartitioning)}
- Network Stack: ${String(services.networkStack || 'io-sock')}
- DHCP Client: ${Boolean(services.enableDhcp)}
- SSH / Remote Access: ${Boolean(services.enableSsh)}
- IPC Shared Memory: ${Boolean(services.ipcSharedMemory)}
- IPC Message Passing: ${Boolean(services.ipcMessagePassing)}
- IPC Pulse Timers: ${Boolean(services.ipcPulseTimers)}
- slogger2: ${Boolean(services.enableSlogger2)}
- qconn Debug Daemon: ${Boolean(services.enableQconn)}
- pidin / Diagnostic Tools: ${Boolean(services.enablePidinTools)}

Requirements:
1. For QNX SDP 8.0, use proper SDP 8.0 conventions (e.g. io-sock over deprecated io-pkt where selected, procnto-smp-instr, correct startup-* binary matching the architecture, mkifs syntax with [virtual=...], [+script] startup-script, [data=c], and exact shared libraries).
2. For Raspberry Pi 5 (BCM2712) or Custom Hardware Board, provide the mkifs/IFS buildfile and an accurate deployment/QEMU emulation note in qemuScript explaining the boot command or flashing step.
3. Keep output crisp, realistic, and immediately usable with mkifs.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You generate accurate, syntactically valid QNX Neutrino RTOS buildfiles and QEMU boot scripts. Respond strictly in the requested JSON schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            buildfile: { type: Type.STRING },
            qemuScript: { type: Type.STRING },
            summary: { type: Type.STRING },
            architectureBreakdown: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            notes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['buildfile', 'qemuScript', 'summary', 'architectureBreakdown', 'notes'],
        },
      },
    });

    const parsed = parseJsonSafe<{
      buildfile: string;
      qemuScript: string;
      summary: string;
      architectureBreakdown: string[];
      notes: string[];
    }>(response.text);

    if (!parsed) {
      res.status(502).json({ error: 'Gemini returned an unexpected response format. Please retry.' });
      return;
    }

    res.json({
      ...parsed,
      source: 'gemini',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate QNX buildfile');
  }
});

app.post('/api/diagnose-error', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets, or use the offline diagnostic preview.',
    });
    return;
  }

  const { logText, architecture, sdpVersion } = req.body ?? {};
  const trimmedLog = typeof logText === 'string' ? logText.trim().slice(0, 12000) : '';
  if (!trimmedLog) {
    res.status(400).json({ error: 'Paste a slogger2 log, mkifs error, or POSIX trace before diagnosing.' });
    return;
  }

  const prompt = `Analyze this QNX RTOS log / build error / POSIX trace for target "${String(architecture || 'QEMU x86_64')}" running "${String(sdpVersion || 'QNX SDP 8.0')}".

RAW INPUT:
${trimmedLog}

Provide a structured 3-part engineering diagnostic:
1. Root Cause Analysis specific to QNX microkernel / Neutrino IPC / POSIX semantics.
2. Line-by-Line Fix entries pinpointing the issue and exact replacement.
3. A complete patched code snippet or buildfile fragment.
4. Preventative RTOS Best Practice (e.g., pthread_mutexattr_setprotocol, proper shared library listing, startup-script ordering, or io-sock options).
5. A concrete shell verification command (e.g., pidin, slog2info, mkifs, or ldd).`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You are a Principal QNX RTOS debugging engineer. Be concise, technically exact, and avoid filler. Respond strictly in the requested JSON schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            severity: { type: Type.STRING, enum: ['Critical', 'High', 'Moderate'] },
            category: { type: Type.STRING },
            rootCause: { type: Type.STRING },
            lineByLineFix: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  lineRef: { type: Type.STRING },
                  issue: { type: Type.STRING },
                  replacement: { type: Type.STRING },
                },
                required: ['lineRef', 'issue', 'replacement'],
              },
            },
            fixedCode: { type: Type.STRING },
            bestPractice: { type: Type.STRING },
            verificationCommand: { type: Type.STRING },
          },
          required: [
            'title',
            'severity',
            'category',
            'rootCause',
            'lineByLineFix',
            'fixedCode',
            'bestPractice',
            'verificationCommand',
          ],
        },
      },
    });

    const parsed = parseJsonSafe<{
      title: string;
      severity: 'Critical' | 'High' | 'Moderate';
      category: string;
      rootCause: string;
      lineByLineFix: { lineRef: string; issue: string; replacement: string }[];
      fixedCode: string;
      bestPractice: string;
      verificationCommand: string;
    }>(response.text);

    if (!parsed) {
      res.status(502).json({ error: 'Gemini returned an unexpected diagnostic format. Please retry.' });
      return;
    }

    res.json({
      ...parsed,
      source: 'gemini',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to diagnose QNX log');
  }
});

app.post('/api/generate-codelab', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets, or use the offline codelab template.',
    });
    return;
  }

  const { topic, architecture, sdpVersion } = req.body ?? {};
  const trimmedTopic = typeof topic === 'string' ? topic.trim().slice(0, 300) : '';
  if (!trimmedTopic) {
    res.status(400).json({ error: 'Enter a QNX topic or application goal to generate a codelab.' });
    return;
  }

  const prompt = `Create a hands-on, production-grade developer codelab for BlackBerry ${String(sdpVersion || 'QNX SDP 8.0')} targeting "${String(architecture || 'QEMU x86_64')}".

Topic / Goal: ${trimmedTopic}

Include:
1. Title and estimated completion time (minutes).
2. Clear learning objectives and prerequisites (env vars like qnxsdp-env.sh, QEMU, qcc).
3. A complete, compilable C or C++ source file demonstrating the concept using real QNX/POSIX headers (e.g., <sys/neutrino.h>, <sys/mman.h>, <pthread.h>, <sys/dispatch.h>).
4. Exact qcc build command matching the target architecture (e.g., -Vgcc_ntox86_64 or -Vgcc_ntoaarch64le).
5. Exact verification commands on QEMU.
6. Well-structured Markdown guide walkthrough covering each step concisely.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction:
          'You write concise, accurate, step-by-step QNX SDP 8.0 developer codelabs with complete compilable C/C++ code. Respond strictly in the requested JSON schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            estimatedMinutes: { type: Type.INTEGER },
            objectives: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            prerequisites: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            markdown: { type: Type.STRING },
            sourceFilename: { type: Type.STRING },
            sourceCode: { type: Type.STRING },
            buildCommand: { type: Type.STRING },
            verifyCommand: { type: Type.STRING },
          },
          required: [
            'title',
            'estimatedMinutes',
            'objectives',
            'prerequisites',
            'markdown',
            'sourceFilename',
            'sourceCode',
            'buildCommand',
            'verifyCommand',
          ],
        },
      },
    });

    const parsed = parseJsonSafe<{
      title: string;
      estimatedMinutes: number;
      objectives: string[];
      prerequisites: string[];
      markdown: string;
      sourceFilename: string;
      sourceCode: string;
      buildCommand: string;
      verifyCommand: string;
    }>(response.text);

    if (!parsed) {
      res.status(502).json({ error: 'Gemini returned an unexpected codelab format. Please retry.' });
      return;
    }

    res.json({
      ...parsed,
      source: 'gemini',
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate QNX codelab');
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QNX DevPilot 8.0 listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
