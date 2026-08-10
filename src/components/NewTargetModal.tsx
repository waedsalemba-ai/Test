import React, { useState } from 'react';
import { TargetType } from '../types';
import { X, Globe, Smartphone, FolderArchive, Box, Monitor, Sparkles, Loader2 } from 'lucide-react';

interface NewTargetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTarget: (targetParams: {
    name: string;
    type: TargetType;
    url?: string;
    storagePath?: string;
  }) => Promise<void> | void;
}

export function NewTargetModal({ isOpen, onClose, onAddTarget }: NewTargetModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<TargetType>('url');
  const [inputValue, setInputValue] = useState('http://localhost:3000');
  const [environment, setEnvironment] = useState('production');
  const [authorization, setAuthorization] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAddTarget({
        name: name.trim(),
        type,
        url: type === 'url' ? inputValue.trim() : undefined,
        storagePath: type !== 'url' ? inputValue.trim() : undefined,
        environment,
        authorization: authorization || undefined,
      } as any);
      
      // Reset form
      setName('');
      setInputValue('http://localhost:3000');
      setType('url');
      onClose();
    } catch (err) {
      console.error('Failed to add target:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#161922] border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">2. Ingest New Target Application</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-300 block mb-1">Target Application Name:</label>
            <input
              type="text"
              placeholder="e.g. Production Payment Gateway"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-[#111318] border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">2.1 Input Format & Type:</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { type: 'url', label: 'Live URL', icon: Globe },
                { type: 'app_binary', label: 'Mobile APK / IPA', icon: Smartphone },
                { type: 'source_archive', label: 'Source ZIP / Archive', icon: FolderArchive },
                { type: 'container', label: 'Docker Container', icon: Box },
                { type: 'desktop_binary', label: 'Desktop EXE / DMG', icon: Monitor },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = type === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      setType(item.type as TargetType);
                      if (item.type === 'url') setInputValue('http://localhost:3000');
                      else if (item.type === 'app_binary') setInputValue('builds/wallet-v2.apk');
                      else if (item.type === 'source_archive') setInputValue('archives/src-core.zip');
                      else setInputValue('ghcr.io/org/app:latest');
                    }}
                    className={`p-2.5 rounded-lg border text-left flex items-center gap-2 transition ${
                      isSelected
                        ? 'bg-blue-950/40 border-blue-500 text-blue-200'
                        : 'bg-[#111318] border-slate-800 text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">
              {type === 'url' ? 'HTTP/HTTPS Live Endpoint:' : 'Storage Path / Container Tag:'}
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              required
              className="w-full bg-[#111318] border border-slate-800 rounded-lg p-2.5 font-mono text-cyan-300 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="px-5 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-lg shadow-blue-900/30 flex items-center gap-1.5 transition"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Ingesting & Detecting Stack...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-blue-200" />
                  <span>Ingest & Run Stack Detection</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
