# Devpost Submission — The Open Agentic Web Challenge

*Submission deadline: January 11, 2027, 16:00 UTC · Ready-to-paste Devpost form fields.*

---

## Project Title
**LingvoSwitch Agentic Web Studio — Multilingual WWAW Multi-Agent Network**

## Elevator Pitch (<= 200 characters)
Browser-native WWAW multi-agent studio for 17-pair wrong-layout recovery, exact decimal financial math, and 18-language 4-tone proofreading powered by Google DeepMind Gemini API (BYOK) and Gemma 4.

---

## Try It Out Links
- **Live Agentic Website**: `https://www.taskcend.com/lingvoswitch-agent.html`
- **Canonical WWAW Network URL (§3.2)**: `https://www.taskcend.com/lingvoswitch-agent/lingvoswitch_studio`
- **Public WWAW Manifest**: `https://www.taskcend.com/.well-known/agent-manifest.json`
- **Published Neuro SAN Network JSON**: `https://www.taskcend.com/agents/lingvoswitch.network.json`
- **macOS Desktop Companion (v6.0.2)**: `https://www.taskcend.com/lingvoswitch.html`

## Built With
`google-gemini` · `gemma-4` · `wwaw` · `neuro-san` · `javascript` · `html5` · `css3` · `ollama` · `swift` · `macos`

---

## Inspiration
Multilingual teams constantly hit three friction points while writing across browsers, chat apps, and docs:
1. Typing an entire phrase on the wrong physical keyboard layout (`ghbdtn`, `nmsfte`, `dkssud`, `akuo`, `;erci`) across Cyrillic, Devanagari, Hangul, Hebrew, or AZERTY/QWERTZ keyboards.
2. Trusting an LLM to do mental floating-point math on revenue, ad spend, margins, and ROI — where a single hallucinated digit corrupts a client update.
3. Sending sensitive drafts and API credentials through opaque, closed SaaS servers just to proofread or shift tone.

**The Open Agentic Web (WWAW)** changes that equation: what if a multilingual writing and financial-verification team of specialized AI agents lived as a **public, inspectable JSON graph**, executed **100% inside the visitor's own browser**, let the visitor choose between **Google DeepMind Gemini API (BYOK)** or local **Apache-2.0 Gemma 4**, and could seamlessly compose with both external WWAW websites and a local macOS desktop node?

## What It Does
**LingvoSwitch Agentic Web Studio** (`https://www.taskcend.com/lingvoswitch-agent.html`) is a publicly accessible, zero-login WWAW MVP 0.3 agentic website publishing a 4-agent Neuro SAN network (`lingvoswitch_studio`):

1. **`lingvoswitch_coordinator` (Front-Man)**: Understands multilingual user requests, inspects the live Grounded Studio Document via registered `website_*` site actions, enforces `sly_data` private-context rules, and delegates tasks across three specialist agents.
2. **`layout_switch_agent` (17-Pair Keyboard Recovery + Korean 2-Set Hangul Automaton)**: Deterministically recovers mistyped tokens across 17 `English ↔ Language` pairs (Ukrainian, Russian, Hindi Devanagari, Hebrew, Korean `두벌식` Jamo composition/decomposition state machine, Arabic, Greek, Belarusian, Bulgarian, Kazakh, Serbian, German QWERTZ, French AZERTY, Spanish, Portuguese, Polish, Turkish) without corrupting valid English words, numbers, or URLs.
3. **`semantic_math_agent` (Exact Base-10 Scaled `BigInt` Arithmetic)**: Extracts grounded revenue, cost, fee, and discount operands from natural-language prose and computes exact base-10 net profit, gross margin %, and ROI % with zero IEEE-754 floating-point drift or LLM arithmetic hallucination.
4. **`editorial_rewrite_agent` (Multilingual Proofreading & 4-Tone Rewrites)**: Fixes Slavic-L1 English calques, Ukrainian Surzhyk, and grammar slips, generating Natural, Professional, Concise, and Friendly variants across 18 languages.

