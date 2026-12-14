import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Play, Send } from 'lucide-react';
import GradientText from '@/components/GradientText';
import ShinyText from '@/components/ShinyText';
import SpotlightCard from '@/components/SpotlightCard';
import Magnet from '@/components/Magnet';
import { INITIAL_OPINIONS, type OpinionItem, type TriptychContent } from '@/data/triptychData';
import type { ModalPayload } from '@/components/TriptychModal';

interface PanelCenterProps {
  content: TriptychContent;
  onOpenModal: (modal: ModalPayload) => void;
}

const OPINIONS_STORAGE_KEY = 're_evolucion_opinions_v1';

export const PanelCenter: React.FC<PanelCenterProps> = ({ content, onOpenModal }) => {
  const [bookOpen, setBookOpen] = useState(false);
  const [movieOpen, setMovieOpen] = useState(false);

  const [opinions, setOpinions] = useState<OpinionItem[]>(() => {
    try {
      const saved = localStorage.getItem(OPINIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as OpinionItem[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_OPINIONS;
  });

  const [opinionType, setOpinionType] = useState<'book' | 'movie'>('book');
  const [opinionAuthor, setOpinionAuthor] = useState('');
  const [opinionText, setOpinionText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(OPINIONS_STORAGE_KEY, JSON.stringify(opinions));
    } catch {
      // ignore storage errors
    }
  }, [opinions]);

  useEffect(() => {
    fetch('/api/submissions?category=opinion&public=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.submissions?.length > 0) {
          const mapped: OpinionItem[] = data.submissions.map(
            (s: { id: string; target?: string; author?: string; content: string }) => ({
              id: s.id,
              type: s.target === 'movie' ? 'movie' : 'book',
              author: s.author || 'Anónimo',
              text: s.content,
            })
          );
          setOpinions(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handlePublishOpinion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = opinionText.trim();
    if (!trimmed) return;
    const author = opinionAuthor.trim() || 'Anónimo';
    const newItem: OpinionItem = {
      id: `${Date.now()}`,
      type: opinionType,
      author,
      text: trimmed,
    };
    setOpinions((prev) => [newItem, ...prev]);
    setOpinionText('');
    setOpinionAuthor('');
    void fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'opinion',
        target: opinionType,
        author,
        content: trimmed,
      }),
    }).catch(() => {});
  };

  return (
    <div className="space-y-5">
      {/* Center Panel Header */}
      <header className="border-b border-cyan-400/20 pb-4 text-center">
        <h1 className="font-display text-2xl font-extrabold uppercase tracking-[0.18em] sm:text-3xl">
          <GradientText
            colors={['#00f3ff', '#bc13fe', '#00f3ff']}
            variant="flow"
            animationSpeed={5}
            glow={0.35}
          >
            {content.headerTitle}
          </GradientText>
        </h1>
        <p className="mt-1 text-xs font-medium tracking-wider">
          <ShinyText
            text={content.headerSubtitle}
            color="#94a3b8"
            shineColor="#00f3ff"
            speed={3.2}
          />
        </p>
      </header>

      {/* 3. BOTIQUÍN DEL EMPRENDEDOR */}
      <SpotlightCard
        id="botiquin"
        spotlightColor="#00f3ff"
        intensity={0.28}
        borderGlow={0.75}
        flare={true}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 backdrop-blur-md"
      >
        <h2 className="font-display mb-3 text-sm font-bold uppercase tracking-[0.14em] text-cyan-300">
          💊 Botiquín del Emprendedor
        </h2>

        {/* Dosis de éxito */}
        <div className="mb-4">
          <h3 className="mb-2 font-display text-xs font-bold uppercase tracking-wider text-white/90">
            Dosis de éxito
          </h3>
          <button
            onClick={() =>
              onOpenModal({
                kind: 'video',
                title: 'Dosis de éxito · Píldora Vídeo',
                message:
                  'Trucos prácticos de productividad, gestión del tiempo y foco para afrontar las prácticas y exámenes del CIFP Los Gladiolos.',
                videoUrl: content.botiquin.videoUrl,
              })
            }
            className="group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-cyan-400/35 bg-gradient-to-r from-[#0d1936] via-[#132248] to-[#0d1936] px-4 py-3 text-xs font-semibold text-cyan-200 transition hover:border-cyan-300 hover:shadow-[0_0_20px_rgba(0,243,255,0.25)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-300 transition group-hover:scale-110">
              <Play className="ml-0.5 h-3.5 w-3.5" />
            </span>
            <span>{content.botiquin.videoLabel}</span>
          </button>
        </div>

        {/* Inyección de Talento */}
        <div className="mb-4 space-y-2.5">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white/90">
            Inyección de Talento
          </h3>
          <div className="rounded-xl border border-cyan-400/25 bg-black/35 p-3 text-xs leading-relaxed text-white/80">
            <p>
              <strong className="text-cyan-300">Soft Skill:</strong> {content.botiquin.softSkill}
            </p>
            <p>
              <strong className="text-cyan-300">Prospecto:</strong> {content.botiquin.prospecto}
            </p>
            <p>
              <strong className="text-cyan-300">Indicaciones:</strong> {content.botiquin.indicaciones}
            </p>
          </div>

          <Magnet magnetStrength={1.5} padding={25}>
            <button
              id="ampolla-interaction"
              onClick={() =>
                onOpenModal({
                  kind: 'audio',
                  title: 'Audio Prospecto',
                  message:
                    'Reproduciendo audio (30s): Simulación realizada por el alumnado sobre soft skills y gestión de crisis en el entorno sanitario.',
                  audioUrl: content.botiquin.audioUrl,
                })
              }
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-purple-400/40 bg-purple-500/10 px-3.5 py-2.5 text-left transition hover:border-purple-300 hover:bg-purple-500/20"
            >
              <motion.span
                animate={{ rotate: [-6, 6, -6] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="text-xl"
              >
                🧪
              </motion.span>
              <span className="text-xs font-medium text-purple-100">
                {content.botiquin.audioLabel}
              </span>
            </button>
          </Magnet>
        </div>

        {/* Test de alergia: Soft Skills */}
        <div className="rounded-xl border border-white/10 bg-black/30 p-3">
          <h3 className="mb-1.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
            Test de alergia: Soft Skills
          </h3>
          <p className="mb-2.5 text-xs text-white/80">
            {content.botiquin.testQuestion}
          </p>
          <div className="space-y-1.5">
            {[
              {
                label: 'A) Le gritas',
                msg: 'Necesitas otra dosis de empatía.',
                accent: 'red' as const,
              },
              {
                label: 'B) Lloras en el baño',
                msg: 'Necesitas otra dosis: el autocontrol es clave.',
                accent: 'purple' as const,
              },
              {
                label: 'C) Respiras y dialogas',
                msg: '¡Resultado óptimo! Saturación de resiliencia al 100%, constantes vitales laborales estables.',
                accent: 'cyan' as const,
              },
            ].map((opt) => (
              <button
                key={opt.label}
                onClick={() =>
                  onOpenModal({
                    kind: 'info',
                    title: 'Test de Alergia',
                    message: opt.msg,
                    accent: opt.accent,
                  })
                }
                className="w-full cursor-pointer rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-left text-xs font-medium text-white/85 transition hover:border-cyan-400/50 hover:bg-cyan-400/15 hover:text-cyan-100"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </SpotlightCard>

      {/* 4. MAGMA CULTURAL */}
      <SpotlightCard
        id="magma-cultural"
        spotlightColor="#bc13fe"
        intensity={0.26}
        borderGlow={0.7}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 backdrop-blur-md"
      >
        <h2 className="font-display mb-1.5 text-sm font-bold uppercase tracking-[0.14em] text-cyan-300">
          🌋 Magma Cultural
        </h2>
        <p className="mb-3 text-xs text-white/75">
          {content.magma.intro}
        </p>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Libro del Mes */}
          <button
            id="culture-book"
            onClick={() => setBookOpen((v) => !v)}
            className="group relative flex min-h-[125px] cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-cyan-400/30 bg-gradient-to-br from-[#0e1b33] to-[#081020] p-3 text-left transition hover:border-cyan-300"
          >
            <span className="self-start rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
              Familia Sanidad
            </span>

            <AnimatePresence mode="wait">
              {!bookOpen ? (
                <motion.div
                  key="book-closed"
                  initial={{ opacity: 0, rotateY: -25 }}
                  animate={{ opacity: 1, rotateY: 0 }}
                  exit={{ opacity: 0, rotateY: 75 }}
                  transition={{ duration: 0.3 }}
                  className="mt-2"
                >
                  <h4 className="font-display text-xs font-bold uppercase text-white">
                    📖 Libro del Mes
                  </h4>
                  <p className="mt-0.5 text-[11px] text-cyan-300/80">Toca para abrir</p>
                </motion.div>
              ) : (
                <motion.div
                  key="book-open"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 space-y-1"
                >
                  <div className="font-mono text-[10px] uppercase text-cyan-300">
                    Recomendación · Sanidad
                  </div>
                  <p className="text-[11px] leading-snug text-white/90">
                    {content.magma.bookText}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </button>

          {/* Cine del Mes */}
          <button
            id="culture-movie"
            onClick={() => setMovieOpen((v) => !v)}
            className="group relative flex min-h-[125px] cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-purple-400/30 bg-gradient-to-br from-[#1b1033] to-[#0b0818] p-3 text-left transition hover:border-purple-300"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="truncate rounded-full border border-purple-400/30 bg-purple-400/10 px-2 py-0.5 font-mono text-[10px] text-purple-200">
                Serv. Socioculturales
              </span>
              <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] text-rose-400">
                <motion.span
                  animate={{ opacity: [1, 0.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="h-1.5 w-1.5 rounded-full bg-rose-500"
                />
                REC
              </span>
            </div>

            <AnimatePresence mode="wait">
              {!movieOpen ? (
                <motion.div
                  key="movie-closed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 flex items-center justify-between gap-2"
                >
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase text-white">
                      🎬 Cine del Mes
                    </h4>
                    <p className="mt-0.5 text-[11px] text-purple-300/80">Cámara rodando</p>
                  </div>
                  {/* Animated Projector Reels SVG */}
                  <svg viewBox="0 0 40 30" className="h-7 w-9 shrink-0 text-cyan-300">
                    <motion.circle
                      cx="12"
                      cy="10"
                      r="6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                      style={{ transformOrigin: '12px 10px' }}
                    />
                    <motion.circle
                      cx="26"
                      cy="10"
                      r="5"
                      fill="none"
                      stroke="#bc13fe"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                      animate={{ rotate: -360 }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
                      style={{ transformOrigin: '26px 10px' }}
                    />
                    <rect x="9" y="17" width="20" height="9" rx="2" fill="currentColor" opacity="0.3" />
                  </svg>
                </motion.div>
              ) : (
                <motion.div
                  key="movie-open"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-2"
                >
                  <p className="text-[11px] leading-snug text-white/90">
                    {content.magma.movieText}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Ventana de Opiniones */}
        <div
          id="culture-opinions"
          className="rounded-xl border border-white/10 bg-black/35 p-3"
        >
          <h3 className="mb-2.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
            💬 Ventana de Opiniones
          </h3>

          <form onSubmit={handlePublishOpinion} className="space-y-2">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                id="opinion-type"
                value={opinionType}
                onChange={(e) => setOpinionType(e.target.value as 'book' | 'movie')}
                className="rounded-lg border border-white/15 bg-[#0c1326] px-2.5 py-1.5 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
              >
                <option value="book">📖 Sobre el libro</option>
                <option value="movie">🎬 Sobre la película</option>
              </select>
              <input
                id="opinion-author"
                type="text"
                value={opinionAuthor}
                onChange={(e) => setOpinionAuthor(e.target.value)}
                placeholder="Tu nombre (opcional)"
                className="rounded-lg border border-white/15 bg-[#0c1326] px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <textarea
              id="opinion-text"
              rows={2}
              value={opinionText}
              onChange={(e) => setOpinionText(e.target.value)}
              placeholder="Comparte tu opinión sobre lo que has leído o visto..."
              className="w-full rounded-lg border border-white/15 bg-[#0c1326] px-2.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-cyan-400/60 focus:outline-none"
            />

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/15 py-2 text-xs font-bold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-400/25"
            >
              <Send className="h-3.5 w-3.5" /> Publicar opinión
            </button>
          </form>

          <div className="mt-3 max-h-28 space-y-1.5 overflow-y-auto pr-1 triptych-scroll">
            {opinions.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-[11px] leading-snug text-white/85"
              >
                <span className="font-semibold text-cyan-300">
                  {item.type === 'book' ? '📖 Libro' : '🎬 Cine'} · {item.author}:
                </span>{' '}
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
};
