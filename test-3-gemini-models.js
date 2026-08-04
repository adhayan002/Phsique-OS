// test-gemini-2-models.js
// Sends one basic question to every Gemini 2.x model and prints what each returns
// (or the error if it fails). Helps you see which Gemini 2 models actually work
// with your key right now.
//
// Usage:
//   node test-gemini-2-models.js
//   (reads VITE_GEMINI_API_KEY from .env / .env.local automatically)
//
// Or override manually:
//   node test-gemini-2-models.js YOUR_GEMINI_API_KEY

import fs from 'fs';
import path from 'path';

// Minimal .env reader — no dependency needed for a one-off script.
function readEnvFile(filename) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) return {};

    const content = fs.readFileSync(filePath, 'utf-8');
    const env = {};
    for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIndex = trimmed.indexOf('=');
        if (eqIndex === -1) continue;
        const key = trimmed.slice(0, eqIndex).trim();
        let value = trimmed.slice(eqIndex + 1).trim();
        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        env[key] = value;
    }
    return env;
}

const envFromFile = { ...readEnvFile('.env'), ...readEnvFile('.env.local') };

const apiKey =
    process.argv[2] ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    envFromFile.VITE_GEMINI_API_KEY ||
    envFromFile.GEMINI_API_KEY;

if (!apiKey) {
    console.error('Could not find VITE_GEMINI_API_KEY.');
    console.error('Run this from your project root (same folder as .env),');
    console.error('or pass it manually: node test-gemini-2-models.js YOUR_GEMINI_API_KEY');
    process.exit(1);
}

// All Gemini 2.x text-generation models (skip computer-use preview, non-text variants)
const GEMINI_2_MODELS = [
    'gemini-2.0-flash',
    'gemini-2.0-flash-001',
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash-lite-001',
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.5-pro',
];

const QUESTION = 'What is the capital of France? Answer in one short sentence.';

async function testModel(model) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const body = {
        contents: [{ role: 'user', parts: [{ text: QUESTION }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 200 },
    };

    const start = Date.now();
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        const elapsed = Date.now() - start;
        const data = await res.json();

        if (!res.ok) {
            return { model, ok: false, elapsed, error: data.error?.message || JSON.stringify(data) };
        }

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            return { model, ok: false, elapsed, error: 'No text in response (possibly blocked or empty candidate)' };
        }

        return { model, ok: true, elapsed, text: text.trim() };
    } catch (err) {
        const elapsed = Date.now() - start;
        return { model, ok: false, elapsed, error: err.message };
    }
}

async function main() {
    console.log(`Testing ${GEMINI_2_MODELS.length} Gemini 2.x models with: "${QUESTION}"\n`);

    const results = [];
    for (const model of GEMINI_2_MODELS) {
        process.stdout.write(`  ${model} ... `);
        const result = await testModel(model);
        results.push(result);
        console.log(result.ok ? `OK (${result.elapsed}ms)` : `FAILED (${result.elapsed}ms)`);
    }

    console.log('\n=== Results ===\n');
    for (const r of results) {
        console.log(`${r.model}`);
        if (r.ok) {
            console.log(`  ✅ ${r.elapsed}ms — "${r.text}"`);
        } else {
            console.log(`  ❌ ${r.elapsed}ms — ${r.error}`);
        }
        console.log('');
    }

    const working = results.filter(r => r.ok).map(r => r.model);
    console.log('---');
    console.log(`Working models (${working.length}/${results.length}):`);
    working.forEach(m => console.log(`  - ${m}`));
}

main();