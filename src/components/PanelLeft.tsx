import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import L from 'leaflet';
import SpotlightCard from '@/components/SpotlightCard';
import Magnet from '@/components/Magnet';
import {
  ERASMUS_DESTINATIONS,
  TENERIFE_COORDS,
  type ErasmusDestination,
} from '@/data/triptychData';
import type { ModalPayload } from '@/components/TriptychModal';
import type { TriptychContent } from '@/data/triptychData';

interface PanelLeftProps {
  content: TriptychContent;
  onOpenModal: (modal: ModalPayload) => void;
}

export const PanelLeft: React.FC<PanelLeftProps> = ({ content, onOpenModal }) => {
  const [parchmentOpen, setParchmentOpen] = useState(false);
  const [hourglassFlipped, setHourglassFlipped] = useState(false);
  const [mitoShattered, setMitoShattered] = useState(false);
  const [hammerActive, setHammerActive] = useState(false);

  // Erasmus map state
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const flightLayerRef = useRef<L.LayerGroup | null>(null);
  const [activeDest, setActiveDest] = useState<ErasmusDestination | null>(null);
  const [flightStatus, setFlightStatus] = useState<string>('📍 Tenerife → Elige destino');

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [41.5, -5.0],
      zoom: 3,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    const originIcon = L.divIcon({
      className: '',
      html: `<div style="width:14px;height:14px;border-radius:9999px;background:#ea4335;border:2px solid #fff;box-shadow:0 0 12px #ea4335;"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    L.marker(TENERIFE_COORDS, { icon: originIcon })
      .addTo(map)
      .bindPopup('<b>Tenerife</b><br/>CIFP Los Gladiolos');

    flightLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    // Ensure proper tile sizing after 3D triptych opens
    const resizeTimer = setTimeout(() => map.invalidateSize(), 900);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  const handleSelectDestination = (dest: ErasmusDestination) => {
    const map = mapInstanceRef.current;
    const layer = flightLayerRef.current;
    if (!map || !layer) return;

    setActiveDest(dest);
    setFlightStatus(`✈️ Volando a ${dest.name}...`);
    layer.clearLayers();

    // Destination marker
    const destIcon = L.divIcon({
      className: '',
      html: `<div style="width:14px;height:14px;border-radius:9999px;background:#00f3ff;border:2px solid #fff;box-shadow:0 0 14px #00f3ff;"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
    L.marker(dest.coords, { icon: destIcon }).addTo(layer);

    // Build curved flight arc points
    const steps = 40;
    const arcPoints: [number, number][] = [];
    const lat1 = TENERIFE_COORDS[0];
    const lng1 = TENERIFE_COORDS[1];
    const lat2 = dest.coords[0];
    const lng2 = dest.coords[1];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const curveLift = Math.sin(t * Math.PI) * 5.5;
      arcPoints.push([
        lat1 + (lat2 - lat1) * t + curveLift,
        lng1 + (lng2 - lng1) * t,
      ]);
    }

    L.polyline(arcPoints, {
      color: '#00f3ff',
      weight: 2.5,
      dashArray: '6 6',
      opacity: 0.85,
    }).addTo(layer);

    const planeIcon = L.divIcon({
      className: '',
      html: `<div style="font-size:18px;filter:drop-shadow(0 0 6px #00f3ff);transform:translate(-50%,-50%);">✈️</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    const planeMarker = L.marker(arcPoints[0], { icon: planeIcon }).addTo(layer);

    const bounds = L.latLngBounds([TENERIFE_COORDS, dest.coords]);
    map.fitBounds(bounds, { padding: [26, 26], maxZoom: 5 });

    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      if (step >= arcPoints.length) {
        clearInterval(interval);
        setFlightStatus(`📍 ${dest.name} · ${dest.clinic}`);
        return;
      }
      planeMarker.setLatLng(arcPoints[step]);
    }, 32);
  };

  const handleMitoClick = () => {
    if (mitoShattered) return;
    setHammerActive(true);
    setTimeout(() => {
      setMitoShattered(true);
      setHammerActive(false);
    }, 260);
  };

  return (
    <div className="space-y-5">
      {/* 1. PULSO HISTÓRICO */}
      <SpotlightCard
        id="pulso-historico"
        spotlightColor="#00f3ff"
        intensity={0.28}
        borderGlow={0.75}
        flare={true}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 backdrop-blur-md"
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-cyan-300">
            📜 Pulso Histórico
          </h2>
          <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
            ORÍGENES
          </span>
        </div>
        <p className="mb-3.5 text-xs leading-relaxed text-white/75">
          {content.pulso.intro}
        </p>

        {/* Parchment Trigger */}
        {!parchmentOpen && (
          <Magnet magnetStrength={1.6} padding={30}>
            <button
              onClick={() => setParchmentOpen(true)}
              className="group relative flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border border-amber-400/45 bg-gradient-to-r from-[#5a3518] via-[#8a5527] to-[#5a3518] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-amber-100 shadow-[0_6px_20px_rgba(212,175,55,0.2)] transition hover:brightness-110"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-amber-300/70 bg-gradient-to-br from-rose-500 to-rose-900 text-[10px] shadow-inner">
                📜
              </span>
              <span>Desenrollar Pergamino</span>
            </button>
          </Magnet>
        )}

        {/* Unfolded Parchment */}
        <AnimatePresence>
          {parchmentOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, scaleY: 0.85 }}
              animate={{ opacity: 1, height: 'auto', scaleY: 1 }}
              exit={{ opacity: 0, height: 0, scaleY: 0.85 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'top' }}
              className="mt-2 overflow-hidden"
            >
              {/* Top Wooden/Gold Roller */}
              <div className="h-3 w-full rounded-full border border-amber-300/60 bg-gradient-to-r from-[#2b180a] via-[#d4af37] to-[#2b180a] shadow-md" />

              <div className="mx-1.5 space-y-4 bg-gradient-to-b from-[#f7ebd2] via-[#ebd5a7] to-[#d2b47c] p-4 text-[#24170c] shadow-inner">
                <div>
                  <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#523a24]">
                    Línea del Tiempo Interactiva
                  </h4>
                  <ul className="mt-2 space-y-1.5 border-l-2 border-[#8b5a2b]/60 pl-3 text-xs font-medium">
                    {content.pulso.timeline.map((item, idx) => (
                      <li key={idx}>
                        <span className="font-bold text-[#7a4c22]">{item.era}</span> {item.text}
                      </li>
                    ))}
                  </ul>
                  {content.pulso.pdfUrl && (
                    <a
                      href={content.pulso.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1 rounded-md border border-[#8b5a2b]/40 bg-[#ebd5a7] px-2.5 py-1 text-[11px] font-bold text-[#24170c] hover:brightness-95"
                    >
                      📄 Abrir documento adjunto
                    </a>
                  )}
                </div>

                {/* Taller del tiempo + Hourglass */}
                <div className="rounded-xl border border-[#8b5a2b]/30 bg-[#f7ebd2]/65 p-3">
                  <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#523a24]">
                    Taller del tiempo
                  </h4>
                  <p className="mt-1 text-[11px] text-[#523a24]">
                    {content.pulso.tallerCopy}
                  </p>

                  <button
                    onClick={() => setHourglassFlipped((f) => !f)}
                    className="mt-2.5 flex w-full cursor-pointer items-center gap-3 rounded-lg border border-[#8b5a2b]/30 bg-[#ebd5a7]/70 px-3 py-2 text-left transition hover:bg-[#ebd5a7]"
                  >
                    <motion.div
                      animate={{ rotate: hourglassFlipped ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 180, damping: 16 }}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#24170c]/10"
                    >
                      <svg viewBox="0 0 36 44" className="h-7 w-7">
                        <path
                          d="M8 4 H28 M8 40 H28 M10 4 C10 15, 18 19, 18 22 C18 25, 10 29, 10 40 M26 4 C26 15, 18 19, 18 22 C18 25, 26 29, 26 40"
                          fill="none"
                          stroke="#523a24"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <polygon points="12,10 24,10 18,19" fill="#d4af37" opacity="0.85" />
                        <polygon points="12,38 24,38 18,28" fill="#8b5a2b" opacity="0.9" />
                      </svg>
                    </motion.div>
                    <div>
                      <div className="text-xs font-bold text-[#24170c]">Reloj del Tiempo</div>
                      <div className="text-[11px] text-[#523a24]">
                        Toca para invertir la arena
                      </div>
                    </div>
                  </button>
                </div>

                {/* Aquí los cuentos no cuentan: MITO -> REALIDAD */}
                <div>
                  <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#523a24]">
                    Aquí los cuentos no cuentan
                  </h4>
                  <button
                    onClick={handleMitoClick}
                    className={`mt-2 flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      mitoShattered
                        ? 'border-teal-700/40 bg-teal-900/15 text-[#0b4f56]'
                        : 'border-[#00a8b5]/40 bg-[#00a8b5]/20 text-[#0b4f56] shadow-sm hover:bg-[#00a8b5]/30'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {!mitoShattered ? (
                        <motion.div
                          key="mito"
                          exit={{ scale: 1.15, opacity: 0, filter: 'blur(4px)' }}
                          className="flex w-full items-center justify-between"
                        >
                          <span className="font-display text-sm font-extrabold tracking-widest">
                            MITO
                          </span>
                          <motion.span
                            animate={hammerActive ? { rotate: [-45, 20, 0] } : {}}
                            transition={{ duration: 0.25 }}
                            className="text-lg"
                          >
                            🔨
                          </motion.span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="realidad"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-xs font-extrabold leading-snug text-[#0b4f56]"
                        >
                          {content.pulso.realidadText}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </div>

                <button
                  onClick={() => setParchmentOpen(false)}
                  className="w-full cursor-pointer rounded-lg border border-[#523a24]/30 bg-[#523a24]/15 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#24170c] transition hover:bg-[#523a24]/25"
                >
                  Enrollar pergamino
                </button>
              </div>

              {/* Bottom Wooden/Gold Roller */}
              <div className="h-3 w-full rounded-full border border-amber-300/60 bg-gradient-to-r from-[#2b180a] via-[#d4af37] to-[#2b180a] shadow-md" />
            </motion.div>
          )}
        </AnimatePresence>
      </SpotlightCard>

      {/* 2. BRÚJULA PROFESIONAL */}
      <SpotlightCard
        id="brujula-profesional"
        spotlightColor="#bc13fe"
        intensity={0.26}
        borderGlow={0.7}
        className="rounded-2xl border border-cyan-400/25 bg-[#0b1122]/85 p-4 backdrop-blur-md"
      >
        <h2 className="font-display mb-3 text-sm font-bold uppercase tracking-[0.14em] text-cyan-300">
          🧭 Brújula Profesional
        </h2>

        {/* Medical Card: Entrevista */}
        <div className="mb-4 rounded-xl border border-purple-400/30 bg-gradient-to-br from-purple-950/40 via-[#101730] to-cyan-950/30 p-3.5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-purple-300">
            Cantera Gladiolos
          </span>
          <h4 className="mt-0.5 text-xs font-bold uppercase tracking-wide text-white">
            {content.brujula.interviewTitle}
          </h4>
          <p className="mt-1 text-xs italic text-white/75">
            {content.brujula.interviewQuote}
          </p>
        </div>

        {/* Feedback Poll */}
        <div className="mb-4 rounded-xl border border-white/10 bg-black/30 p-3">
          <p className="mb-2.5 text-xs font-medium text-white/85">
            {content.brujula.pollQuestion}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Magnet magnetStrength={1.5} padding={16} wrapperClassName="w-full min-w-0">
              <button
                onClick={() => {
                  void fetch('/api/submissions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      category: 'poll',
                      target: 'brujula',
                      content: content.brujula.pollOptionA,
                    }),
                  }).catch(() => {});
                  onOpenModal({
                    kind: 'info',
                    title: 'Voto registrado',
                    message: `Has votado por "${content.brujula.pollOptionA}" como protagonista del próximo mes.`,
                    accent: 'cyan',
                  });
                }}
                className="w-full cursor-pointer rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-2 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-400/25"
              >
                {content.brujula.pollOptionA}
              </button>
            </Magnet>
            <Magnet magnetStrength={1.5} padding={16} wrapperClassName="w-full min-w-0">
              <button
                onClick={() => {
                  void fetch('/api/submissions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      category: 'poll',
                      target: 'brujula',
                      content: content.brujula.pollOptionB,
                    }),
                  }).catch(() => {});
                  onOpenModal({
                    kind: 'info',
                    title: 'Voto registrado',
                    message: `Has votado por "${content.brujula.pollOptionB}" como protagonista del próximo mes.`,
                    accent: 'purple',
                  });
                }}
                className="w-full cursor-pointer rounded-lg border border-purple-400/35 bg-purple-400/10 px-2.5 py-2 text-[11px] font-semibold text-purple-200 transition hover:bg-purple-400/25"
              >
                {content.brujula.pollOptionB}
              </button>
            </Magnet>
          </div>
        </div>

        {/* Ruta Erasmus */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
              Ruta Erasmus
            </h3>
            <span className="truncate rounded-full border border-cyan-400/30 bg-cyan-950/60 px-2.5 py-0.5 font-mono text-[10px] text-cyan-200">
              {flightStatus}
            </span>
          </div>

          <div
            ref={mapContainerRef}
            className="h-44 w-full overflow-hidden rounded-xl border border-cyan-400/30 shadow-inner"
          />

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {ERASMUS_DESTINATIONS.map((dest) => {
              const isSelected = activeDest?.id === dest.id;
              return (
                <button
                  key={dest.id}
                  onClick={() => handleSelectDestination(dest)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-400/25 text-cyan-100 shadow-[0_0_12px_rgba(0,243,255,0.35)]'
                      : 'border-white/15 bg-white/5 text-white/75 hover:border-cyan-400/45 hover:text-cyan-200'
                  }`}
                >
                  {dest.flag} {dest.name}
                </button>
              );
            })}
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
};
