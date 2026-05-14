import type { Profession } from '../data/professions';
import {
  classifyHFrontendDeveloperAnswer,
  classifyHScheduleAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  skillTonePrefix,
  type HScheduleTone,
} from './recruiterHClassifier';

export type HFrontendDeveloperStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitStack'
  | 'awaitUiPerformance'
  | 'awaitResponsive'
  | 'awaitSchedule'
  | 'done';

export interface HFrontendDeveloperFacts {
  stackAnswer: string;
  uiPerformanceAnswer: string;
  responsiveAnswer: string;
  schedule: HScheduleTone;
}

export interface HFrontendDeveloperMachine {
  step: HFrontendDeveloperStep;
  facts: HFrontendDeveloperFacts | null;
}

export const createInitialHFrontendDeveloperMachine = (): HFrontendDeveloperMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildFrontendDeveloperClosingSummary = (facts: HFrontendDeveloperFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Опыт в технологиях: ${facts.stackAnswer}`,
    `• Опыт в оптимизации производительности: ${facts.uiPerformanceAnswer}`,
    `• Опыт работы с адаптивной версткой и совместимостью: ${facts.responsiveAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_STACK =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, с какими технологиями вы работали: React, Vue, TypeScript, Redux?';

const QUESTION_UI_PERFORMANCE =
  'Еще уточню: приходилось ли вам работать с оптимизацией производительности интерфейса? Если да, приведите, пожалуйста, пример';

const QUESTION_RESPONSIVE =
  'Также хочу уточнить: работали ли вы с адаптивной версткой и кроссбраузерной совместимостью?';

const QUESTION_SCHEDULE =
  'Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHFrontendDeveloperProfession = (profession: Profession): boolean =>
  profession === 'Frontend-разработчик';

export const getHFrontendDeveloperGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию Frontend разработчик. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHFrontendDeveloperConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь продукт с активной разработкой интерфейсов и частыми обновлениями UI. Подходят ли вам такие условия?';

export const processHFrontendDeveloperTurn = (
  machine: HFrontendDeveloperMachine,
  userText: string,
): { machine: HFrontendDeveloperMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HFrontendDeveloperFacts = machine.facts ?? {
    stackAnswer: '',
    uiPerformanceAnswer: '',
    responsiveAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHFrontendDeveloperConditionsFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitStack', facts },
        recruiterTexts: [QUESTION_STACK],
        isFinished: false,
      };
    }
    case 'awaitStack': {
      facts.stackAnswer = userText.trim();
      const tone = classifyHFrontendDeveloperAnswer(userText);
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitUiPerformance', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_UI_PERFORMANCE)],
        isFinished: false,
      };
    }
    case 'awaitUiPerformance': {
      facts.uiPerformanceAnswer = userText.trim();
      const tone = classifyHFrontendDeveloperAnswer(userText);
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitResponsive', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_RESPONSIVE)],
        isFinished: false,
      };
    }
    case 'awaitResponsive': {
      facts.responsiveAnswer = userText.trim();
      const tone = classifyHFrontendDeveloperAnswer(userText);
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitSchedule', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_SCHEDULE)],
        isFinished: false,
      };
    }
    case 'awaitSchedule': {
      const tone = classifyHScheduleAnswer(userText);
      facts.schedule = tone;
      const scheduleAck = scheduleTonePrefix(tone);
      const summaryMessage = buildFrontendDeveloperClosingSummary(facts);
      return {
        machine: { step: 'done', facts },
        recruiterTexts: [scheduleAck, summaryMessage],
        isFinished: true,
      };
    }
    default:
      return { machine, recruiterTexts: [], isFinished: true };
  }
};
