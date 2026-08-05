import React, { useState, memo } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Sparkles, Send, Bot, RefreshCw, ArrowRight, Copy, Check, Trash2, AlertCircle, Zap, Shield } from 'lucide-react';
import { askGeminiCoach, isGeminiConnected } from '../lib/geminiClient';

function renderFormattedInlineText(text) {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const content = part.slice(2, -2);
      return (
        <span key={i} className="font-extrabold text-purple-200">
          {content}
        </span>
      );
    }
    return part;
  });
}

// Strips stray garbled/off-script characters that low-quality free models
// occasionally emit (e.g. lone Gujarati/Kannada glyphs, mangled tokens like
// "-achọ" or "Ukw"). Keeps ASCII, common punctuation, ₹, and Devanagari
// (used intentionally for Hindi food terms), and drops junky tokens that are
// mostly made up of other/unexpected characters.
function sanitizeGarbledText(str) {
  if (!str) return str;
  return str
    .split(/\s+/)
    .filter((word) => {
      const junkMatches = word.match(/[^\x00-\x7F\u0900-\u097F₹’“”‘’•~–—:;,\.!\?()%]/g);
      if (!junkMatches) return true;
      return junkMatches.length / word.length < 0.4;
    })
    .join(' ');
}

// ---- Markdown table support ----

function parseTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((c) => c.trim());
}

