// Cross-origin stateless read-only WWAW actions shared via nsdeploy-actions-v1 bridge.
// Licensed under the Apache License, Version 2.0.
// Never shares writes or irreversible actions cross-origin.

import {
  LayoutSwitchEngine,
  SemanticMathEngine,
  EditorialRewriteEngine
} from '../lingvoswitch-agent.js';

export function registerActions(actions) {
  actions.register({
    name: 'switch_keyboard_layout',
    description: 'Recovers wrong-layout tokens across 17 English <-> Language pairs including Korean 2-Set Hangul Jamo composition, Hindi Devanagari, Hebrew, Arabic, Ukrainian, Russian, German QWERTZ, and French AZERTY.',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text containing wrong-layout tokens to recover.' },
        pair: { type: 'string', description: 'Optional language code (auto, uk, ru, hi, he, ko, ar, el, be, bg, kk, sr, de, fr, es, pt, pl, tr).' }
      },
      required: ['text']
    },
    async execute(args) {
      return {
        status: 'succeeded',
        ok: true,
        ...LayoutSwitchEngine.switchText(String(args?.text || ''), String(args?.pair || 'auto'))
      };
    }
  });

  actions.register({
    name: 'compute_semantic_math',
    description: 'Evaluates exact base-10 decimal net profit, gross margin %, ROI %, discounts, splits, unit-rate totals, and symbolic expressions without IEEE-754 floating-point drift.',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema: {
      type: 'object',
      properties: {
        expression_text: { type: 'string', description: 'Financial prose or arithmetic expression to evaluate with exact base-10 decimals.' }
      },
      required: ['expression_text']
    },
    async execute(args) {
      return {
        status: 'succeeded',
        ...SemanticMathEngine.analyze(String(args?.expression_text || ''))
      };
    }
  });

  actions.register({
    name: 'proofread_and_rewrite',
    description: 'Proofreads multilingual prose, fixes Slavic-L1 calques, Russian slips, and Ukrainian Surzhyk, and returns Natural, Professional, Concise, and Friendly variants across 18 languages.',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Draft sentence or paragraph to proofread and rewrite in 4 tones.' },
        target_language: { type: 'string', description: 'Optional target language code across 18 supported languages.' }
      },
      required: ['text']
    },
    async execute(args) {
      return {
        status: 'succeeded',
        ok: true,
        ...EditorialRewriteEngine.proofreadAndRewrite(String(args?.text || ''), {
          targetLanguage: String(args?.target_language || '')
        })
      };
    }
  });
}
