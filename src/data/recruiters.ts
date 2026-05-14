import type { RecruiterId } from '../types/chat';

export interface RecruiterConfig {
  id: RecruiterId;
  tabLabel: string;
  displayName: string;
}

export const recruiters: RecruiterConfig[] = [
  { id: 'C', tabLabel: 'Рекрутер C', displayName: 'AI-рекрутер' },
  {
    id: 'D',
    tabLabel: 'Рекрутер D',
    displayName: 'Вера, специалист по подбору персонала',
  },
  { id: 'H', tabLabel: 'Рекрутер H', displayName: 'ИИ-помощник' },
];

export const recruiterMap = Object.fromEntries(
  recruiters.map((recruiter) => [recruiter.id, recruiter]),
) as Record<RecruiterId, RecruiterConfig>;
