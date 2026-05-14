import type { ChatRating } from '../types/chat';

export const ratingQuestions = [
  {
    key: 'comfort' as const,
    label: 'Насколько вам было комфортно общаться с рекрутером?',
  },
  {
    key: 'continuation' as const,
    label: 'Насколько вам хотелось продолжать разговор с этим рекрутером?',
  },
  {
    key: 'humanLike' as const,
    label: 'Насколько “человечным” был рекрутер?',
  },
] satisfies ReadonlyArray<{ key: keyof ChatRating; label: string }>;
