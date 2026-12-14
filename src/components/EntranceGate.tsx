import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Film, X, Sparkles, Settings } from 'lucide-react';
import LetterGlitch from '@/components/LetterGlitch';
import BlurText from '@/components/BlurText';
import DecryptedText from '@/components/DecryptedText';
import Magnet from '@/components/Magnet';
import StarBorder from '@/components/StarBorder';

interface EntranceGateProps {
  visible: boolean;
  subtitle?: string;
  onOpenTriptych: () => void;
  onOpenAdmin?: () => void;
}

export const EntranceGate: React.FC<EntranceGateProps> = ({
  visible,
  subtitle = 'Plataforma de Comunicación Interactiva del CIFP Los Gladiolos',
  onOpenTriptych,
  onOpenAdmin,
}) => {
  const [showCredits, setShowCredits] = useState(false);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="start-overlay"
          key="entrance-gate"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.06, filter: 'blur(12px)' }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#03050a]"
        >
          {/* React Bits LetterGlitch Matrix/Cyberpunk Background */}
          <div className="absolute inset-0 opacity-75">
            <LetterGlitch
              glitchColors={['#39ff14', '#00f3ff', '#bc13fe', '#0ff']}
              baseColor="#0d3b2e"
              fontSize={16}
              spacing={1.15}
              glitchAmount={0.07}
              speed={1.1}
              interactive={true}
              clickEffect="burst"
              centerFade={0.48}
              edgeFade={0.35}
              backgroundColor="#03050a"
            />
          </div>

          {/* Blade Runner Perspective Grid */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] overflow-hidden opacity-55">
            <div className="cyber-grid h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-[#03050a]/40 to-[#03050a]" />
          </div>

          {/* Dual Diagonal Light Sweeps */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: [-14, 10, -14], opacity: [0.18, 0.34, 0.18] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-24 left-1/4 h-[130vh] w-56 -translate-x-1/2 bg-gradient-to-b from-cyan-400/25 via-cyan-400/5 to-transparent blur-2xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ rotate: [16, -12, 16], opacity: [0.15, 0.28, 0.15] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-24 right-1/4 h-[130vh] w-56 translate-x-1/2 bg-gradient-to-b from-purple-500/25 via-purple-500/5 to-transparent blur-2xl"
          />

          {/* CRT Scanlines */}
          <div className="scanlines pointer-events-none absolute inset-0 opacity-45" />

          {/* Center Hero Content */}
          <div className="relative z-10 flex max-w-3xl flex-col items-center px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-950/40 px-4 py-1.5 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-cyan-200">
                Edición Interactiva · 360°
              </span>
            </motion.div>

            {/* React Bits BlurText Title */}
            <h1 className="font-display mb-4 text-5xl font-extrabold uppercase tracking-[0.14em] text-white drop-shadow-[0_0_28px_rgba(0,243,255,0.65)] sm:text-7xl">
              <BlurText
                text="RE-EVOLUCIÓN"
                animateBy="letters"
                direction="bottom"
                effect="focus"
                delay={45}
                trigger="load"
                className="justify-center"
              />
            </h1>

            {/* React Bits DecryptedText Subtitle */}
            <div className="mb-10 max-w-xl text-sm font-light tracking-wide text-cyan-100/85 sm:text-lg">
              <DecryptedText
                text={subtitle}
                animateOn="view"
                sequential={true}
                revealDirection="start"
                speed={32}
                effect="scramble"
                scrambleColor="#00f3ff"
                className="text-white/90"
                encryptedClassName="text-cyan-400/70 font-mono"
              />
            </div>

            {/* React Bits Magnet + StarBorder Primary CTA */}
            <Magnet magnetStrength={2.2} padding={70} tilt={8} scale={1.04}>
              <StarBorder
                as="button"
                onClick={onOpenTriptych}
                color="#00f3ff"
                trailColor="#bc13fe"
                duration={3.5}
                thickness={2}
                sparkle={true}
                hover="brighten"
                clickPulse={true}
                backgroundColor="#081226"
                textColor="#e0faff"
                className="cursor-pointer px-9 py-4 font-display text-sm font-bold uppercase tracking-[0.24em] shadow-[0_0_35px_rgba(0,243,255,0.35)] transition hover:shadow-[0_0_50px_rgba(0,243,255,0.6)] sm:text-base"
              >
                ABRIR TRÍPTICO
              </StarBorder>
            </Magnet>
          </div>

          {/* Bottom Credits & Admin Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="absolute bottom-7 z-10 flex items-center gap-2.5"
          >
            <button
              onClick={() => setShowCredits(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-black/50 px-5 py-2 text-xs font-medium tracking-wider text-white/80 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <Film className="h-3.5 w-3.5 text-cyan-400" />
              <span>🎬 Créditos</span>
            </button>
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-medium tracking-wider text-white/65 backdrop-blur-md transition hover:border-purple-400/50 hover:text-purple-300"
              >
                <Settings className="h-3.5 w-3.5 text-purple-400" />
                <span>Admin</span>
              </button>
            )}
          </motion.div>

          {/* Credits Crawl Overlay */}
          <AnimatePresence>
            {showCredits && (
              <motion.div
                id="credits-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6 backdrop-blur-xl"
              >
                <button
                  onClick={() => setShowCredits(false)}
                  className="absolute right-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white/80 transition hover:border-cyan-400 hover:text-cyan-300"
                >
                  <X className="h-4 w-4" /> Cerrar
                </button>

                <div
                  className="relative h-[65vh] w-full max-w-md overflow-hidden text-center"
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)',
                  }}
                >
                  <div className="animate-credits-crawl space-y-10 py-12">
                    <div>
                      <h2 className="font-display text-3xl font-extrabold uppercase tracking-[0.22em] text-cyan-400">
                        RE-EVOLUCIÓN
                      </h2>
                      <p className="mt-2 text-sm text-white/75">
                        Plataforma de Comunicación Interactiva
                      </p>
                      <p className="mt-1 font-mono text-xs uppercase tracking-widest text-purple-300">
                        CIFP Los Gladiolos
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400/80">
                        Producción
                      </p>
                      <p className="text-xl font-bold text-white">Eduardo Martínez</p>
                    </div>

                    <div className="space-y-1">
                      <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400/80">
                        Dirección
                      </p>
                      <p className="text-xl font-bold text-white">Miren Rodríguez</p>
                    </div>

                    <div className="pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
                      Sanidad · Servicios Socioculturales · Innovación
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
