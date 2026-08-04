import React, { useState } from 'react';
import { Card, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Database, Check, Cloud, Key, Globe, X } from 'lucide-react';
import { getSupabaseConfig, setSupabaseConfig, isSupabaseConnected } from '../lib/supabaseClient';

export function SupabaseModal({ open, onClose }) {
  const currentConfig = getSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [key, setKey] = useState(currentConfig.key);
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setSupabaseConfig(url, key);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1200);
  };

  const isConnected = isSupabaseConnected();

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Card className="border-purple-500/40 bg-[#121215] shadow-2xl">
          <CardTitle className="justify-between items-center">
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-[#9b51e0]" />
              Supabase Cloud Database Connection
            </div>
            <button onClick={onClose} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </CardTitle>

          <CardContent className="p-0 space-y-4">
            <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 leading-relaxed">
              Connect your <strong>Supabase Cloud PostgreSQL Database</strong> to sync workouts, 3-meal tracking, and grocery budgets multi-device across phone & laptop!
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-[11px] font-sans text-zinc-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
                  <Globe className="w-3.5 h-3.5 text-[#9b51e0]" /> Supabase Project URL
                </label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://xyzxyz.supabase.co"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-sans text-zinc-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
                  <Key className="w-3.5 h-3.5 text-[#9b51e0]" /> Supabase Anon Key (API Key)
                </label>
                <Input
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  type="password"
                  placeholder="eyJhYmdj..."
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <Badge variant={isConnected ? 'primary' : 'default'}>
                    {isConnected ? '⚡ Cloud Connected' : '🔌 Offline Mode'}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="default">
                    {saved ? (
                      <>
                        <Check className="w-4 h-4 mr-1 text-white" /> Connected!
                      </>
                    ) : (
                      'Save & Connect'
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
