'use client';

import React, { useState } from 'react';
import { Sparkles, Check, X, Shield, Sliders } from 'lucide-react';
import { interestTracker } from '@/services/interestTracker';

interface PreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  onSaved?: () => void;
}

const CATEGORY_OPTIONS = [
  { id: 'properties', label: 'Luxury Apartments & Villas', icon: '🏢' },
  { id: 'commercial', label: 'Commercial Real Estate', icon: '🏬' },
  { id: 'cars', label: 'SUVs & Luxury Sedans', icon: '🚗' },
  { id: 'luxury_ev', label: 'Electric Vehicles (EVs)', icon: '⚡' },
  { id: 'bikes', label: 'Superbikes & Tourers', icon: '🏍️' },
  { id: 'plots', label: 'Land & Plotted Developments', icon: '🏞️' }
];

const BUDGET_BANDS = [
  'Under ₹15 Lakh',
  '₹15L - ₹35 Lakh',
  '₹35L - ₹75 Lakh',
  '₹75L - ₹1.5 Cr',
  'Above ₹1.5 Cr'
];

const INTENT_OPTIONS = [
  { id: 'ready_to_buy', label: 'Ready to Buy (Next 30-60 Days)', desc: 'Prioritize highest bulk buy group discounts & dealer allotments' },
  { id: 'exploring', label: 'Active Explorer', desc: 'Curate trending community reviews & new launches' },
  { id: 'investor', label: 'Investor / Group Organizer', desc: 'Focus on high-yield and pre-launch consortiums' }
];

export const InterestPreferencesModal: React.FC<PreferencesModalProps> = ({
  isOpen,
  onClose,
  userId,
  onSaved
}) => {
  const [selectedCats, setSelectedCats] = useState<string[]>(['properties', 'luxury_ev']);
  const [budget, setBudget] = useState<string>('₹35L - ₹75 Lakh');
  const [intent, setIntent] = useState<string>('ready_to_buy');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const toggleCategory = (id: string) => {
    setSelectedCats(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await interestTracker.setPreferences(
        {
          categories: selectedCats,
          budgetRange: budget,
          intent: intent as any
        },
        userId
      );
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      console.error('Failed to save preferences:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden p-6 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Personalize Your Algorithm</h3>
              <p className="text-xs text-slate-400">Feed & bulk-buy deals adapt in real-time to your selected interests</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Categories */}
        <div className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 block">
            What asset classes are you interested in?
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORY_OPTIONS.map(cat => {
              const active = selectedCats.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <span className="flex-1">{cat.label}</span>
                  {active && <Check className="w-4 h-4 text-indigo-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Band */}
        <div className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 block">
            Target Investment / Purchase Range
          </label>
          <div className="flex flex-wrap gap-2">
            {BUDGET_BANDS.map(b => (
              <button
                key={b}
                type="button"
                onClick={() => setBudget(b)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  budget === b
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Purchase Intent */}
        <div className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 block">
            Purchase Timeline & Readiness
          </label>
          <div className="space-y-2">
            {INTENT_OPTIONS.map(opt => (
              <label
                key={opt.id}
                onClick={() => setIntent(opt.id)}
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                  intent === opt.id
                    ? 'bg-slate-800 border-indigo-500'
                    : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="intent"
                  checked={intent === opt.id}
                  onChange={() => setIntent(opt.id)}
                  className="mt-0.5 accent-indigo-500"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-200">{opt.label}</div>
                  <div className="text-[11px] text-slate-400 leading-tight mt-0.5">{opt.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Decoupled private engine</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-2"
            >
              {saving ? 'Optimizing...' : 'Save & Tune Algorithm'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

