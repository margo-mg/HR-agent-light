import type { Profession } from '../data/professions';
import {
  classifyHJavaDeveloperAnswer,
  classifyHScheduleAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  skillTonePrefix,
  type HScheduleTone,
} from './recruiterHClassifier';

export type HJavaDeveloperStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitStack'
  | 'awaitDistributed'
  | 'awaitPerformance'
  | 'awaitSchedule'
  | 'done';

export interface HJavaDeveloperFacts {
  stackAnswer: string;
  distributedAnswer: string;
  performanceAnswer: string;
  schedule: HScheduleTone;
}

export interface HJavaDeveloperMachine {
  step: HJavaDeveloperStep;
  facts: HJavaDeveloperFacts | null;
}

export const createInitialHJavaDeveloperMachine = (): HJavaDeveloperMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildJavaDeveloperClosingSummary = (facts: HJavaDeveloperFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Опыт с технологиями на Java: ${facts.stackAnswer}`,
    `• Опыт разработки распределенных систем и МКС: ${facts.distributedAnswer}`,
    `• Работа с производительностью и оптимизацией: ${facts.performanceAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_STACK =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, с какими технологиями на Java вы работали: Spring Boot, Hibernate, Kafka, PostgreSQL?';

const QUESTION_DISTRIBUTED =
  'Еще уточню: был ли у вас опыт разработки распределенных систем или микросервисной архитектуры? Если да, расскажите, какую часть системы вы разрабатывали.';

const QUESTION_PERFORMANCE =
  'Еще хотел уточнить: приходилось ли вам разбираться с производительностью сервисов или оптимизацией запросов к базе данных?';

const QUESTION_SCHEDULE =
  'Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHJavaDeveloperProfession = (profession: Profession): boolean =>
  profession === 'Java-разработчик';

export const getHJavaDeveloperGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию Java разработчик. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHJavaDeveloperConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь предстоит работать с микросервисной архитектурой и с legacy-сервисами. Подходят ли вам такие условия?';

export const processHJavaDeveloperTurn = (
  machine: HJavaDeveloperMachine,
  userText: string,
): { machine: HJavaDeveloperMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HJavaDeveloperFacts = machine.facts ?? {
    stackAnswer: '',
    distributedAnswer: '',
    performanceAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHJavaDeveloperConditionsFollowUp()],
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
      const tone = classifyHJavaDeveloperAnswer(userText);
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitDistributed', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_DISTRIBUTED)],
        isFinished: false,
      };
    }
    case 'awaitDistributed': {
      facts.distributedAnswer = userText.trim();
      const tone = classifyHJavaDeveloperAnswer(userText);
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitPerformance', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_PERFORMANCE)],
        isFinished: false,
      };
    }
    case 'awaitPerformance': {
      facts.performanceAnswer = userText.trim();
      const tone = classifyHJavaDeveloperAnswer(userText);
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
      const summaryMessage = buildJavaDeveloperClosingSummary(facts);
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
