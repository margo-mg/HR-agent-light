import type { Profession } from '../data/professions';
import {
  classifyHPythonDeveloperAnswer,
  classifyHScheduleAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  skillTonePrefixClientManager,
  type HScheduleTone,
} from './recruiterHClassifier';

export type HClientManagerStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitBankProducts'
  | 'awaitObjections'
  | 'awaitScript'
  | 'awaitSchedule'
  | 'done';

export interface HClientManagerFacts {
  bankProductsAnswer: string;
  objectionsAnswer: string;
  scriptAnswer: string;
  schedule: HScheduleTone;
}

export interface HClientManagerMachine {
  step: HClientManagerStep;
  facts: HClientManagerFacts | null;
}

export const createInitialHClientManagerMachine = (): HClientManagerMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildClientManagerClosingSummary = (facts: HClientManagerFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Опыт работы с банковскими продуктами: ${facts.bankProductsAnswer}`,
    `• Подход к работе с возражениями: ${facts.objectionsAnswer}`,
    `• Поддержание живого контакта: ${facts.scriptAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_BANK_PRODUCTS =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, был ли у вас опыт работы с банковскими продуктами: кредиты, кредитные карты, вклады или страховые продукты?';

const QUESTION_OBJECTIONS =
  'Еще уточню: расскажите о случае, когда клиент сомневался или отказывался от банковского продукта. Как вы работали с возражениями?';

const AFTER_OBJECTIONS_SCRIPT =
  'Отлично, дополню к вашему отклику. Также хочу уточнить: бывали ли у вас ситуации, когда нужно было строго соблюдать скрипт или регламент продаж, но при этом сохранять живой контакт с клиентом? Как вы с этим справлялись?';

const BEFORE_SCHEDULE =
  'Хорошо, дополню к вашему отклику. Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHClientManagerProfession = (profession: Profession): boolean =>
  profession === 'Менеджер по работе с клиентами';

export const getHClientManagerGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию менеджера по работе с клиентами. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHClientManagerConditionsFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь работа предполагает продажу банковских продуктов — кредитов, дебетовых карт, вкладов и дополнительных услуг для клиентов в офисе банка. Подходят ли вам такие условия?';

export const processHClientManagerTurn = (
  machine: HClientManagerMachine,
  userText: string,
): { machine: HClientManagerMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HClientManagerFacts = machine.facts ?? {
    bankProductsAnswer: '',
    objectionsAnswer: '',
    scriptAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHClientManagerConditionsFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitBankProducts', facts },
        recruiterTexts: [QUESTION_BANK_PRODUCTS],
        isFinished: false,
      };
    }
    case 'awaitBankProducts': {
      facts.bankProductsAnswer = userText.trim();
      const tone = classifyHPythonDeveloperAnswer(userText);
      const prefix = skillTonePrefixClientManager(tone);
      return {
        machine: { step: 'awaitObjections', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_OBJECTIONS)],
        isFinished: false,
      };
    }
    case 'awaitObjections': {
      facts.objectionsAnswer = userText.trim();
      return {
        machine: { step: 'awaitScript', facts },
        recruiterTexts: [AFTER_OBJECTIONS_SCRIPT],
        isFinished: false,
      };
    }
    case 'awaitScript': {
      facts.scriptAnswer = userText.trim();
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
      const summaryMessage = buildClientManagerClosingSummary(facts);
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
