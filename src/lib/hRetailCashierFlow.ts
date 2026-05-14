import type { Profession } from '../data/professions';
import {
  classifyHPythonDeveloperAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  skillTonePrefixRetailCashier,
} from './recruiterHClassifier';

export type HRetailCashierStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitHighLoad'
  | 'awaitUnhappyCustomers'
  | 'awaitTeamFormat'
  | 'awaitScheduleComfort'
  | 'done';

export interface HRetailCashierFacts {
  highLoadAnswer: string;
  unhappyCustomersAnswer: string;
  teamFormatAnswer: string;
  scheduleComfortAnswer: string;
}

export interface HRetailCashierMachine {
  step: HRetailCashierStep;
  facts: HRetailCashierFacts | null;
}

export const createInitialHRetailCashierMachine = (): HRetailCashierMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const formatTeamPreferenceSummaryLine = (raw: string): string => {
  const t = raw.toLowerCase().trim();
  const solo =
    t.includes('самостоятельно') ||
    t.includes('самостоятельн') ||
    t.includes('на участке') ||
    /\bсам\b/u.test(t) ||
    t.includes('один ');
  const team =
    t.includes('команд') || t.includes('вместе') || t.includes('коллектив');
  if (solo && !team) {
    return 'Кандидат предпочитает работать самостоятельно на участке.';
  }
  if (team && !solo) {
    return 'Кандидат предпочитает работать в команде.';
  }
  if (solo && team) {
    return 'Кандидат уточняет предпочтения по формату работы (команда и/или самостоятельно на участке).';
  }
  return `Предпочтения по формату работы: ${raw.trim()}`;
};

const buildRetailCashierClosingSummary = (facts: HRetailCashierFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Опыт работы в условиях высокой нагрузки: ${facts.highLoadAnswer}`,
    `• Работа с недовольными покупателями: ${facts.unhappyCustomersAnswer}`,
    `• ${formatTeamPreferenceSummaryLine(facts.teamFormatAnswer)}`,
    `• Предпочтительный график работы - ${facts.scheduleComfortAnswer}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_HIGH_LOAD =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, был ли опыт работы в условиях высокой нагрузки и очередей?';

const QUESTION_UNHAPPY =
  'Еще уточню: как вы обычно реагируете в ситуациях с недовольными покупателями?';

const AFTER_UNHAPPY_TEAM =
  'Хорошо, дополню к вашему отклику. Также хочу уточнить: как вам комфортнее работать — в команде или самостоятельно на участке?';

const QUESTION_SCHEDULE_COMFORT =
  'Хотел бы уточнить, какой график работы для вас наиболее комфортен?';

export const isHRetailCashierProfession = (profession: Profession): boolean =>
  profession === 'Продавец-кассир / сотрудник торгового зала';

export const getHRetailCashierGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию продавец-кассир. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHRetailCashierConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь работа связана с обслуживанием покупателей, кассой и выкладкой товара. Подходят ли вам такие условия?';

export const processHRetailCashierTurn = (
  machine: HRetailCashierMachine,
  userText: string,
): { machine: HRetailCashierMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HRetailCashierFacts = machine.facts ?? {
    highLoadAnswer: '',
    unhappyCustomersAnswer: '',
    teamFormatAnswer: '',
    scheduleComfortAnswer: '',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHRetailCashierConditionsFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitHighLoad', facts },
        recruiterTexts: [QUESTION_HIGH_LOAD],
        isFinished: false,
      };
    }
    case 'awaitHighLoad': {
      facts.highLoadAnswer = userText.trim();
      const tone = classifyHPythonDeveloperAnswer(userText);
      const prefix = skillTonePrefixRetailCashier(tone);
      return {
        machine: { step: 'awaitUnhappyCustomers', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_UNHAPPY)],
        isFinished: false,
      };
    }
    case 'awaitUnhappyCustomers': {
      facts.unhappyCustomersAnswer = userText.trim();
      return {
        machine: { step: 'awaitTeamFormat', facts },
        recruiterTexts: [AFTER_UNHAPPY_TEAM],
        isFinished: false,
      };
    }
    case 'awaitTeamFormat': {
      facts.teamFormatAnswer = userText.trim();
      const tone = classifyHPythonDeveloperAnswer(userText);
      const prefix = skillTonePrefixRetailCashier(tone);
      return {
        machine: { step: 'awaitScheduleComfort', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_SCHEDULE_COMFORT)],
        isFinished: false,
      };
    }
    case 'awaitScheduleComfort': {
      facts.scheduleComfortAnswer = userText.trim();
      const summaryMessage = buildRetailCashierClosingSummary(facts);
      return {
        machine: { step: 'done', facts },
        recruiterTexts: [summaryMessage],
        isFinished: true,
      };
    }
    default:
      return { machine, recruiterTexts: [], isFinished: true };
  }
};
