import React, { useState } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Sparkles, Check, Key, ExternalLink, X } from 'lucide-react';
import { getGeminiApiKey, setGeminiApiKey, isGeminiConnected } from '../lib/geminiClient';

export function GeminiModal({ open, onClose }) {
  const [apiKey, setApiKey] = useState(getGeminiApiKey());
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setGeminiApiKey(apiKey);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  const isConnected = isGeminiConnected();

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Card className="border-purple-500/40 bg-[#121215] shadow-2xl">
          <CardTitle className="justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#9b51e0]" />
              Google Gemini AI Integration
            </div>
            <button onClick={onClose} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </CardTitle>

          <CardContent className="p-0 space-y-4">
            <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 leading-relaxed">
              Power your Physique OS dashboard with <strong>Google Gemini AI</strong> for live personalized AI coaching advice, diet timing analysis, and workout progression feedback!
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-sans text-zinc-400 uppercase font-semibold flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-[#9b51e0]" /> Gemini API Key
                  </label>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[#9b51e0] hover:underline flex items-center gap-1 font-sans"
                  >
                    Get Free Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <Input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  type="password"
                  placeholder="AIzaSy..."
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <Badge variant={isConnected ? 'primary' : 'default'}>
                    {isConnected ? '⚡ Gemini AI Active' : '🔌 Key Required'}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="default">
                    {saved ? (
                      <>
                        <Check className="w-4 h-4 mr-1 text-white" /> Key Saved!
                      </>
                    ) : (
                      'Save Gemini Key'
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
