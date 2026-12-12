'use client';

import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Phone, 
  Mail, 
  AtSign, 
  MapPin, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Database, 
  Download,
  Sparkles,
  Truck
} from 'lucide-react';
import { SiteSettings } from '@/shared/types';

export function SettingsView() {
  const [phone, setPhone] = useState('+91 89395 30757');
  const [email, setEmail] = useState('beulaaudio@gmail.com');
  const [instagram, setInstagram] = useState('@beula_audio_dj_instruments');
  const [instagramUrl, setInstagramUrl] = useState('https://www.instagram.com/beula_audio_dj_instruments/');
  const [statYears, setStatYears] = useState('9+');
  const [statEvents, setStatEvents] = useState('1,500+');
  const [statReliability, setStatReliability] = useState('100%');
  const [transportDisclaimer, setTransportDisclaimer] = useState(
    'Transportation / delivery charges are not included in the package price. Transportation charges may vary depending on event location.'
  );

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        const data = await res.json();
        if (data.success && data.settings) {
          const s = data.settings;
          setPhone(s.contactPhone || '+91 89395 30757');
          setEmail(s.contactEmail || 'beulaaudio@gmail.com');
          setInstagram(s.instagramHandle || '@beula_audio_dj_instruments');
          setInstagramUrl(s.instagramUrl || 'https://www.instagram.com/beula_audio_dj_instruments/');
          setStatYears(s.statYears || '9+');
          setStatEvents(s.statEvents || '1,500+');
          setStatReliability(s.statReliability || '100%');
          if (s.transportDisclaimer) {
            setTransportDisclaimer(s.transportDisclaimer);
          }
        }
      } catch {}
    };
    loadSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactPhone: phone.trim(),
          contactEmail: email.trim(),
          instagramHandle: instagram.trim(),
          instagramUrl: instagramUrl.trim(),
          statYears: statYears.trim(),
          statEvents: statEvents.trim(),
          statReliability: statReliability.trim(),
          transportDisclaimer: transportDisclaimer.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: 'success', message: 'Settings saved! Live database and user site updated.' });
      } else {
        setFeedback({ type: 'error', message: data.message || 'Failed to save settings.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save settings.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 5000);
    }
  };

  const handleDownloadFullBackup = async () => {
    setExporting(true);
    try {
      const backupObject = {
        settings: { phone, email, instagram, instagramUrl, statYears, statEvents, statReliability, transportDisclaimer },
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(backupObject, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `beulaaudio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setFeedback({ type: 'success', message: 'Backup downloaded!' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Backup failed.' });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Settings
            </h1>
          </div>
        </div>

        <button
          onClick={handleDownloadFullBackup}
          disabled={exporting}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700/60 transition-all shadow-md disabled:opacity-50 cursor-pointer"
        >
          <Download className="w-4 h-4 text-amber-400" />
          {exporting ? 'Creating Backup...' : 'Full System Backup (JSON)'}
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl text-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <span className="font-semibold">{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Contact Channels */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
            <Phone className="w-5 h-5 text-amber-400" />
            Contact & Social Channels
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Phone Number / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  placeholder="+91 89395 30757"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Official Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  placeholder="beulaaudio@gmail.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Instagram Handle
              </label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                  placeholder="@beula_audio_dj_instruments"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Instagram Profile Link
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
                placeholder="https://instagram.com/..."
                required
              />
            </div>
          </div>
        </div>

        {/* Brand Showcase Metrics */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Website Brand Statistics
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Experience Years
              </label>
              <input
                type="text"
                value={statYears}
                onChange={(e) => setStatYears(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-amber-500"
                placeholder="9+"
              />
              <span className="text-xs text-zinc-500 mt-1 block">Displayed on website hero strip</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Events Powered Count
              </label>
              <input
                type="text"
                value={statEvents}
                onChange={(e) => setStatEvents(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-amber-500"
                placeholder="1,500+"
              />
              <span className="text-xs text-zinc-500 mt-1 block">Total events landmark badge</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5 font-mono">
                Reliability Metric
              </label>
              <input
                type="text"
                value={statReliability}
                onChange={(e) => setStatReliability(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-amber-500"
                placeholder="100%"
              />
              <span className="text-xs text-zinc-500 mt-1 block">Service quality badge</span>
            </div>
          </div>
        </div>

        {/* Transportation Disclaimer */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
            <Truck className="w-5 h-5 text-amber-400" />
            Transportation Disclaimer Text
          </h3>

          <div>
            <textarea
              rows={3}
              value={transportDisclaimer}
              onChange={(e) => setTransportDisclaimer(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-white font-mono focus:outline-none focus:border-amber-500 leading-relaxed"
              placeholder="Transportation / delivery charges are not included..."
            />
            <span className="text-xs text-zinc-500 mt-1 block">
              Shown to customers during booking review to inform them that delivery fee is added by admin based on distance.
            </span>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer uppercase font-mono"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving to Database...' : 'Save Settings to Firestore'}
          </button>
        </div>
      </form>
    </div>
  );
}
