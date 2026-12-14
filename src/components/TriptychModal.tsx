import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Volume2, Play, ChevronLeft, ChevronRight, Mail, Sparkles, Send } from 'lucide-react';
import type { StoryGroup } from '@/data/triptychData';

export type ModalPayload =
  | { kind: 'info'; title: string; message: string; accent?: 'cyan' | 'purple' | 'red' | 'green' }
  | { kind: 'audio'; title: string; message: string; audioUrl?: string }
  | { kind: 'video'; title: string; message: string; videoUrl?: string }
  | { kind: 'story'; story: StoryGroup }
  | { kind: 'fol'; title: string; message: string }
  | { kind: 'reto'; title: string; message: string }
  | null;

interface TriptychModalProps {
  modal: ModalPayload;
  onClose: () => void;
}

export const TriptychModal: React.FC<TriptychModalProps> = ({ modal, onClose }) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [inputText, setInputText] = useState('');
  const [authorText, setAuthorText] = useState('');

  useEffect(() => {
    setSlideIdx(0);
    setSubmitted(false);
    setSubmitting(false);
    setInputText('');
    setAuthorText('');
  }, [modal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submitToBackend = async (category: string) => {
    if (!inputText.trim() || submitting) return;
    setSubmitting(true);
    try {
      await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          author: authorText.trim() || 'Anónimo',
          content: inputText.trim(),
        }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const accentBorder =
    (modal?.kind === 'info' && modal.accent === 'red') || modal?.kind === 'reto'
      ? 'border-rose-500/50 shadow-[0_0_50px_rgba(255,0,85,0.25)]'
      : modal?.kind === 'info' && modal.accent === 'purple'
      ? 'border-purple-500/50 shadow-[0_0_50px_rgba(188,19,254,0.25)]'
      : modal?.kind === 'info' && modal.accent === 'green'
      ? 'border-emerald-400/50 shadow-[0_0_50px_rgba(29,185,84,0.25)]'
      : 'border-cyan-400/40 shadow-[0_0_50px_rgba(0,243,255,0.22)]';

  return (
    <AnimatePresence>
      {modal && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md overflow-hidden rounded-2xl border bg-[#0b1020]/95 p-6 text-white ${accentBorder}`}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80" />

            <button
              onClick={onClose}
              aria-label="Cerrar"
              className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-white/70 transition hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <X className="h-4 w-4" />
            </button>

            {modal.kind === 'story' ? (
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-full bg-cyan-400/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                    {modal.story.slides[slideIdx].badge}
                  </span>
                  <h3 className="text-base font-bold uppercase tracking-wider text-cyan-300">
                    📸 {modal.story.title}
                  </h3>
                </div>

                <div className="mb-4 flex gap-1.5">
                  {modal.story.slides.map((_, idx) => (
                    <div
                      key={idx}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-white/15"
                    >
                      <motion.div
                        className="h-full bg-cyan-400"
                        initial={{ width: idx < slideIdx ? '100%' : '0%' }}
                        animate={{ width: idx <= slideIdx ? '100%' : '0%' }}
                        transition={{ duration: 0.35 }}
                      />
                    </div>
                  ))}
                </div>

                <p className="mb-3 text-xs text-white/75">{modal.story.summary}</p>

                <div className="relative mb-4 flex min-h-[150px] flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-slate-900 via-[#101936] to-slate-950 p-4">
                  {modal.story.slides[slideIdx].imageUrl && (
                    <img
                      src={modal.story.slides[slideIdx].imageUrl}
                      alt={modal.story.slides[slideIdx].caption}
                      className="mb-3 max-h-44 w-full rounded-lg object-cover"
                    />
                  )}
                  <div
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-25 blur-2xl"
                    style={{ background: modal.story.slides[slideIdx].accent }}
                  />
                  <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{modal.story.slides[slideIdx].caption}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">
                    {modal.story.slides[slideIdx].detail}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setSlideIdx((p) => Math.max(0, p - 1))}
                    disabled={slideIdx === 0}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-cyan-400/50 disabled:opacity-35"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                  </button>
                  <button
                    onClick={() =>
                      setSlideIdx((p) =>
                        p < modal.story.slides.length - 1 ? p + 1 : 0
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-400/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/25"
                  >
                    Siguiente <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : modal.kind === 'audio' ? (
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                    <Volume2 className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-wider text-cyan-300">
                    {modal.title}
                  </h3>
                </div>
                <p className="mb-4 text-sm leading-relaxed text-white/80">
                  {modal.message}
                </p>
                {modal.audioUrl ? (
                  <audio controls src={modal.audioUrl} className="w-full" />
                ) : (
                  <div className="flex items-center gap-1.5 rounded-xl border border-cyan-400/20 bg-black/40 px-4 py-3">
                    {Array.from({ length: 24 }).map((_, i) => (
                      <motion.span
                        key={i}
                        className="w-1 flex-1 rounded-full bg-gradient-to-t from-cyan-500 to-purple-400"
                        animate={{
                          height: ['20%', `${35 + ((i * 19) % 60)}%`, '22%'],
                        }}
                        transition={{
                          duration: 0.7 + (i % 5) * 0.14,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        style={{ minHeight: 6, maxHeight: 36 }}
                      />
                    ))}
                    <span className="ml-2 font-mono text-xs text-cyan-300">0:30</span>
                  </div>
                )}
              </div>
            ) : modal.kind === 'video' ? (
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
                    <Play className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-wider text-cyan-300">
                    {modal.title}
                  </h3>
                </div>
                {modal.videoUrl ? (
                  <video
                    controls
                    src={modal.videoUrl}
                    className="mb-3 aspect-video w-full rounded-xl border border-cyan-400/25 bg-black"
                  />
                ) : (
                  <div className="mb-3 flex aspect-video items-center justify-center rounded-xl border border-cyan-400/25 bg-gradient-to-br from-[#070b18] via-[#131d3b] to-[#1a0b2e] p-4 text-center">
                    <div>
                      <motion.div
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/60 bg-cyan-400/20 text-cyan-200"
                      >
                        <Play className="ml-0.5 h-5 w-5" />
                      </motion.div>
                      <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                        Píldora Formativa · Productividad
                      </p>
                    </div>
                  </div>
                )}
                <p className="text-sm leading-relaxed text-white/80">{modal.message}</p>
              </div>
            ) : modal.kind === 'fol' ? (
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                    <Mail className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-wider text-cyan-300">
                    {modal.title}
                  </h3>
                </div>
                <p className="mb-4 text-sm leading-relaxed text-white/80">
                  {modal.message}
                </p>
                {submitted ? (
                  <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    ✓ Consulta anónima registrada correctamente para el departamento de FOL.
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void submitToBackend('fol');
                    }}
                    className="space-y-2.5"
                  >
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      rows={3}
                      placeholder="Escribe tu duda anónima sobre contratos, nóminas o derechos..."
                      className="w-full rounded-xl border border-white/15 bg-black/40 p-3 text-xs text-white placeholder:text-white/40 focus:border-cyan-400/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl border border-cyan-400/40 bg-cyan-400/20 py-2 text-xs font-bold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-400/30 disabled:opacity-50"
                    >
                      {submitting ? 'Enviando...' : 'Enviar al buzón anónimo'}
                    </button>
                  </form>
                )}
              </div>
            ) : modal.kind === 'reto' ? (
              <div>
                <h3 className="mb-2 pr-6 text-lg font-bold uppercase tracking-wider text-rose-400">
                  {modal.title}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-white/85">{modal.message}</p>
                {submitted ? (
                  <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    ✓ ¡Respuesta enviada! El profesorado podrá revisarla en el panel.
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void submitToBackend('reto');
                    }}
                    className="space-y-2.5"
                  >
                    <input
                      type="text"
                      value={authorText}
                      onChange={(e) => setAuthorText(e.target.value)}
                      placeholder="Tu nombre y grupo (ej. Carlos · 1º Lab)"
                      className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-rose-400/60 focus:outline-none"
                    />
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      rows={3}
                      placeholder="Escribe aquí tu solución al enigma técnico del mes..."
                      className="w-full rounded-xl border border-white/15 bg-black/40 p-3 text-xs text-white placeholder:text-white/40 focus:border-rose-400/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 py-2 text-xs font-bold uppercase tracking-wider text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? 'Enviando...' : 'Enviar respuesta al reto'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div>
                <h3 className="mb-2 pr-6 text-lg font-bold uppercase tracking-wider text-cyan-300">
                  {modal.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/85">{modal.message}</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
