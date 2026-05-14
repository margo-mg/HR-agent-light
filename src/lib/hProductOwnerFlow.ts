import type { Profession } from '../data/professions';
import {
  classifyHScheduleAnswer,
  classifyPMVisionAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  pmVisionTonePrefix,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  type HScheduleTone,
} from './recruiterHClassifier';

export type HProductOwnerStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitBacklog'
  | 'awaitVision'
  | 'awaitHypotheses'
  | 'awaitSchedule'
  | 'done';

export interface HProductOwnerFacts {
  backlogAnswer: string;
  visionAnswer: string;
  hypothesesAnswer: string;
  schedule: HScheduleTone;
}

export interface HProductOwnerMachine {
  step: HProductOwnerStep;
  facts: HProductOwnerFacts | null;
}

export const createInitialHProductOwnerMachine = (): HProductOwnerMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildProductOwnerClosingSummary = (facts: HProductOwnerFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Подход к приоритизации задач: ${facts.backlogAnswer}`,
    `• Опыт подготовки стратегии: ${facts.visionAnswer}`,
    `• Опыт в формировании и проверке гипотез: ${facts.hypothesesAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_BACKLOG =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, какие методы приоритизации задач в бэклоге Вы обычно применяете?';

const AFTER_BACKLOG =
  'Отлично, добавлю к вашему отклику. Еще уточню: Есть ли у вас опыт в формировании видения и стратегии развития продуктов? Если да - расскажите, пожалуйста, в каком объеме вы участвовали в подготовке стратегии';

const QUESTION_HYPOTHESES =
  'Еще хотел уточнить: опишите, пожалуйста, свой опыт в формировании и проверке гипотез при разработке продуктов?';

const BEFORE_SCHEDULE =
  'Хорошо, добавлю к вашему отклику. Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHProductOwnerProfession = (profession: Profession): boolean =>
  profession === 'Product Owner';

export const getHProductOwnerGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию product manager. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHProductOwnerConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь предстоит работать со зрелым продуктом для b2c аудитории. Вам предстоит формировать единый подход к взаимодействию пользователей с продуктами, устранять барьеры, управлять продуктовым бэклогом и проводить исследования вместе с командой. Подходят ли вам такие условия?';

export const processHProductOwnerTurn = (
  machine: HProductOwnerMachine,
  userText: string,
): { machine: HProductOwnerMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HProductOwnerFacts = machine.facts ?? {
    backlogAnswer: '',
    visionAnswer: '',
    hypothesesAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHProductOwnerConditionsFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitBacklog', facts },
        recruiterTexts: [QUESTION_BACKLOG],
        isFinished: false,
      };
    }
    case 'awaitBacklog': {
      facts.backlogAnswer = userText.trim();
      return {
        machine: { step: 'awaitVision', facts },
        recruiterTexts: [AFTER_BACKLOG],
        isFinished: false,
      };
    }
    case 'awaitVision': {
      const tone = classifyPMVisionAnswer(userText);
      facts.visionAnswer = userText.trim();
      const prefix = pmVisionTonePrefix(tone);
      return {
        machine: { step: 'awaitHypotheses', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_HYPOTHESES)],
        isFinished: false,
      };
    }
    case 'awaitHypotheses': {
      facts.hypothesesAnswer = userText.trim();
      return {
        machine: { step: 'awaitSchedule', facts },
        recruiterTexts: [BEFORE_SCHEDULE],
        isFinished: false,
      };
    }
    case 'awaitSchedule': {
      const tone = classifyHScheduleAnswer(userText);
      facts.schedule = tone;
      const scheduleAck = scheduleTonePrefix(tone);
      const summaryMessage = buildProductOwnerClosingSummary(facts);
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