function isTableSeparatorRow(line) {
  // e.g. |------|------|------|  or | --- | --- |
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

function isTableRow(line) {
  const t = line.trim();
  return t.startsWith('|') && t.endsWith('|') && t.length > 1;
}

function MarkdownTable({ rows, keyPrefix }) {
  if (!rows.length) return null;
  const [header, ...bodyRows] = rows;

  return (
    <div key={keyPrefix} className="my-3 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-xs font-sans border-collapse">
        <thead>
          <tr className="bg-purple-500/10">
            {header.map((cell, i) => (
              <th
                key={i}
                className="text-left px-3 py-2 font-bold text-purple-200 uppercase tracking-wide text-[10px] border-b border-purple-500/20 whitespace-nowrap"
              >
                {renderFormattedInlineText(sanitizeGarbledText(cell))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bodyRows
            .filter((row) => row.some((cell) => cell.trim().length > 0))
            .map((row, ri) => (
              <tr key={ri} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-3 py-2 text-zinc-300 align-top">
                    {renderFormattedInlineText(sanitizeGarbledText(cell))}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

function FormattedAdviceContent({ content }) {
  if (!content) return null;

  // Clean out any [MODEL:...] header tag before formatting body
  const cleanedContent = content.replace(/^\[MODEL:.*?\]\n\n?/, '');

  const lines = cleanedContent.split('\n');
  const elements = [];
  let currentList = [];
  let currentTableRows = [];

  const flushList = (keyPrefix) => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${keyPrefix}`} className="space-y-1.5 my-2.5 pl-1">
          {currentList.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-xs text-zinc-200 leading-relaxed font-sans"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#9b51e0] mt-1.5 shrink-0" />
              <div className="flex-1 font-sans">{renderFormattedInlineText(sanitizeGarbledText(item))}</div>
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  const flushTable = (keyPrefix) => {
    if (currentTableRows.length > 0) {
      // Need at least a header row + one data row to render as a real table
      if (currentTableRows.length >= 2) {
        elements.push(
          <MarkdownTable key={`tbl-${keyPrefix}`} rows={currentTableRows} keyPrefix={`tbl-${keyPrefix}`} />
        );
      } else {
        // Not really a table (a single stray pipe row) — render as plain text
        elements.push(
          <p key={`p-tbl-${keyPrefix}`} className="text-xs text-zinc-300 leading-relaxed my-1.5 font-sans">
            {renderFormattedInlineText(sanitizeGarbledText(currentTableRows[0].join(' · ')))}
          </p>
        );
      }
      currentTableRows = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed || /^[-=*]{3,}$/.test(trimmed)) {
      flushList(index);
      flushTable(index);
      return;
    }

    // Table rows: collect consecutive lines, skip the separator row
    if (isTableRow(trimmed)) {
      flushList(index);
      if (!isTableSeparatorRow(trimmed)) {
        currentTableRows.push(parseTableRow(trimmed));
      }
      return;
    } else if (currentTableRows.length > 0) {
      flushTable(index);
    }

    if (trimmed.startsWith('#')) {
      flushList(index);
      const headingText = trimmed.replace(/^#+\s*/, '');
      elements.push(
        <div key={`h-${index}`} className="mt-4 mb-2 pt-2 border-t border-white/10 first:mt-0 first:pt-0 first:border-0">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-200 border-l-4 border-[#9b51e0] pl-3 py-0.5 inline-flex items-center gap-2">
            {renderFormattedInlineText(sanitizeGarbledText(headingText))}
          </h3>
        </div>
      );
    } else if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed)) {
      const itemText = trimmed.replace(/^([*|-]|\d+\.)\s*/, '');
      currentList.push(itemText);
    } else if (
      trimmed.toLowerCase().includes('closing note') ||
      trimmed.toLowerCase().includes("coach's closing note") ||
      trimmed.toLowerCase().includes('takeaway')
    ) {
      flushList(index);
      elements.push(
        <div
          key={`closing-${index}`}
          className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 via-purple-900/40 to-transparent border border-purple-500/40 text-xs text-purple-100 shadow-md"
        >
          <div className="font-bold text-[#9b51e0] mb-1 flex items-center gap-1.5">
            📌 Coach Zeus's Takeaway:
          </div>
          <div className="leading-relaxed font-sans">{renderFormattedInlineText(sanitizeGarbledText(trimmed))}</div>
        </div>
      );
    } else {
      flushList(index);
      elements.push(
        <p key={`p-${index}`} className="text-xs text-zinc-300 leading-relaxed my-1.5 font-sans">
          {renderFormattedInlineText(sanitizeGarbledText(trimmed))}
        </p>
      );
    }
  });

  flushList('end');
  flushTable('end');

  return <div className="space-y-1 font-sans leading-relaxed">{elements}</div>;
}

export const GeminiCoachCard = memo(function GeminiCoachCard({
  dateStr,
  todayWorkoutTitle,
  todayDayKey,
  eatenCal,
  eatenP,
  eatenC,
  eatenF,
  loggedExCount,
  totalExCount,
  onOpenGeminiModal,
  userProfile,
  supplements = [],
  supplementStackText = '',
}) {
  const [promptInput, setPromptInput] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const isConnected = isGeminiConnected();

  const QUICK_PROMPTS = [
    '🎯 What should I do right now for my protocol?',
    '🏋️ Advice for today\'s gym session & recovery',
    '💊 Analyze my supplement stack & suggest optimizations',
    `💰 Optimize my ₹${(userProfile?.monthlyBudget || 6500).toLocaleString()} monthly budget`,
  ];

  const appContext = {
    userName: userProfile?.name || 'User',
    currentWeight: userProfile?.currentWeight || 86,
    targetWeight: userProfile?.targetWeight || 78,
    goal: userProfile?.goal || 'Fat Loss Cut',
    dietPreference: userProfile?.dietPreference || 'Pure Vegetarian',
    monthlyBudget: userProfile?.monthlyBudget || 6500,
    monthlyCost: 0,
    dateStr,
    todayWorkoutTitle,
    todayDayKey,
    eatenCal,
    eatenP,
    eatenC,
    eatenF,
    targetCal: userProfile?.targetCal || 1990,
    targetP: userProfile?.targetP || 140,
    targetC: userProfile?.targetC || 215,
    targetF: userProfile?.targetF || 70,
    loggedExCount,
    totalExCount,
    supplementStack: supplementStackText || supplements.map((s) => s.name).join(', '),
    supplementsList: supplements.map((s) => s.name),
  };

  const handleAsk = async (question) => {
    const q = question || promptInput;
    if (!q.trim()) return;

    if (!isConnected) {
      onOpenGeminiModal();
      return;
    }

    setLoading(true);
    setError('');

    try {
      const aiReply = await askGeminiCoach(q, appContext);
      setResponse(aiReply);
    } catch (err) {
      console.error('Coach Zeus Request Failed:', err);
      setError(err.message || 'AI API call failed. Please verify your OpenRouter or Gemini API Key.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!response) return;
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Detect model title from response tag: [MODEL:...]
  const modelMatch = response.match(/^\[MODEL:(.*?)\]/);
  const activeModelSlug = modelMatch ? modelMatch[1] : 'openai/gpt-4o-mini via OpenRouter';

  return (
    <Card className="col-span-12 border border-purple-500/30 bg-[#0d0d10]/95 backdrop-blur-2xl shadow-[0_0_40px_rgba(155,81,224,0.1)] rounded-3xl overflow-hidden p-5 sm:p-6 space-y-5">
      <CardTitle className="justify-between items-center flex-wrap gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-[#9b51e0] animate-pulse" />
          </div>
          <div>
            <h3 className="font-sans text-base font-bold text-zinc-100 flex items-center gap-2">
              Coach Zeus AI
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300">
                Elite AI Coach
              </span>
            </h3>
            <p className="text-[10px] text-zinc-400 font-sans">Live evidence-based fitness, nutrition & recovery guidance</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="primary" className="bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold px-3 py-1 rounded-full text-[11px] flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#9b51e0]" />
            <span>AI Active</span>
          </Badge>
        </div>
      </CardTitle>

      <CardContent className="p-0 space-y-5">
        {/* Responsive 2x2 Quick Prompts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              disabled={loading}
              onClick={() => {
                setPromptInput(qp);
                handleAsk(qp);
              }}
              className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/40 hover:bg-purple-500/10 text-xs font-sans font-semibold text-zinc-300 hover:text-white transition-all flex items-center justify-between gap-2 text-left group"
            >
              <span className="truncate">{qp}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#9b51e0] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="flex gap-2.5">
          <Input
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Ask Coach Zeus: e.g. What should I eat before my workout today?"
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            className="flex-1 bg-black/50 border-white/10 text-xs h-11 rounded-2xl px-4 placeholder:text-zinc-500 focus:border-purple-400"
          />
          <Button
            disabled={loading || !promptInput.trim()}
            onClick={() => handleAsk()}
            className="h-11 px-5 rounded-2xl bg-gradient-to-r from-[#9b51e0] to-[#7b2cbf] text-white font-bold text-xs shadow-lg shadow-purple-500/30 hover:scale-[1.02] transition-all flex items-center gap-1.5 shrink-0"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Ask Zeus</span>
              </>
            )}
          </Button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 font-sans flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* AI Advice Box */}
        {response ? (
          <div className="p-5 rounded-3xl bg-purple-950/20 border border-purple-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-3 gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <Bot className="w-4 h-4 text-[#9b51e0] shrink-0" />
                <span className="text-xs font-sans font-extrabold text-zinc-100 uppercase tracking-wider whitespace-nowrap">
                  Coach Zeus's Advice
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  <Sparkles className="w-3 h-3 text-purple-400" />
                  AI Coach Online
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleCopy}
                  className="text-xs text-zinc-300 hover:text-purple-300 flex items-center gap-1.5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition-all font-sans font-semibold"
                  title="Copy advice to clipboard"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => setResponse('')}
                  className="text-xs text-zinc-300 hover:text-red-400 flex items-center gap-1.5 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition-all font-sans font-semibold"
                  title="Clear response"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="max-h-[380px] sm:max-h-[440px] overflow-y-auto pr-2 overflow-x-hidden space-y-3 custom-scrollbar">
              <FormattedAdviceContent content={response} />
            </div>
          </div>
        ) : (
          !loading && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center text-xs text-zinc-400 font-sans">
              💡 Tap any prompt above or type a question to ask Coach Zeus AI for instant protocol advice!
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
});