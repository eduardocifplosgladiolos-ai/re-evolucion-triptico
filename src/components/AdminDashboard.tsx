import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  FileUp,
  FolderOpen,
  Lock,
  LogOut,
  Save,
  Trash2,
  Users,
  AlertTriangle,
} from 'lucide-react';
import type { TriptychContent } from '@/data/triptychData';

interface AdminCapabilities {
  hasDatabase: boolean;
  hasBlob: boolean;
  hasAdminPassword: boolean;
}

interface SubmissionRecord {
  id: string;
  category: string;
  author: string | null;
  target: string | null;
  content: string;
  attachment_url: string | null;
  created_at: string;
}

interface AdminDashboardProps {
  initialContent: TriptychContent;
  onContentSaved: (updated: TriptychContent) => void;
  onBackToTriptych: () => void;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialContent,
  onContentSaved,
  onBackToTriptych,
}) => {
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<string | null>(null);
  const [capabilities, setCapabilities] = useState<AdminCapabilities>({
    hasDatabase: false,
    hasBlob: false,
    hasAdminPassword: false,
  });

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<'content' | 'submissions' | 'security'>('content');
  const [draft, setDraft] = useState<TriptychContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [changingPw, setChangingPw] = useState(false);

  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [loadingSubs, setLoadingSubs] = useState(false);

  useEffect(() => {
    setDraft(initialContent);
  }, [initialContent]);

  const checkAuth = async () => {
    setLoadingAuth(true);
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
        setAdminUser(data.user?.username || null);
        if (data.capabilities) setCapabilities(data.capabilities);
      }
    } catch {
      // ignore
    } finally {
      setLoadingAuth(false);
    }
  };

  useEffect(() => {
    void checkAuth();
  }, []);

  const loadSubmissions = async () => {
    setLoadingSubs(true);
    try {
      const res = await fetch('/api/submissions');
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    if (authenticated && tab === 'submissions') {
      void loadSubmissions();
    }
  }, [authenticated, tab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Error al iniciar sesión.');
      } else {
        setAuthenticated(true);
        setAdminUser(data.user?.username || username);
        setPassword('');
      }
    } catch {
      setAuthError('No se pudo conectar con /api/auth/login.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthenticated(false);
    setAdminUser(null);
  };

  const handleUploadFile = async (
    fieldKey: string,
    folder: string,
    file: File | undefined,
    onUrl: (url: string) => void
  ) => {
    if (!file) return;
    setUploadingField(fieldKey);
    setSaveMessage(null);
    try {
      const dataBase64 = await fileToBase64(file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          dataBase64,
          folder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage(`Error subiendo archivo: ${data.error || 'desconocido'}`);
      } else {
        onUrl(data.url);
        setSaveMessage(`Archivo subido a Vercel Blob: ${file.name}`);
      }
    } catch {
      setSaveMessage('Error de red al subir el archivo.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveContent = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage(`Error al guardar: ${data.error || 'revisa la conexión a Neon'}`);
      } else {
        onContentSaved(draft);
        setSaveMessage('✓ Cambios guardados y publicados en la web.');
      }
    } catch {
      setSaveMessage('No se pudo conectar con /api/content.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    const res = await fetch(`/api/submissions?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    if (newPw !== confirmPw) {
      setPwStatus({ ok: false, text: 'La nueva contraseña y su confirmación no coinciden.' });
      return;
    }
    setChangingPw(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwStatus({ ok: false, text: data.error || 'No se pudo cambiar la contraseña.' });
      } else {
        setPwStatus({ ok: true, text: '✓ Contraseña actualizada correctamente.' });
        setCurrentPw('');
        setNewPw('');
        setConfirmPw('');
      }
    } catch {
      setPwStatus({ ok: false, text: 'Error de red al cambiar la contraseña.' });
    } finally {
      setChangingPw(false);
    }
  };

  const filteredSubmissions =
    filterCat === 'all'
      ? submissions
      : submissions.filter((s) => s.category === filterCat);

  const renderUploadButton = (
    fieldKey: string,
    folder: string,
    accept: string,
    onUrl: (url: string) => void
  ) => (
    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20">
      <FileUp className="h-3.5 w-3.5" />
      <span>{uploadingField === fieldKey ? 'Subiendo...' : 'Subir archivo'}</span>
      <input
        type="file"
        accept={accept}
        className="hidden"
        disabled={uploadingField !== null}
        onChange={(e) => {
          const f = e.target.files?.[0];
          void handleUploadFile(fieldKey, folder, f, onUrl);
          e.target.value = '';
        }}
      />
    </label>
  );

  return (
    <div className="min-h-screen bg-[#050508] px-4 py-6 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Top Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-[#0b1122]/90 px-5 py-4 backdrop-blur-xl">
          <div>
            <h1 className="font-display text-lg font-extrabold uppercase tracking-[0.16em] text-cyan-300">
              RE-EVOLUCIÓN · Panel de Administración
            </h1>
            <p className="text-xs text-white/65">
              Gestión de contenidos, archivos multimedia y envíos del alumnado
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToTriptych}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/85 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Volver al Tríptico
            </button>
            {authenticated && (
              <button
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" /> Salir ({adminUser})
              </button>
            )}
          </div>
        </div>

        {/* Capabilities Checklist */}
        <div className="mb-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            {
              label: 'Neon Postgres (DATABASE_URL)',
              ok: capabilities.hasDatabase,
            },
            {
              label: 'Vercel Blob (BLOB_READ_WRITE_TOKEN)',
              ok: capabilities.hasBlob,
            },
            {
              label: 'Clave Admin (ADMIN_PASSWORD)',
              ok: capabilities.hasAdminPassword,
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                item.ok
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
              }`}
            >
              {item.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              )}
              <span className="truncate font-medium">{item.label}</span>
            </div>
          ))}
        </div>

        {loadingAuth ? (
          <div className="rounded-2xl border border-white/10 bg-[#0b1122] p-10 text-center text-sm text-white/60">
            Comprobando sesión...
          </div>
        ) : !authenticated ? (
          /* LOGIN CARD */
          <form
            onSubmit={handleLogin}
            className="mx-auto max-w-md space-y-4 rounded-2xl border border-cyan-400/30 bg-[#0b1122]/90 p-6 shadow-[0_0_40px_rgba(0,243,255,0.12)]"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                  Acceso Administrador
                </h2>
                <p className="text-xs text-white/60">
                  Inicia sesión para editar contenidos y ver envíos
                </p>
              </div>
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-200">
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-white/80">
                Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-white/80">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full cursor-pointer rounded-xl border border-cyan-400/50 bg-cyan-400/20 py-2.5 text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-100 transition hover:bg-cyan-400/30 disabled:opacity-50"
            >
              {loggingIn ? 'Verificando...' : 'Entrar al Panel'}
            </button>
          </form>
        ) : (
          /* AUTHENTICATED DASHBOARD */
          <div>
            {/* Tabs */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setTab('content')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    tab === 'content'
                      ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100'
                      : 'border-white/15 bg-white/5 text-white/70 hover:text-white'
                  }`}
                >
                  <FolderOpen className="h-4 w-4" /> Modificar Contenidos y Archivos
                </button>
                <button
                  onClick={() => setTab('submissions')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    tab === 'submissions'
                      ? 'border-purple-400 bg-purple-400/20 text-purple-100'
                      : 'border-white/15 bg-white/5 text-white/70 hover:text-white'
                  }`}
                >
                  <Users className="h-4 w-4" /> Envíos del Alumnado
                </button>
                <button
                  onClick={() => setTab('security')}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    tab === 'security'
                      ? 'border-amber-400 bg-amber-400/20 text-amber-100'
                      : 'border-white/15 bg-white/5 text-white/70 hover:text-white'
                  }`}
                >
                  <Lock className="h-4 w-4" /> Cambiar Contraseña
                </button>
              </div>

              {tab === 'content' && (
                <button
                  onClick={handleSaveContent}
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-emerald-100 transition hover:bg-emerald-500/30 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Guardando...' : 'Guardar cambios en la web'}
                </button>
              )}
            </div>

            {saveMessage && (
              <div className="mb-4 rounded-xl border border-cyan-400/35 bg-cyan-950/50 px-4 py-2.5 text-xs text-cyan-100">
                {saveMessage}
              </div>
            )}

            {tab === 'content' ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* 1. Cabecera y Portada */}
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Portada y Cabecera
                  </h3>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Título</label>
                    <input
                      value={draft.headerTitle}
                      onChange={(e) => setDraft({ ...draft, headerTitle: e.target.value })}
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Subtítulo portada</label>
                    <input
                      value={draft.gateSubtitle}
                      onChange={(e) => setDraft({ ...draft, gateSubtitle: e.target.value })}
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {/* 2. Pulso Histórico */}
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                    📜 Pulso Histórico
                  </h3>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Introducción</label>
                    <input
                      value={draft.pulso.intro}
                      onChange={(e) =>
                        setDraft({ ...draft, pulso: { ...draft.pulso, intro: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Texto Realidad</label>
                    <input
                      value={draft.pulso.realidadText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          pulso: { ...draft.pulso, realidadText: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      placeholder="URL PDF adjunto (opcional)"
                      value={draft.pulso.pdfUrl || ''}
                      onChange={(e) =>
                        setDraft({ ...draft, pulso: { ...draft.pulso, pdfUrl: e.target.value } })
                      }
                      className="flex-1 rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                    {renderUploadButton('pulso-pdf', 'docs', '.pdf', (url) =>
                      setDraft((d) => ({ ...d, pulso: { ...d.pulso, pdfUrl: url } }))
                    )}
                  </div>
                </div>

                {/* 3. Botiquín del Emprendedor */}
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                    💊 Botiquín del Emprendedor (Vídeo y Audio)
                  </h3>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Título píldora vídeo</label>
                    <input
                      value={draft.botiquin.videoLabel}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          botiquin: { ...draft.botiquin, videoLabel: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      placeholder="URL Vídeo MP4"
                      value={draft.botiquin.videoUrl || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          botiquin: { ...draft.botiquin, videoUrl: e.target.value },
                        })
                      }
                      className="flex-1 rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                    {renderUploadButton('botiquin-video', 'video', 'video/*', (url) =>
                      setDraft((d) => ({ ...d, botiquin: { ...d.botiquin, videoUrl: url } }))
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      placeholder="URL Audio Ampolla (MP3/WAV)"
                      value={draft.botiquin.audioUrl || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          botiquin: { ...draft.botiquin, audioUrl: e.target.value },
                        })
                      }
                      className="flex-1 rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                    {renderUploadButton('botiquin-audio', 'audio', 'audio/*', (url) =>
                      setDraft((d) => ({ ...d, botiquin: { ...d.botiquin, audioUrl: url } }))
                    )}
                  </div>
                </div>

                {/* 4. Magma Cultural */}
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                    🌋 Magma Cultural
                  </h3>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Libro del Mes</label>
                    <input
                      value={draft.magma.bookText}
                      onChange={(e) =>
                        setDraft({ ...draft, magma: { ...draft.magma, bookText: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Cine del Mes</label>
                    <input
                      value={draft.magma.movieText}
                      onChange={(e) =>
                        setDraft({ ...draft, magma: { ...draft.magma, movieText: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {/* 5. Oxígeno Activo & Alerta Reto */}
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                    🌬️ Oxígeno Activo & 🚨 Alerta Reto
                  </h3>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      placeholder="URL Audio SOS Exámenes"
                      value={draft.oxigeno.sosAudioUrl || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          oxigeno: { ...draft.oxigeno, sosAudioUrl: e.target.value },
                        })
                      }
                      className="flex-1 rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                    {renderUploadButton('sos-audio', 'audio', 'audio/*', (url) =>
                      setDraft((d) => ({ ...d, oxigeno: { ...d.oxigeno, sosAudioUrl: url } }))
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Enlace Spotify (opcional)</label>
                    <input
                      placeholder="https://open.spotify.com/..."
                      value={draft.oxigeno.spotifyUrl || ''}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          oxigeno: { ...draft.oxigeno, spotifyUrl: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Enunciado Alerta Reto</label>
                    <input
                      value={draft.alerta.modalMessage}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          alerta: { ...draft.alerta, modalMessage: e.target.value },
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {/* 6. Re-bobina Stories & Consultorio FOL */}
                <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                    📸 Re-bobina (Imágenes) & ❓ FOL
                  </h3>
                  {draft.rebobina.stories.map((story, sIdx) => (
                    <div key={story.id} className="rounded-xl border border-white/10 bg-black/30 p-2.5">
                      <div className="mb-1.5 text-xs font-bold text-white">
                        {story.code} · {story.title}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <input
                          placeholder="URL imagen Slide 1"
                          value={story.slides[0]?.imageUrl || ''}
                          onChange={(e) => {
                            const next = structuredClone(draft);
                            if (next.rebobina.stories[sIdx]?.slides[0]) {
                              next.rebobina.stories[sIdx].slides[0].imageUrl = e.target.value;
                              setDraft(next);
                            }
                          }}
                          className="flex-1 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-[11px]"
                        />
                        {renderUploadButton(`story-${story.id}`, 'stories', 'image/*', (url) =>
                          setDraft((d) => {
                            const next = structuredClone(d);
                            if (next.rebobina.stories[sIdx]?.slides[0]) {
                              next.rebobina.stories[sIdx].slides[0].imageUrl = url;
                            }
                            return next;
                          })
                        )}
                      </div>
                    </div>
                  ))}
                  <div>
                    <label className="mb-1 block text-[11px] text-white/70">Email Consultorio FOL</label>
                    <input
                      value={draft.fol.email}
                      onChange={(e) =>
                        setDraft({ ...draft, fol: { ...draft.fol, email: e.target.value } })
                      }
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            ) : tab === 'security' ? (
              /* CHANGE PASSWORD PANEL */
              <form
                onSubmit={handleChangePassword}
                className="mx-auto max-w-md space-y-4 rounded-2xl border border-amber-400/25 bg-[#0b1122]/85 p-5"
              >
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-amber-300">
                  Cambiar contraseña de {adminUser}
                </h3>
                {pwStatus && (
                  <div
                    className={`rounded-xl border p-3 text-xs ${
                      pwStatus.ok
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                        : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    {pwStatus.text}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="block text-xs text-white/75">Contraseña actual</label>
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/60 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs text-white/75">Nueva contraseña</label>
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    required
                    minLength={4}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/60 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs text-white/75">Repetir nueva contraseña</label>
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    required
                    minLength={4}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-amber-400/60 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={changingPw}
                  className="w-full cursor-pointer rounded-xl border border-amber-400/50 bg-amber-400/20 py-2.5 text-xs font-extrabold uppercase tracking-wider text-amber-100 transition hover:bg-amber-400/30 disabled:opacity-50"
                >
                  {changingPw ? 'Actualizando...' : 'Guardar nueva contraseña'}
                </button>
              </form>
            ) : (
              /* SUBMISSIONS VIEWER */
              <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0b1122]/85 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: 'Todos' },
                      { id: 'opinion', label: 'Opiniones' },
                      { id: 'fol', label: 'Consultorio FOL' },
                      { id: 'reto', label: 'Alerta Reto' },
                      { id: 'poll', label: 'Votos' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFilterCat(f.id)}
                        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                          filterCat === f.id
                            ? 'border-cyan-400 bg-cyan-400/20 text-cyan-100'
                            : 'border-white/15 bg-white/5 text-white/70 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={loadSubmissions}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/80 hover:border-cyan-400/40"
                  >
                    <Database className="h-3.5 w-3.5" /> Actualizar
                  </button>
                </div>

                {loadingSubs ? (
                  <p className="py-8 text-center text-xs text-white/60">Cargando envíos...</p>
                ) : filteredSubmissions.length === 0 ? (
                  <p className="py-8 text-center text-xs text-white/60">
                    No hay envíos registrados en esta categoría todavía.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredSubmissions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/35 p-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="rounded-full bg-cyan-400/15 px-2 py-0.5 font-mono font-bold uppercase text-cyan-300">
                              {item.category}
                            </span>
                            <span className="font-semibold text-white">
                              {item.author || 'Anónimo'}
                            </span>
                            <span className="text-white/45">
                              {new Date(item.created_at).toLocaleString('es-ES')}
                            </span>
                          </div>
                          <p className="text-xs text-white/85">{item.content}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteSubmission(item.id)}
                          title="Eliminar envío"
                          className="cursor-pointer rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 transition hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
