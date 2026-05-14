import type { Profession } from '../data/professions';
import {
  classifyHPythonDeveloperAnswer,
  classifyHScheduleAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  skillTonePrefix,
  type HScheduleTone,
} from './recruiterHClassifier';

export type HPythonDeveloperStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitDirections'
  | 'awaitDatabase'
  | 'awaitDocker'
  | 'awaitSchedule'
  | 'done';

export interface HPythonDeveloperFacts {
  directionsAnswer: string;
  databaseAnswer: string;
  dockerAnswer: string;
  schedule: HScheduleTone;
}

export interface HPythonDeveloperMachine {
  step: HPythonDeveloperStep;
  facts: HPythonDeveloperFacts | null;
}

export const createInitialHPythonDeveloperMachine = (): HPythonDeveloperMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildPythonDeveloperClosingSummary = (facts: HPythonDeveloperFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Опыт в Python-разработке: ${facts.directionsAnswer}`,
    `• Опыт работы с базами данных: ${facts.databaseAnswer}`,
    `• Опыт работы с Docker: ${facts.dockerAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_DIRECTIONS =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, с какими направлениями Python-разработки вы работали: backend (Django/FastAPI), автоматизация, парсинг, API-интеграции?';

const AFTER_DIRECTIONS =
  'Хорошо, дополню в ваш отклик. Еще уточню: приходилось ли вам работать с базами данных (PostgreSQL, MySQL) и писать сложные запросы? Если да, приведите, пожалуйста, пример';

const QUESTION_DOCKER =
  'Еще хотел уточнить: использовали ли вы Docker в своих проектах? Если да, для чего именно?';

const QUESTION_SCHEDULE =
  'Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHPythonDeveloperProfession = (profession: Profession): boolean =>
  profession === 'Python-разработчик';

export const getHPythonDeveloperGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию Python разработчик. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHPythonDeveloperConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь задачи связаны с backend-разработкой, автоматизацией процессов и интеграциями сервисов. Подходят ли вам такие задачи?';

export const processHPythonDeveloperTurn = (
  machine: HPythonDeveloperMachine,
  userText: string,
): { machine: HPythonDeveloperMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HPythonDeveloperFacts = machine.facts ?? {
    directionsAnswer: '',
    databaseAnswer: '',
    dockerAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHPythonDeveloperConditionsFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitDirections', facts },
        recruiterTexts: [QUESTION_DIRECTIONS],
        isFinished: false,
      };
    }
    case 'awaitDirections': {
      facts.directionsAnswer = userText.trim();
      return {
        machine: { step: 'awaitDatabase', facts },
        recruiterTexts: [AFTER_DIRECTIONS],
        isFinished: false,
      };
    }
    case 'awaitDatabase': {
      facts.databaseAnswer = userText.trim();
      const tone = classifyHPythonDeveloperAnswer(userText);
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitDocker', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_DOCKER)],
        isFinished: false,
      };
    }
    case 'awaitDocker': {
      facts.dockerAnswer = userText.trim();
      const tone = classifyHPythonDeveloperAnswer(userText);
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
      const summaryMessage = buildPythonDeveloperClosingSummary(facts);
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
