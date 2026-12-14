export interface ErasmusDestination {
  id: string;
  name: string;
  flag: string;
  coords: [number, number];
  clinic: string;
  specialty: string;
}

export const TENERIFE_COORDS: [number, number] = [28.4636, -16.2518];

export const ERASMUS_DESTINATIONS: ErasmusDestination[] = [
  {
    id: 'madrid',
    name: 'Madrid',
    flag: '🇪🇸',
    coords: [40.4168, -3.7038],
    clinic: 'Hospital Universitario La Paz',
    specialty: 'Diagnóstico Clínico & Bioquímica',
  },
  {
    id: 'paris',
    name: 'París',
    flag: '🇫🇷',
    coords: [48.8566, 2.3522],
    clinic: 'Institut Pasteur · Centro Asociado',
    specialty: 'Microbiología e Inmunología',
  },
  {
    id: 'berlin',
    name: 'Berlín',
    flag: '🇩🇪',
    coords: [52.52, 13.405],
    clinic: 'Charité Universitätsmedizin',
    specialty: 'Biotecnología & Prótesis Digital',
  },
  {
    id: 'roma',
    name: 'Roma',
    flag: '🇮🇹',
    coords: [41.9028, 12.4964],
    clinic: 'Policlinico Gemelli',
    specialty: 'Atención Sociosanitaria Avanzada',
  },
  {
    id: 'dublin',
    name: 'Dublín',
    flag: '🇮🇪',
    coords: [53.3498, -6.2603],
    clinic: 'Clínica Internacional Trinity',
    specialty: 'Innovación Sanitaria & CAD/CAM',
  },
];

export interface StorySlide {
  caption: string;
  detail: string;
  accent: string;
  badge: string;
  imageUrl?: string;
}

export interface StoryGroup {
  id: string;
  code: string;
  title: string;
  summary: string;
  gradient: string;
  slides: StorySlide[];
}

export const REBOBINA_STORIES: StoryGroup[] = [
  {
    id: 'es',
    code: 'ES',
    title: 'Evento Social',
    summary: 'Resumen de la gala de bienvenida y jornadas de convivencia en el CIFP Los Gladiolos.',
    gradient: 'from-cyan-400 via-sky-500 to-purple-500',
    slides: [
      {
        caption: '1/2 · Gala de bienvenida en el salón de actos',
        detail: 'Más de 200 estudiantes de Sanidad y Servicios Socioculturales conectados en la apertura del curso.',
        accent: '#00f3ff',
        badge: 'COMUNIDAD GLADIOLOS',
      },
      {
        caption: '2/2 · Equipo de alumnado participante',
        detail: 'Dinámicas de cohesión, mentoría entre cursos y presentación de proyectos intermodulares.',
        accent: '#bc13fe',
        badge: 'CONVIVENCIA',
      },
    ],
  },
  {
    id: 'pr',
    code: 'PR',
    title: 'Prácticas',
    summary: 'Nuevos convenios con hospitales y laboratorios europeos.',
    gradient: 'from-purple-500 via-fuchsia-500 to-amber-400',
    slides: [
      {
        caption: '1/2 · Estancia en laboratorio clínico',
        detail: 'Rotación real en análisis hematológicos, microbiología y control de calidad.',
        accent: '#bc13fe',
        badge: 'FCT & DUAL',
      },
      {
        caption: '2/2 · Simulación hospitalaria',
        detail: 'Entrenamiento con protocolos reales de urgencias y atención centrada en la persona.',
        accent: '#00f3ff',
        badge: 'EUROPA',
      },
    ],
  },
  {
    id: 'in',
    code: 'IN',
    title: 'Innovación',
    summary: 'El laboratorio estrena nueva maquinaria de impresión 3D y bioingeniería.',
    gradient: 'from-emerald-400 via-cyan-400 to-blue-500',
    slides: [
      {
        caption: '1/2 · Impresora 3D biomédica en acción',
        detail: 'Fabricación aditiva de alta precisión para modelos anatómicos y férulas digitales.',
        accent: '#39ff14',
        badge: 'LAB 3D',
      },
      {
        caption: '2/2 · Prototipos diseñados por el alumnado',
        detail: 'De la idea al modelo físico en una sola sesión de diseño CAD/CAM.',
        accent: '#00f3ff',
        badge: 'BIOINGENIERÍA',
      },
    ],
  },
];

export interface OpinionItem {
  id: string;
  type: 'book' | 'movie';
  author: string;
  text: string;
}

export const INITIAL_OPINIONS: OpinionItem[] = [
  {
    id: 'init-1',
    type: 'book',
    author: 'Laura (2º Lab)',
    text: 'Muy recomendable para entender la genética moderna.',
  },
];

