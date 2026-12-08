import { CONTROL_COORDINATION_PAYLOAD } from './chapters/controlCoordination';
import { GENETICS_VARIATION_PAYLOAD } from './chapters/geneticsVariation';
import { LIFE_PROCESSES_PAYLOAD } from './chapters/lifeProcesses';
import { OUR_ENVIRONMENT_PAYLOAD } from './chapters/ourEnvironment';
import { REPRODUCTION_PAYLOAD } from './chapters/reproduction';
import type { ChapterId, ChapterMeta, Difficulty, Question } from '../types/quiz';
import { CIPHER_KEY, decodeQuestionsPayload } from '../utils/cipher';

export const DIFFICULTIES: Difficulty[] = ['Easy', 'Moderate', 'Difficult'];

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'life-processes',
    number: '01',
    title: 'Life Processes',
    shortTitle: 'Life Processes',
    ncertChapter: 'NCERT Chapter 5',
    description:
      'Photosynthesis, human digestion, aerobic and anaerobic respiration, double circulation, xylem-phloem transport, and nephron excretion.',
    subtopics: ['Nutrition', 'Respiration', 'Transportation', 'Excretion'],
    accentColor: 'emerald',
  },
  {
    id: 'control-and-coordination',
    number: '02',
    title: 'Control and Coordination',
    shortTitle: 'Control & Coordination',
    ncertChapter: 'NCERT Chapter 6',
    description:
      'Neurons, synapses, spinal reflex arcs, fore-brain, cerebellum & medulla, plant tropisms, phytohormones, and human endocrine glands.',
    subtopics: [
      'Nervous System & Reflex Arc',
      'Human Brain',
      'Plant Movements & Hormones',
      'Human Endocrine System',
    ],
    accentColor: 'sky',
  },
  {
    id: 'reproduction',
    number: '03',
    title: 'How Do Organisms Reproduce?',
    shortTitle: 'Reproduction',
    ncertChapter: 'NCERT Chapter 7',
    description:
      'DNA copying, binary fission, budding, vegetative propagation, flowering plant pollination & fertilization, human reproduction, and contraception.',
    subtopics: [
      'Asexual Reproduction & DNA',
      'Sexual Reproduction in Plants',
      'Human Reproductive System',
      'Reproductive Health',
    ],
    accentColor: 'rose',
  },
  {
    id: 'genetics-and-variation',
    number: '04',
    title: 'Genetics and Variation',
    shortTitle: 'Genetics & Variation',
    ncertChapter: 'NCERT Chapter 8 (Heredity)',
    description:
      'Accumulation of variations, Mendel’s monohybrid & dihybrid crosses (3:1 & 9:3:3:1), gene-enzyme expression, and sex determination.',
    subtopics: [
      'Variation & Heredity Basics',
      'Monohybrid Cross',
      'Dihybrid Cross',
      'Sex Determination',
    ],
    accentColor: 'violet',
  },
  {
    id: 'our-environment',
    number: '05',
    title: 'Our Environment',
    shortTitle: 'Our Environment',
    ncertChapter: 'NCERT Chapter 13',
    description:
      'Biotic & abiotic ecosystems, food chains & webs, 10% energy law, biological magnification, stratospheric ozone, and waste management.',
    subtopics: [
      'Ecosystem & Components',
      'Food Chains & 10% Law',
      'Biomagnification & Ozone',
      'Waste Management',
    ],
    accentColor: 'amber',
  },
];

export const CHAPTER_PAYLOADS: Record<ChapterId, string> = {
  'life-processes': LIFE_PROCESSES_PAYLOAD,
  'control-and-coordination': CONTROL_COORDINATION_PAYLOAD,
  reproduction: REPRODUCTION_PAYLOAD,
  'genetics-and-variation': GENETICS_VARIATION_PAYLOAD,
  'our-environment': OUR_ENVIRONMENT_PAYLOAD,
};

const decodedCache: Partial<Record<ChapterId, Question[]>> = {};

export function getChapterMeta(chapterId: ChapterId): ChapterMeta {
  return CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
}

export function getChapterQuestions(chapterId: ChapterId): Question[] {
  if (!decodedCache[chapterId]) {
    decodedCache[chapterId] = decodeQuestionsPayload(
      CHAPTER_PAYLOADS[chapterId],
      CIPHER_KEY
    );
  }
  return decodedCache[chapterId]!;
}

export function getAllQuestions(): Question[] {
  return CHAPTERS.flatMap((c) => getChapterQuestions(c.id));
}

export function getChapterStats(chapterId: ChapterId) {
  const qs = getChapterQuestions(chapterId);
  const byDifficulty: Record<Difficulty, number> = {
    Easy: 0,
    Moderate: 0,
    Difficult: 0,
  };
  const byTopic: Record<string, number> = {};
  let pyqCount = 0;

  for (const q of qs) {
    byDifficulty[q.difficulty] += 1;
    byTopic[q.topic] = (byTopic[q.topic] ?? 0) + 1;
    if (q.pyqYear) pyqCount += 1;
  }

  return {
    total: qs.length,
    pyqCount,
    byDifficulty,
    byTopic,
  };
}

export function getPortalStats() {
  let totalQuestions = 0;
  let totalPyqs = 0;
  for (const c of CHAPTERS) {
    const s = getChapterStats(c.id);
    totalQuestions += s.total;
    totalPyqs += s.pyqCount;
  }
  return {
    totalChapters: CHAPTERS.length,
    totalQuestions,
    totalPyqs,
  };
}

export function filterChapterQuestions(
  chapterId: ChapterId,
  topicFilter: string,
  difficultyFilter: 'All' | Difficulty,
  pyqOnly: boolean
): Question[] {
  return getChapterQuestions(chapterId).filter((q) => {
    const topicMatch = topicFilter === 'All' || q.topic === topicFilter;
    const diffMatch =
      difficultyFilter === 'All' || q.difficulty === difficultyFilter;
    const pyqMatch = !pyqOnly || Boolean(q.pyqYear);
    return topicMatch && diffMatch && pyqMatch;
  });
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
