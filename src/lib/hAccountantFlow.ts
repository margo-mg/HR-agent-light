import type { Profession } from '../data/professions';
import {
  classifyHScheduleAnswer,
  classifyHSkillAnswer,
  H_TRANSFER_TO_EMPLOYER_CLOSING,
  scheduleOutcomeSummaryLine,
  scheduleTonePrefix,
  skillTonePrefix,
  type HScheduleTone,
  type HSkillTone,
} from './recruiterHClassifier';

export type HAccountantStep =
  | 'awaitActual'
  | 'awaitConditions'
  | 'awaitEdo'
  | 'awaitOneC'
  | 'awaitMarketplace'
  | 'awaitSchedule'
  | 'done';

export interface HAccountantFacts {
  edo: HSkillTone;
  oneC: HSkillTone;
  marketplace: HSkillTone;
  edoAnswer: string;
  oneCAnswer: string;
  marketplaceAnswer: string;
  schedule: HScheduleTone;
}

export interface HAccountantMachine {
  step: HAccountantStep;
  facts: HAccountantFacts | null;
}

export const createInitialHAccountantMachine = (): HAccountantMachine => ({
  step: 'awaitActual',
  facts: null,
});

const joinPrefix = (prefix: string, body: string) =>
  `${prefix} ${body}`.replace(/\s+/g, ' ').trim();

const buildAccountantClosingSummary = (facts: HAccountantFacts): string =>
  [
    'Спасибо, все записал!',
    '',
    'В разговоре со мной кандидат поделился:',
    `• Опыт работы с Контур-Диадок, СБИС: ${facts.edoAnswer}`,
    `• Опыт работы с 1С:Комплексная автоматизация: ${facts.oneCAnswer}`,
    `• Опыт работы с Ozon, Wildberries или Яндекс.Маркет: ${facts.marketplaceAnswer}`,
    `• ${scheduleOutcomeSummaryLine(facts.schedule)}`,
    '',
    H_TRANSFER_TO_EMPLOYER_CLOSING,
  ].join('\n');

const QUESTION_EDO =
  'Чтобы работодатель мог лучше оценить ваш опыт, задам несколько вопросов. Это вопросы от самого работодателя и те, что я сформулировал, опираясь на ваше резюме. Все решения о подборе персонала примет работодатель, я только передам ему ваши ответы. Расскажите, пожалуйста, с какими системами электронного документооборота вы работали: был ли опыт с Контур-Диадок, СБИС?';

const QUESTION_ONE_C =
  'Еще уточню: приходилось ли вам работать с 1С:Комплексная автоматизация? Если да - расскажите, пожалуйста, в каком объеме';

const QUESTION_MARKETPLACE =
  'Еще хотел уточнить: был ли у вас опыт работы с маркетплейсами, такими как Ozon, Wildberries или Яндекс.Маркет? Если да, расскажите, пожалуйста, чем именно занимались';

const QUESTION_SCHEDULE =
  'Хотел бы уточнить, для вас комфортен график, где 4 дня в неделю работа в офисе, а один день - удаленно?';

export const isHAccountantProfession = (profession: Profession): boolean =>
  profession === 'Бухгалтер';

export const getHAccountantGreeting = (name: string) =>
  `Здравствуйте, ${name}!\n\nЯ представляю компанию N. Вы откликнулись на вакансию бухгалтера. Подскажите, пожалуйста, ваш отклик актуален?`;

export const getHAccountantFirstFollowUp = () =>
  'Рад, что вакансия все еще вам интересна. Дополню, здесь предстоит вести учет сразу 7 компаний (ИП и ООО на разных системах налогообложения). Задачи будут разнообразные - от обработки первички и клиент-банка до расчета заработной платы. Подходят ли вам такие условия?';

export const processHAccountantTurn = (
  machine: HAccountantMachine,
  userText: string,
): { machine: HAccountantMachine; recruiterTexts: string[]; isFinished: boolean } => {
  const facts: HAccountantFacts = machine.facts ?? {
    edo: 'default',
    oneC: 'default',
    marketplace: 'default',
    edoAnswer: '',
    oneCAnswer: '',
    marketplaceAnswer: '',
    schedule: 'default',
  };

  switch (machine.step) {
    case 'awaitActual': {
      return {
        machine: { step: 'awaitConditions', facts },
        recruiterTexts: [getHAccountantFirstFollowUp()],
        isFinished: false,
      };
    }
    case 'awaitConditions': {
      return {
        machine: { step: 'awaitEdo', facts },
        recruiterTexts: [QUESTION_EDO],
        isFinished: false,
      };
    }
    case 'awaitEdo': {
      const tone = classifyHSkillAnswer(userText);
      facts.edo = tone;
      facts.edoAnswer = userText.trim();
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitOneC', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_ONE_C)],
        isFinished: false,
      };
    }
    case 'awaitOneC': {
      const tone = classifyHSkillAnswer(userText);
      facts.oneC = tone;
      facts.oneCAnswer = userText.trim();
      const prefix = skillTonePrefix(tone);
      return {
        machine: { step: 'awaitMarketplace', facts },
        recruiterTexts: [joinPrefix(prefix, QUESTION_MARKETPLACE)],
        isFinished: false,
      };
    }
    case 'awaitMarketplace': {
      const tone = classifyHSkillAnswer(userText);
      facts.marketplace = tone;
      facts.marketplaceAnswer = userText.trim();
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
      const summaryMessage = buildAccountantClosingSummary(facts);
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