export interface TriptychContent {
  headerTitle: string;
  headerSubtitle: string;
  gateSubtitle: string;
  pulso: {
    intro: string;
    timeline: Array<{ era: string; text: string }>;
    tallerCopy: string;
    realidadText: string;
    pdfUrl?: string;
  };
  brujula: {
    interviewTitle: string;
    interviewQuote: string;
    pollQuestion: string;
    pollOptionA: string;
    pollOptionB: string;
  };
  botiquin: {
    videoLabel: string;
    videoUrl?: string;
    softSkill: string;
    prospecto: string;
    indicaciones: string;
    audioLabel: string;
    audioUrl?: string;
    testQuestion: string;
  };
  magma: {
    intro: string;
    bookText: string;
    bookCoverUrl?: string;
    movieText: string;
    movieUrl?: string;
  };
  oxigeno: {
    sosTitle: string;
    sosSubtitle: string;
    sosAudioUrl?: string;
    hackCopy: string;
    spotifyLabel: string;
    spotifyUrl?: string;
  };
  alerta: {
    subtitle: string;
    modalMessage: string;
  };
  rebobina: {
    stories: StoryGroup[];
  };
  fol: {
    email: string;
    description: string;
  };
}

export const DEFAULT_TRIPTYCH_CONTENT: TriptychContent = {
  headerTitle: 'RE-EVOLUCIÓN',
  headerSubtitle: 'Plataforma de Comunicación Interactiva',
  gateSubtitle: 'Plataforma de Comunicación Interactiva del CIFP Los Gladiolos',
  pulso: {
    intro: '¿Cómo sobrevivieron? Explora los orígenes sorprendentes de cada profesión.',
    timeline: [
      { era: 'S. XVIII:', text: 'Inicios del laboratorio.' },
      { era: 'S. XIX:', text: 'Descubrimiento de la asepsia.' },
      { era: 'S. XX:', text: 'Revolución tecnológica.' },
    ],
    tallerCopy: 'Cuando tu oficio era magia, guerra o brujería.',
    realidadText: '¡REALIDAD: La sanidad es el motor del futuro!',
    pdfUrl: '',
  },
  brujula: {
    interviewTitle: 'Entrevista Exclusiva · Cantera Gladiolos',
    interviewQuote: '"El camino hacia el éxito laboral" — Ex Alumno 2024',
    pollQuestion: '¿Quién será el protagonista el mes que viene?',
    pollOptionA: 'Expertos Clínicos',
    pollOptionB: 'Innovadores Sociales',
  },
  botiquin: {
    videoLabel: '▶ [Píldora Vídeo: Trucos Productividad]',
    videoUrl: '',
    softSkill: 'Empatía',
    prospecto: 'Vía de administración: Cerebro',
    indicaciones: 'Mayor empleabilidad, menos dramas.',
    audioLabel: 'Toca la ampolla para escuchar el caso real (30s)',
    audioUrl: '',
    testQuestion: '¿Qué haces si un compañero te critica injustamente?',
  },
  magma: {
    intro: 'Recomendaciones vinculadas a cada familia profesional:',
    bookText: '“El gen: una historia íntima” — Genética, ética y laboratorio clínico.',
    bookCoverUrl: '',
    movieText: '“Gattaca” — Bioética, superación y futuro profesional.',
    movieUrl: '',
  },
  oxigeno: {
    sosTitle: 'SOS Exámenes',
    sosSubtitle: '🎧 Escuchar Kit de Supervivencia',
    sosAudioUrl: '',
    hackCopy: 'Envía tu truco y gana el próximo número.',
    spotifyLabel: 'Rincón de Desconexión (Spotify)',
    spotifyUrl: '',
  },
  alerta: {
    subtitle: 'Enigma técnico del mes',
    modalMessage:
      '¡Reto aceptado! Resuelve el enigma técnico del mes antes de que el cronómetro llegue a 00:00.',
  },
  rebobina: {
    stories: REBOBINA_STORIES,
  },
  fol: {
    email: 'fol@centro.edu',
    description: 'Buzón anónimo de dudas laborales',
  },
};

export function mergeTriptychContent(
  remote: Partial<TriptychContent> | null | undefined
): TriptychContent {
  if (!remote) return DEFAULT_TRIPTYCH_CONTENT;
  return {
    ...DEFAULT_TRIPTYCH_CONTENT,
    ...remote,
    pulso: { ...DEFAULT_TRIPTYCH_CONTENT.pulso, ...(remote.pulso || {}) },
    brujula: { ...DEFAULT_TRIPTYCH_CONTENT.brujula, ...(remote.brujula || {}) },
    botiquin: { ...DEFAULT_TRIPTYCH_CONTENT.botiquin, ...(remote.botiquin || {}) },
    magma: { ...DEFAULT_TRIPTYCH_CONTENT.magma, ...(remote.magma || {}) },
    oxigeno: { ...DEFAULT_TRIPTYCH_CONTENT.oxigeno, ...(remote.oxigeno || {}) },
    alerta: { ...DEFAULT_TRIPTYCH_CONTENT.alerta, ...(remote.alerta || {}) },
    rebobina: {
      stories:
        remote.rebobina?.stories && remote.rebobina.stories.length > 0
          ? remote.rebobina.stories
          : DEFAULT_TRIPTYCH_CONTENT.rebobina.stories,
    },
    fol: { ...DEFAULT_TRIPTYCH_CONTENT.fol, ...(remote.fol || {}) },
  };
}
