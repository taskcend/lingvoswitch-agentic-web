# LingvoSwitch Agentic Web Studio (WWAW MVP 0.3)

**Portable, browser-native multilingual multi-agent network for 17-pair keyboard layout recovery, exact base-10 decimal semantic math, and 18-language proofreading & 4-tone rewrites — powered by Google DeepMind Gemini API (BYOK) and Gemma 4 (Apache 2.0).**

Built for **[The Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/)** (`cognizant-ai-labs/agentic-web` · Worldwide Agentic Web MVP Profile 0.3).

---

## Live Public Endpoints (No Login · No Paywall · CORS Enabled)

| Resource | Live HTTPS URL |
| --- | --- |
| **Agentic Web Studio (Browser Runtime)** | [`https://www.taskcend.com/lingvoswitch-agent.html`](https://www.taskcend.com/lingvoswitch-agent.html) |
| **Canonical WWAW Network URL (§3.2)** | [`https://www.taskcend.com/lingvoswitch-agent/lingvoswitch_studio`](https://www.taskcend.com/lingvoswitch-agent/lingvoswitch_studio) |
| **WWAW Well-Known Site Manifest** | [`https://www.taskcend.com/.well-known/agent-manifest.json`](https://www.taskcend.com/.well-known/agent-manifest.json) |
| **WWAW Subfolder Site Manifest** | [`https://www.taskcend.com/lingvoswitch-agent/agent-manifest.json`](https://www.taskcend.com/lingvoswitch-agent/agent-manifest.json) |
| **Resolved Neuro SAN Network Graph (JSON)** | [`https://www.taskcend.com/agents/lingvoswitch.network.json`](https://www.taskcend.com/agents/lingvoswitch.network.json) |
| **Cross-Origin WWAW Action Bridge** | [`https://www.taskcend.com/lingvoswitch-agent/bridge/action-bridge.html`](https://www.taskcend.com/lingvoswitch-agent/bridge/action-bridge.html) |
| **Peer-Network Link Bindings** | [`https://www.taskcend.com/links.json`](https://www.taskcend.com/links.json) |
| **LingvoSwitch v6.0.2 macOS Companion Page** | [`https://www.taskcend.com/lingvoswitch.html`](https://www.taskcend.com/lingvoswitch.html) |

---

## Multi-Agent Architecture (Declarative Neuro SAN Data Model)

The entire multi-agent topology is published as declarative, data-only JSON at [`public/agents/lingvoswitch.network.json`](public/agents/lingvoswitch.network.json) and executed 100% inside standard web browsers:

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│  Visitor Browser Tab (Strict CSP · Zero Server-Side Agent Runtime)           │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │  Pluggable LLM Router (Tenet 3 — BYOK in sessionStorage Only)          │  │
│  │  • Google DeepMind Gemini API (gemini-3.8-flash / 3.5-flash-lite / 2.5)│  │
│  │  • Local Ollama (Google DeepMind gemma4:12b / gemma4:e4b / qwen3:8b)   │  │
│  │  • Local LingvoSwitch macOS Bridge (127.0.0.1:47621/.well-known/...)   │  │
│  │  • Zero-Key Deterministic Browser Fallback (instant judge evaluation)  │  │
│  └──────────────────────────────────┬─────────────────────────────────────┘  │
│                                     ▼                                        │
│                   ┌───────────────────────────────────┐                      │
│                   │     lingvoswitch_coordinator      │                      │
│                   │        (Front-Man Agent)          │                      │
│                   └────┬────────────┬────────────┬────┘                      │
│                        │            │            │                           │
│        ┌───────────────┘            │            └───────────────┐           │
│        ▼                            ▼                            ▼           │
│ ┌────────────────────┐    ┌────────────────────┐    ┌──────────────────────┐ │
│ │layout_switch_agent │    │semantic_math_agent │    │editorial_rewrite_agt │ │
│ │• 17 EN↔Lang pairs  │    │• Scaled BigInt 10^6│    │• Slavic-L1 & Surzhyk │ │
│ │• 2-Set Hangul FSM  │    │• Profit/Margin/ROI │    │• 4 Tones · 18 Langs  │ │
│ └─────────┬──────────┘    └─────────┬──────────┘    └──────────┬───────────┘ │
│           │                         │                          │             │
│           ▼                         ▼                          ▼             │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │  Grounded Site Actions (website_*) & Runtime Trust Boundaries          │  │
│  │  • read:  get_workspace_document, switch_keyboard_layout,              │  │
│  │           compute_semantic_math, proofread_and_rewrite                 │  │
│  │  • write: stage_rewrite_draft (non-destructive preview)                │  │
│  │  • irreversible: commit_document_replacement (RUNTIME ASK GATE)        │  │
│  │  • peer composition: fetch-and-run-locally after VISITOR CONSENT CARD  │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## WWAW MVP 0.3 Conformance Checklist

Verified end-to-end with the official Stage 1 conformance checker (`node conformance/check_site.mjs`):

- **Tenet 1 — Portable Multi-Agent Data Representation (`N1–N12`)**:
  - 4-agent resolved Neuro SAN JSON network (`lingvoswitch_coordinator`, `layout_switch_agent`, `semantic_math_agent`, `editorial_rewrite_agent`) + 6 grounded `website_*` toolboxes with JSON Schema inputs.
  - Zero server-only HOCON includes, zero local file paths, zero code inside `.network.json`.
  - Explicit `sly_data` private-context rules (`preferred_tone`, `preferred_dialect` downstream only; cross-origin `sly_data` denied by default; wildcard `"*"` forbidden).
- **Tenet 2 — Browser Execution & Cross-Origin Composition (`S1–S2`, `M1–M5`, `L1`, `P1`, `P3–P5` + `check_partner.mjs`)**:
  - `/.well-known/agent-manifest.json`, `/agent-manifest.json`, `/links.json`, `/bridge/agent-manifest.json`, and `/agents/lingvoswitch.network.json` served over HTTPS with `Access-Control-Allow-Origin: *`.
  - Frameable `nsdeploy-actions-v1` cross-origin read-only Action Bridge (`public/bridge/action-bridge.html` + `bridge-actions.js`) exposing stateless `switch_keyboard_layout`, `compute_semantic_math`, and `proofread_and_rewrite` tools to partner WWAW sites while never exposing writes cross-origin.
  - Runtime-owned confirmation dialog (`Allow` / `Decline` + `Escape`) enforced before `website_commit_document_replacement` (`effect: "irreversible"`).
  - Runtime-owned Visitor Peer Consent Card enforced **before** any packet is sent to an external WWAW peer origin, with cycle detection (`COMPOSITION_CYCLE`) and hop-depth cap (`<= 5`).
- **Tenet 3 — Pluggable Inference & Credential Custody (`F1`, `P2`, `P6`)**:
  - Visitor BYOK keys live exclusively in tab-scoped `sessionStorage` (with 1-click `Clear Key`), never in public files, URLs, traces, or peer requests.
  - Strict Content Security Policy (`script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`) with `0` inline scripts, `0` inline styles, and `0` `on*=` attributes.

---

## Quickstart (Zero Dependencies · Node.js 22+)

```bash
# 1. Run the automated WWAW conformance, security & multi-agent test suite
npm test

# 2. Start the local static + CORS + strict-CSP server on http://127.0.0.1:8080
npm start
```

Open [`http://127.0.0.1:8080/`](http://127.0.0.1:8080/) in any modern browser:

1. **Instant Zero-Key Testing**: Click any of the 4 scenario cards on the left (or **Zero-Key Demo**) to immediately exercise 17-pair wrong-layout recovery, exact base-10 financial math, 4-tone proofreading, and runtime confirmation gates with zero setup.
2. **Live Google DeepMind Gemini API (BYOK)**: Paste a free key from [Google AI Studio](https://aistudio.google.com/apikey) (`AIza…` or `AQ.…`), select `gemini-3.8-flash` or `gemini-3.5-flash-lite`, click **Save Key**, and run live multi-agent tool-calling directly from your browser.
3. **Local Google DeepMind Gemma 4 via Ollama**:
   ```bash
   ollama pull gemma4:12b   # or: ollama pull gemma4:e4b
   OLLAMA_ORIGINS="*" ollama serve
   ```
   Select **Local Ollama (`gemma4:12b` / `gemma4:e4b`)** in the Inference Router bar for 100% local Apache-2.0 open-weights execution.

---

## Repository Structure

```text
.
├── LICENSE                              # Apache License 2.0
├── package.json                         # Zero-dependency scripts (npm start / npm test)
├── server.mjs                           # Static, CORS & strict-CSP local WWAW server
├── public/
│   ├── index.html                       # Browser-native WWAW Agentic Web Studio
│   ├── lingvoswitch-agent.css           # Strict-CSP responsive stylesheet
│   ├── lingvoswitch-agent.js            # Neuro SAN runtime, 17-pair layout, BigInt math & 4-tone engine
│   ├── agent-manifest.json              # Root WWAW site manifest
│   ├── links.json                       # Default peer-network link map
│   ├── .well-known/
│   │   └── agent-manifest.json          # Well-known WWAW site manifest
│   ├── agents/
│   │   └── lingvoswitch.network.json    # Declarative 4-agent Neuro SAN JSON graph
│   └── bridge/
│       ├── action-bridge.html           # Frameable nsdeploy-actions-v1 partner bridge
│       ├── agent-manifest.json          # Bridge action manifest
│       ├── bridge-actions.js            # Read-only stateless tools shared with partner sites
│       └── bridge-runtime.js            # MessageChannel postMessage bridge server
├── browser-extension/                   # Optional Chromium MV3 companion bridge connector
├── tests/
│   └── wwaw-agent-studio.test.mjs       # 100% passing WWAW & multi-agent test suite
├── screenshots/                         # Real Chrome screenshots for Devpost
├── DEVPOST_SUBMISSION.md                # Ready-to-paste Devpost submission fields
└── VIDEO_DEMO_SCRIPT_2MIN.md            # < 2:00 time-coded walkthrough video script
```

## Screenshots

| Studio Overview | Live Multi-Agent Handoff Trace |
| --- | --- |
| ![Studio Overview](screenshots/01-agent-studio-overview.png) | ![Multi-Agent Trace](screenshots/02-multi-agent-execution-trace.png) |

| Pluggable Gemini BYOK & Gemma 4 Router | WWAW Manifest & Peer Discovery Inspector |
| --- | --- |
| ![Gemini & Gemma 4 Router](screenshots/03-gemini-gemma4-router.png) | ![WWAW Manifest & Peer Discovery](screenshots/04-wwaw-manifest-peer-inspector.png) |

---

## License

Licensed under the [Apache License, Version 2.0](LICENSE).
