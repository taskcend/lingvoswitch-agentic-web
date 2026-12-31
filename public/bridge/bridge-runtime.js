// WWAW nsdeploy-actions-v1 Cross-Origin Read-Only Action Bridge Runtime
// Licensed under the Apache License, Version 2.0

const PROTOCOL = 'nsdeploy-actions-v1';

function validateInputObject(schema, args) {
  const obj = args && typeof args === 'object' && !Array.isArray(args) ? args : {};
  const required = Array.isArray(schema?.required) ? schema.required : [];
  for (const field of required) {
    if (obj[field] === undefined || obj[field] === null) {
      throw new Error(`Missing required argument "${field}".`);
    }
  }
  return obj;
}

async function serveActionBridge() {
  const base = new URL('./', window.location.href).href.replace(/\/$/, '');
  const resp = await fetch(`${base}/agent-manifest.json`, { credentials: 'omit' });
  if (!resp.ok) {
    throw new Error(`Cannot load bridge agent-manifest.json (${resp.status}).`);
  }
  const manifest = await resp.json();
  if (manifest?.actions?.version !== 1) {
    throw new Error('Unsupported action bridge version.');
  }

  const entries = [];
  const registryFacade = {
    register(def) {
      if (!def || typeof def.name !== 'string' || typeof def.execute !== 'function') return;
      entries.push({
        name: def.name,
        description: def.description || '',
        effect: def.effect || 'read',
        availability: def.availability || 'bridge',
        callerOrigins: Array.isArray(def.callerOrigins) ? def.callerOrigins : [],
        inputSchema: def.inputSchema || { type: 'object', properties: {} },
        outputSchema: def.outputSchema || undefined,
        slyData: def.slyData || { reads: [], writes: [] },
        execute: def.execute
      });
    }
  };

  if (manifest.actions.module) {
    const modUrl = new URL(manifest.actions.module, `${base}/`).href;
    const mod = await import(modUrl);
    if (typeof mod.registerActions !== 'function') {
      throw new Error('Bridge action module must export registerActions.');
    }
    await mod.registerActions(registryFacade);
  }

  const peer = window.opener || (window.parent !== window ? window.parent : null);
  if (!peer) {
    document.body.textContent = 'LingvoSwitch WWAW Action Bridge ready (open via partner runtime frame).';
    return;
  }

  let connected = false;
  const announceReady = () => {
    if (!connected) {
      peer.postMessage({ protocol: PROTOCOL, type: 'ready' }, '*');
    }
  };
  const timer = setInterval(announceReady, 250);
  announceReady();
  window.addEventListener('pagehide', () => clearInterval(timer), { once: true });

  window.addEventListener('message', (event) => {
    if (
      connected ||
      event.source !== peer ||
      event.origin === 'null' ||
      event.data?.protocol !== PROTOCOL ||
      event.data?.type !== 'connect' ||
      event.ports.length !== 1
    ) {
      return;
    }

    connected = true;
    clearInterval(timer);
    const callerOrigin = event.origin;
    const allowed = entries.filter(
      (e) =>
        e.effect === 'read' &&
        e.availability !== 'local-only' &&
        (e.callerOrigins.includes(callerOrigin) || e.callerOrigins.includes('*'))
    );

    const port = event.ports[0];
    const seenRequestIds = new Set();
    let busy = false;

    port.onmessage = async ({ data }) => {
      const id = data?.id;
      if (!Number.isSafeInteger(id)) return;
      try {
        if (data.type === 'catalog') {
          const catalog = allowed.map(({ name, description, inputSchema, outputSchema, effect, availability, slyData }) => ({
            name,
            description,
            inputSchema,
            outputSchema,
            effect,
            availability,
            slyData
          }));
          port.postMessage({ id, ok: true, value: catalog });
          return;
        }

        if (data.type !== 'execute' || busy) {
          throw new Error('Invalid or concurrent bridge action request.');
        }

        const entry = allowed.find((e) => e.name === data.name);
        if (!entry) {
          throw new Error(`Action "${data.name}" is not exposed to caller ${callerOrigin}.`);
        }
        if (typeof data.requestId !== 'string' || !data.requestId || data.requestId.length > 200 || seenRequestIds.has(data.requestId)) {
          throw new Error('Invalid or repeated requestId.');
        }

        const validatedArgs = validateInputObject(entry.inputSchema, data.args);
        busy = true;
        try {
          seenRequestIds.add(data.requestId);
          const value = await entry.execute(validatedArgs, {
            requestId: data.requestId,
            callerOrigin,
            slyData: {}
          });
          port.postMessage({ id, ok: true, value: JSON.parse(JSON.stringify(value)) });
        } finally {
          busy = false;
        }
      } catch (err) {
        port.postMessage({ id, ok: false, error: String(err?.message || err) });
      }
    };

    port.start();
  });
}

serveActionBridge().catch((err) => {
  document.body.textContent = `Action bridge error: ${err?.message || String(err)}`;
});