## How We Built It
- **100% Declarative WWAW MVP 0.3 Artifacts & Cross-Site Action Bridge**: Published `/agent-manifest.json`, `/.well-known/agent-manifest.json`, `/links.json`, `/agents/lingvoswitch.network.json`, and a frameable `nsdeploy-actions-v1` read-only Action Bridge (`/bridge/action-bridge.html`) over HTTPS with `Access-Control-Allow-Origin: *` CORS headers so any external WWAW browser runtime can both compose our agents and invoke our stateless read tools (`switch_keyboard_layout`, `compute_semantic_math`, `proofread_and_rewrite`) without a central registry.
- **Pluggable Inference (Google DeepMind Gemini API + Gemma 4 + Zero-Key Mode)**:
  - **BYOK Cloud**: Direct browser calls to Google DeepMind Gemini API (`models/gemini-3.8-flash`, `models/gemini-3.5-flash-lite`, `models/gemini-2.5-flash`) with credentials held strictly in tab-scoped `sessionStorage` and never sent to our host or peer sites.
  - **Local Open Weights**: First-class presets for **Google DeepMind Gemma 4** (`gemma4:12b` and `gemma4:e4b`, Apache 2.0) and `qwen3:8b` via local Ollama (`127.0.0.1:11434`), plus auto-discovery of the companion **LingvoSwitch v6.0.2 macOS Desktop Bridge** (`http://127.0.0.1:47621/.well-known/agent-manifest.json`).
  - **Instant Zero-Key Mode**: Judges and visitors can test every multi-agent handoff, diff stage, and confirmation gate immediately before pasting an API key.
- **Runtime-Owned Trust Boundaries & Strict CSP**:
  - Irreversible writes (`commit_document_replacement`) and cross-origin WWAW peer fetches (`PeerRegistry`) pause inside the browser runtime behind explicit `Allow` / `Decline` visitor confirmation cards (`Escape` cancels cleanly; zero packets leave on decline).
  - Enforced strict Content Security Policy (`script-src 'self'; style-src 'self'; object-src 'none'`) with zero inline scripts, zero inline styles, and zero third-party trackers.

## Challenges We Ran Into
- **Preventing Unsolicited Loopback Probes on Public Pages**: Browser security and WWAW Stage 1 conformance rules prohibit unsolicited background requests to private/loopback networks on initial page load. We separated startup manifest loading (strictly same-origin HTTPS) from explicit user-triggered Mac Bridge / Ollama discovery (`Discover Local Mac Bridge & Ollama`).
- **Clause-Local Financial Role Disambiguation**: In multi-clause prose like `"revenue $4,850.00, ad spend $1,620.40, platform fee $229.60"`, naive character-window scanning lets `"revenue"` bleed across commas into `"ad spend"`. Splitting context windows at clause boundaries made `SemanticMathAgent` 100% deterministic.
- **Gemma 4 `think` Parameter & Multilingual JSON Resilience**: Across desktop Swift and browser runtimes, local models occasionally wrap JSON in `<thought>` blocks or emit unescaped inner Cyrillic quotes; we added capability negotiation for `think: false` and UTF-8-safe JSON string repair.

## Accomplishments That We're Proud Of
- Passing **100% of official WWAW Stage 1 conformance checks** (`S1–S2`, `M1–M5`, `L1`, `N1–N12`, `F1`, `R1`, `P1–P6`) in headless Chrome via `node conformance/check_site.mjs` AND **100% of cross-site partner checks** via `node skills/agentify-website/scripts/check_partner.mjs`, alongside **7/7 Node.js unit/integration suites** and **582/582 native macOS self-tests** in LingvoSwitch `v6.0.2`.
- Bridging **web-native WWAW portability** and **local macOS desktop agency**: the exact same WWAW `/.well-known/agent-manifest.json` standard discovers both our public HTTPS studio on `taskcend.com` and the local `LingoSwitch.app` loopback node on `127.0.0.1:47621`.

## What We Learned
Declarative agent networks (`Neuro SAN` JSON) combined with browser-enforced CORS, CSP, and runtime-owned consent cards prove that multi-agent interoperability does not need centralized platform lock-in or server-side key custody. Treating peer agent instructions strictly as untrusted data while keeping the caller's router and `sly_data` isolated makes cross-site agent composition genuinely safe for everyday users.

## What's Next for LingvoSwitch Agentic Web Studio
- WebGPU / WebAssembly in-tab Gemma 4 E4B inference fallback alongside Google Gemini API BYOK and local Ollama.
- Publishing LingvoSwitch's composable multilingual verification network to the public WWAW `docs/agentic_websites.md` directory and NANDA Index for ecosystem-wide peer discovery.
