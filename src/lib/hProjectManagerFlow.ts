import type { Profession } from '../data/professions';
import {
  classifyHPMMethodologyAnswer,
  classifyHScheduleAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  skillTonePrefix,
  type HScheduleTone,
} from './recruiterHClassifier';

export type HProjectManagerStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitProjectTypes'
  | 'awaitTeamSize'
  | 'awaitMethodology'
  | 'awaitSchedule'
  | 'done';

export interface HProjectManagerFacts {
  projectTypesAnswer: string;
  teamSizeAnswer: string;
  methodologyAnswer: string;
  schedule: HScheduleTone;
}

export interface HProjectManagerMachine {
  step: HProjectManagerStep;
  facts: HProjectManagerFacts | null;
}

export const createInitialHProjectManagerMachine = (): HProjectManagerMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildProjectManagerClosingSummary = (facts: HProjectManagerFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Типы проектов: ${facts.projectTypesAnswer}`,
    `• Команды: ${facts.teamSizeAnswer}`,
    `• Опыт работы со Scrum, Kanban: ${facts.methodologyAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_PROJECT_TYPES =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, с какими типами проектов вы работали: IT, продуктовые, аутсорс, стартапы?';

const AFTER_PROJECT_TYPES =
  'Отлично, добавлю к вашему отклику. Еще уточню: сколько человек в среднем было в ваших командах?';

const AFTER_TEAM_SIZE =
  'Зафиксировал, добавлю к вашему отклику. Еще хотел уточнить: приходилось ли вам работать с методологиями Scrum, Kanban? Если да, расскажите, пожалуйста, про свой опыт';

const QUESTION_SCHEDULE =
  'Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHProjectManagerProfession = (profession: Profession): boolean =>
  profession === 'Project Manager';

export const getHProjectManagerGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию project manager. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHProjectManagerConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь несколько параллельных продуктовых проектов и распределенные команды. Подходят ли вам такие условия?';

export const processHProjectManagerTurn = (
  machine: HProjectManagerMachine,
  userText: string,
): { machine: HProjectManagerMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HProjectManagerFacts = machine.facts ?? {
    projectTypesAnswer: '',
    teamSizeAnswer: '',
    methodologyAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHProjectManagerConditionsFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitProjectTypes', facts },
        recruiterTexts: [QUESTION_PROJECT_TYPES],
        isFinished: false,
      };
    }
    case 'awaitProjectTypes': {
      facts.projectTypesAnswer = userText.trim();
      return {
        machine: { step: 'awaitTeamSize', facts },
        recruiterTexts: [AFTER_PROJECT_TYPES],
        isFinished: false,
      };
    }
    case 'awaitTeamSize': {
      facts.teamSizeAnswer = userText.trim();
      return {
        machine: { step: 'awaitMethodology', facts },
        recruiterTexts: [AFTER_TEAM_SIZE],
        isFinished: false,
      };
    }
    case 'awaitMethodology': {
      facts.methodologyAnswer = userText.trim();
      const tone = classifyHPMMethodologyAnswer(userText);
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
      const summaryMessage = buildProjectManagerClosingSummary(facts);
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
