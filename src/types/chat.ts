export type RecruiterId = 'C' | 'D' | 'H';

export type SenderRole = 'recruiter' | 'user';

export interface ChatMessage {
  id: string;
  recruiterId: RecruiterId;
  sender: SenderRole;
  author: string;
  text: string;
  sentAt: number;
  elapsedFromStartMs: number;
}

export interface ChatRating {
  comfort: number;
  continuation: number;
  humanLike: number;
}

import type { HAccountantMachine } from '../lib/hAccountantFlow';
import type { HClientManagerMachine } from '../lib/hClientManagerFlow';
import type { HFrontendDeveloperMachine } from '../lib/hFrontendDeveloperFlow';
import type { HJavaDeveloperMachine } from '../lib/hJavaDeveloperFlow';
import type { HProductOwnerMachine } from '../lib/hProductOwnerFlow';
import type { HProjectManagerMachine } from '../lib/hProjectManagerFlow';
import type { HPythonDeveloperMachine } from '../lib/hPythonDeveloperFlow';
import type { HRetailCashierMachine } from '../lib/hRetailCashierFlow';

export interface ChatSession {
  recruiterId: RecruiterId;
  startedAt: number | null;
  messages: ChatMessage[];
  currentQuestionIndex: number;
  isFinished: boolean;
  rating: ChatRating | null;
  /** Состояние сценария рекрутера H для профессии «Бухгалтер» */
  hAccountantMachine?: HAccountantMachine | null;
  /** Состояние сценария рекрутера H для профессии «Product Owner» (вакансия product manager) */
  hProductOwnerMachine?: HProductOwnerMachine | null;
  /** Состояние сценария рекрутера H для профессии «Project Manager» */
  hProjectManagerMachine?: HProjectManagerMachine | null;
  /** Состояние сценария рекрутера H для профессии «Java-разработчик» */
  hJavaDeveloperMachine?: HJavaDeveloperMachine | null;
  /** Состояние сценария рекрутера H для профессии «Python-разработчик» */
  hPythonDeveloperMachine?: HPythonDeveloperMachine | null;
  /** Состояние сценария рекрутера H для профессии «Frontend-разработчик» */
  hFrontendDeveloperMachine?: HFrontendDeveloperMachine | null;
  /** Состояние сценария рекрутера H для профессии «Менеджер по работе с клиентами» */
  hClientManagerMachine?: HClientManagerMachine | null;
  /** Состояние сценария рекрутера H для профессии «Продавец-кассир / сотрудник торгового зала» */
  hRetailCashierMachine?: HRetailCashierMachine | null;
}
