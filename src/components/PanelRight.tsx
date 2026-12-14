import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { QrCode } from 'lucide-react';
import SpotlightCard from '@/components/SpotlightCard';
import Magnet from '@/components/Magnet';
import StarBorder from '@/components/StarBorder';
import type { TriptychContent } from '@/data/triptychData';
import type { ModalPayload } from '@/components/TriptychModal';

interface PanelRightProps {
  content: TriptychContent;
  onOpenModal: (modal: ModalPayload) => void;
}

export const PanelRight: React.FC<PanelRightProps> = ({ content, onOpenModal }) => {
  const [secondsLeft, setSecondsLeft] = useState(59 * 60 + 59);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 59 * 60 + 59));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-5">
      {/* 5. OXÍGENO ACTIVO */}
      <SpotlightCard
        id="oxigeno-activo"
        spotlightColor="#00f3ff"
        intensity={0.25}
        borderGlow={0.7}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 backdrop-blur-md"
      >
        <h2 className="font-display mb-3 text-sm font-bold uppercase tracking-[0.14em] text-cyan-300">
          🌬️ Oxígeno Activo
        </h2>

        <button
          onClick={() =>
            onOpenModal({
              kind: 'audio',
              title: `${content.oxigeno.sosTitle} · Kit de Supervivencia`,
              message:
                'Audio guiado (30s): Técnicas rápidas de respiración 4-7-8 y organización por bloques antes de entrar al examen.',
              audioUrl: content.oxigeno.sosAudioUrl,
            })
          }
          className="mb-4 w-full cursor-pointer rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-950/45 to-[#0b1328] p-3.5 text-left transition hover:border-cyan-300 hover:shadow-[0_0_18px_rgba(0,243,255,0.2)]"
        >
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
            {content.oxigeno.sosTitle}
          </h4>
          <p className="mt-1 text-xs font-medium text-cyan-300">
            {content.oxigeno.sosSubtitle}
          </p>
        </button>

        <div className="mb-3.5">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white/90">
            Hack del mes
          </h3>
          <p className="mt-1 text-xs text-white/75">
            {content.oxigeno.hackCopy}
          </p>
        </div>

        <Magnet magnetStrength={1.6} padding={25}>
          <button
            onClick={() => {
              if (content.oxigeno.spotifyUrl) {
                window.open(content.oxigeno.spotifyUrl, '_blank', 'noopener,noreferrer');
                return;
              }
              onOpenModal({
                kind: 'info',
                title: 'Rincón de Desconexión · Spotify',
                message:
                  'Lista colaborativa del centro para los cambios de hora. ¡Propón tu canción favorita para el próximo timbre!',
                accent: 'green',
              });
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1DB954] px-4 py-2.5 text-xs font-extrabold tracking-wide text-black shadow-[0_0_20px_rgba(29,185,84,0.35)] transition hover:brightness-110"
          >
            <span>🎵</span>
            <span>{content.oxigeno.spotifyLabel}</span>
          </button>
        </Magnet>
      </SpotlightCard>

      {/* 6. ALERTA RETO */}
      <SpotlightCard
        id="alerta-reto"
        spotlightColor="#ff0055"
        intensity={0.35}
        borderGlow={0.85}
        flare={true}
        className="relative overflow-hidden rounded-2xl border border-rose-500/45 bg-[#1a0712]/85 p-4 text-center backdrop-blur-md"
      >
        <motion.div
          animate={{ opacity: [0.35, 0.8, 0.35] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="pointer-events-none absolute inset-0 rounded-2xl border border-rose-500/50"
        />

        <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.16em] text-rose-400">
          🚨 ALERTA RETO
        </h2>
        <p className="mt-1 text-xs text-white/80">{content.alerta.subtitle}</p>

        <div
          id="timer-display"
          className="my-3 font-mono text-3xl font-extrabold tracking-widest text-white drop-shadow-[0_0_16px_rgba(255,0,85,0.6)]"
        >
          {mins}:{secs}
        </div>

        <Magnet magnetStrength={1.8} padding={30}>
          <StarBorder
            as="button"
            onClick={() =>
              onOpenModal({
                kind: 'reto',
                title: 'Alerta Reto',
                message: content.alerta.modalMessage,
              })
            }
            color="#ff0055"
            trailColor="#ff88aa"
            duration={2.8}
            sparkle={true}
            hover="brighten"
            backgroundColor="#240816"
            textColor="#ffe4ec"
            className="w-full cursor-pointer py-2.5 font-display text-xs font-extrabold uppercase tracking-[0.2em]"
          >
            ACEPTO EL RETO
          </StarBorder>
        </Magnet>
      </SpotlightCard>

      {/* 7. RE-BOBINA */}
      <SpotlightCard
        id="rebobina"
        spotlightColor="#bc13fe"
        intensity={0.22}
        borderGlow={0.65}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 backdrop-blur-md"
      >
        <h2 className="font-display mb-3 text-xs font-bold uppercase tracking-[0.12em] text-cyan-300">
          Re-bobina: Si te lo perdiste, aquí lo tienes
        </h2>

        <div className="flex items-center justify-around gap-2">
          {content.rebobina.stories.map((story) => (
            <button
              key={story.id}
              title={story.title}
              onClick={() => onOpenModal({ kind: 'story', story })}
              className="group flex cursor-pointer flex-col items-center gap-1.5"
            >
              <div
                className={`rounded-full bg-gradient-to-tr ${story.gradient} p-[2.5px] shadow-md transition duration-300 group-hover:scale-110 group-hover:shadow-[0_0_18px_rgba(0,243,255,0.45)]`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#0b1122] bg-[#0f172a] font-display text-xs font-extrabold tracking-wider text-white">
                  {story.code}
                </div>
              </div>
              <span className="text-[10px] font-medium text-white/75 transition group-hover:text-cyan-300">
                {story.title}
              </span>
            </button>
          ))}
        </div>
      </SpotlightCard>

      {/* 8. CONSULTORIO FOL */}
      <SpotlightCard
        id="consultorio-fol"
        spotlightColor="#00f3ff"
        intensity={0.25}
        borderGlow={0.7}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 text-center backdrop-blur-md"
      >
        <h2 className="font-display mb-3 text-sm font-bold uppercase tracking-[0.14em] text-cyan-300">
          ❓ Consultorio FOL
        </h2>

        <Magnet magnetStrength={1.5} padding={25}>
          <button
            id="qr-mock"
            onClick={() =>
              onOpenModal({
                kind: 'fol',
                title: 'Consultorio FOL',
                message: `Has accedido al buzón anónimo. Envía tu consulta sobre contratos, nóminas o derechos laborales aquí o a: ${content.fol.email}`,
              })
            }
            className="mx-auto flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-cyan-300/60 bg-white text-slate-950 shadow-[0_0_24px_rgba(0,243,255,0.28)] transition hover:scale-105 hover:shadow-[0_0_32px_rgba(0,243,255,0.5)]"
          >
            <QrCode className="h-12 w-12 stroke-[2.2]" />
            <span className="mt-0.5 font-mono text-[10px] font-bold tracking-widest">
              [QR]
            </span>
          </button>
        </Magnet>

        <p className="mt-2.5 text-xs text-white/75">
          {content.fol.description}
        </p>
      </SpotlightCard>
    </div>
  );
};
