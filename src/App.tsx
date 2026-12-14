import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BookOpenCheck, Settings } from 'lucide-react';
import ClickSpark from '@/components/ClickSpark';
import Particles from '@/components/Particles';
import Magnet from '@/components/Magnet';
import { EntranceGate } from '@/components/EntranceGate';
import { PanelLeft } from '@/components/PanelLeft';
import { PanelCenter } from '@/components/PanelCenter';
import { PanelRight } from '@/components/PanelRight';
import { TriptychModal, type ModalPayload } from '@/components/TriptychModal';
import { AdminDashboard } from '@/components/AdminDashboard';
import {
  DEFAULT_TRIPTYCH_CONTENT,
  mergeTriptychContent,
  type TriptychContent,
} from '@/data/triptychData';

export function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => typeof window !== 'undefined' && window.location.pathname === '/admin'
  );
  const [content, setContent] = useState<TriptychContent>(DEFAULT_TRIPTYCH_CONTENT);
  const [gateVisible, setGateVisible] = useState(true);
  const [isUnfolded, setIsUnfolded] = useState(false);
  const [modal, setModal] = useState<ModalPayload>(null);

  useEffect(() => {
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.content) {
          setContent(mergeTriptychContent(data.content));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname === '/admin');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
  };

  const navigateToTriptych = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  };

  if (isAdminRoute) {
    return (
      <AdminDashboard
        initialContent={content}
        onContentSaved={(updated) => setContent(updated)}
        onBackToTriptych={navigateToTriptych}
      />
    );
  }

  const handleOpenTriptych = () => {
    setGateVisible(false);
    setTimeout(() => {
      setIsUnfolded(true);
    }, 180);
  };

  const handleCloseTriptych = () => {
    setIsUnfolded(false);
    setTimeout(() => {
      setGateVisible(true);
    }, 650);
  };

  return (
    <ClickSpark
      sparkColor="#00f3ff"
      sparkSize={11}
      sparkRadius={20}
      sparkCount={8}
      duration={420}
    >
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[radial-gradient(circle_at_50%_20%,#161c36_0%,#050508_72%)] text-white">
        {/* React Bits Particles Ambient 3D Background */}
        <div className="pointer-events-none fixed inset-0 z-0 opacity-75">
          <Particles
            particleCount={110}
            particleSpread={12}
            speed={0.08}
            particleColors={['#00f3ff', '#bc13fe', '#38bdf8']}
            moveParticlesOnHover={true}
            particleHoverFactor={1.4}
            alphaParticles={true}
            particleBaseSize={90}
            sizeRandomness={0.8}
            connections={true}
            connectionDistance={1.8}
            hoverEffect="parallax"
            twinkle={0.45}
            glow={0.35}
          />
        </div>

        {/* Entrance Gate (Matrix + Blade Runner Overlay) */}
        <EntranceGate
          visible={gateVisible}
          subtitle={content.gateSubtitle}
          onOpenTriptych={handleOpenTriptych}
          onOpenAdmin={navigateToAdmin}
        />

        {/* Main Triptych Workspace */}
        <main className="relative z-10 mx-auto flex min-h-screen max-w-[1280px] flex-col items-center justify-center px-3 py-5 sm:px-6">
          {/* Top Bar */}
          <motion.div
            initial={false}
            animate={{ opacity: gateVisible ? 0 : 1, y: gateVisible ? -10 : 0 }}
            transition={{ duration: 0.4 }}
            className="mb-4 flex w-full items-center justify-center gap-2.5"
          >
            <Magnet magnetStrength={1.5} padding={24}>
              <button
                id="toggle-triptych"
                onClick={handleCloseTriptych}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-400/40 bg-[#0b1328]/85 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200 shadow-[0_0_20px_rgba(0,243,255,0.2)] backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-400/20"
              >
                <BookOpenCheck className="h-3.5 w-3.5 text-cyan-300" />
                <span>Cerrar Tríptico</span>
              </button>
            </Magnet>
            <button
              onClick={navigateToAdmin}
              title="Panel de Administración"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#0b1328]/80 px-3.5 py-2 text-xs font-medium text-white/70 backdrop-blur-md transition hover:border-purple-400/50 hover:text-purple-200"
            >
              <Settings className="h-3.5 w-3.5 text-purple-400" />
              <span>Admin</span>
            </button>
          </motion.div>

          {/* 3D Folding Triptych Container */}
          <div
            id="main-triptych"
            className="flex w-full flex-col gap-4 lg:flex-row lg:gap-3"
            style={{ perspective: '2200px', transformStyle: 'preserve-3d' }}
          >
            {/* LEFT PANEL */}
            <section
              className="panel-left triptych-scroll relative w-full rounded-2xl border border-cyan-400/25 bg-[#0c1224]/80 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:h-[84vh] lg:flex-1 lg:overflow-y-auto"
              style={{
                transformOrigin: 'right center',
                transform:
                  typeof window !== 'undefined' && window.innerWidth >= 1024 && !isUnfolded
                    ? 'rotateY(168deg)'
                    : 'rotateY(0deg)',
                backfaceVisibility: 'hidden',
              }}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/75 to-transparent" />
              <PanelLeft content={content} onOpenModal={setModal} />
            </section>

            {/* CENTER PANEL */}
            <section className="panel-center triptych-scroll relative z-10 w-full rounded-2xl border border-cyan-400/35 bg-[#0e152b]/88 p-4 shadow-[0_24px_60px_rgba(0,243,255,0.12)] backdrop-blur-xl lg:h-[84vh] lg:flex-1 lg:overflow-y-auto">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500/70 via-cyan-400 to-purple-500/70" />
              <PanelCenter content={content} onOpenModal={setModal} />
            </section>

            {/* RIGHT PANEL */}
            <section
              className="panel-right triptych-scroll relative w-full rounded-2xl border border-cyan-400/25 bg-[#0c1224]/80 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:h-[84vh] lg:flex-1 lg:overflow-y-auto"
              style={{
                transformOrigin: 'left center',
                transform:
                  typeof window !== 'undefined' && window.innerWidth >= 1024 && !isUnfolded
                    ? 'rotateY(-168deg)'
                    : 'rotateY(0deg)',
                backfaceVisibility: 'hidden',
              }}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/75 to-transparent" />
              <PanelRight content={content} onOpenModal={setModal} />
            </section>
          </div>
        </main>

        {/* Interactive Modal */}
        <TriptychModal modal={modal} onClose={() => setModal(null)} />
      </div>
    </ClickSpark>
  );
}

export default App;
