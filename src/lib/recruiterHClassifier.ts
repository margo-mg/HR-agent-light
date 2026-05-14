export type HSkillTone = 'learn' | 'yes' | 'no' | 'default';

export type HScheduleTone = 'yes' | 'no' | 'default';

/** Корни для ветки «готовность к обучению» (приоритет 1) — бухгалтер, продакт и др. */
export const H_LEARNING_ROOT_MARKERS = [
  'быстро уч',
  'обуч',
  'осво',
  'изуч',
  'разбер',
  'адаптир',
  'вник',
  'науч',
] as const;

const learningMarkers = H_LEARNING_ROOT_MARKERS;

const NO_PHRASES = [
  'не владею',
  'опыта нет',
  'не пробовал',
  'не пробовала',
  'не работал',
  'не работала',
  'не знаю',
  'не имею',
];

const SCHEDULE_YES_TOKENS = new Set(['да', 'вполне', 'согласен', 'согласна', 'подходит', 'подойдет', 'подойдёт']);

const SCHEDULE_NO_PHRASES = ['не подходит', 'не подойдет', 'не подойдёт', 'не хочу', 'не готов', 'не готова'];

const tokenize = (raw: string): string[] => {
  const lower = raw.toLowerCase().trim();
  const spaced = lower.replace(/[^a-zа-яё0-9]+/gi, ' ');
  return spaced.split(/\s+/).filter(Boolean);
};

const containsPhrase = (haystack: string, needle: string) =>
  haystack.toLowerCase().includes(needle.toLowerCase());

const hasImejuOpytPhrase = (raw: string) => {
  const s = raw.toLowerCase().replace(/\s+/g, ' ').trim();
  return /\bимею\s+опыт\b/u.test(s) || s.includes('имею опыт');
};

export const classifyHSkillAnswer = (userText: string): HSkillTone => {
  const lower = userText.toLowerCase().trim();
  if (learningMarkers.some((root) => lower.includes(root))) return 'learn';

  const tokens = new Set(tokenize(userText));
  if (tokens.has('да')) return 'yes';
  if (tokens.has('есть')) return 'yes';
  if (hasImejuOpytPhrase(userText)) return 'yes';

  if (tokens.has('нет')) return 'no';
  if (NO_PHRASES.some((p) => containsPhrase(lower, p))) return 'no';

  return 'default';
};

export const classifyHScheduleAnswer = (userText: string): HScheduleTone => {
  const lower = userText.toLowerCase().trim();
  const tokens = tokenize(userText);
  const tokenSet = new Set(tokens);

  if (SCHEDULE_NO_PHRASES.some((p) => containsPhrase(lower, p))) return 'no';
  if (tokenSet.has('нет')) return 'no';

  for (const t of SCHEDULE_YES_TOKENS) {
    if (tokenSet.has(t)) return 'yes';
  }

  return 'default';
};

export const skillTonePrefix = (tone: HSkillTone): string => {
  switch (tone) {
    case 'learn':
      return 'Хорошо, что вы готовы осваивать новые инструменты и подходы — это ценно для роли.';
    case 'yes':
      return 'Добавлю к вашему отклику - такой опыт будет большим преимуществом.';
    case 'no':
      return 'Спасибо, что уточнили, добавлю к вашему отклику.';
    default:
      return 'Добавлю к вашему отклику.';
  }
};

/** Ветка «учёба» — формулировка про сферы (менеджер по работе с клиентами); остальное как в `skillTonePrefix`. */
export const skillTonePrefixClientManager = (tone: HSkillTone): string => {
  if (tone === 'learn') {
    return 'Хорошо, что вы готовы осваивать новые сферы — это ценно для роли.';
  }
  return skillTonePrefix(tone);
};

/** Ветка «учёба» — про навыки (продавец-кассир); остальное как в `skillTonePrefix`. */
export const skillTonePrefixRetailCashier = (tone: HSkillTone): string => {
  if (tone === 'learn') {
    return 'Хорошо, что вы готовы осваивать новые навыки — это ценно для роли.';
  }
  return skillTonePrefix(tone);
};

export const classifyPMVisionAnswer = (userText: string): HSkillTone => {
  const lower = userText.toLowerCase().trim();
  if (H_LEARNING_ROOT_MARKERS.some((root) => lower.includes(root))) return 'learn';

  if (containsPhrase(lower, 'опыт есть')) return 'yes';
  const tokens = new Set(tokenize(userText));
  if (tokens.has('да')) return 'yes';
  if (tokens.has('есть')) return 'yes';
  if (lower.includes('участвовал') || lower.includes('участвовала')) return 'yes';

  if (tokens.has('нет')) return 'no';
  if (NO_PHRASES.some((p) => containsPhrase(lower, p))) return 'no';

  return 'default';
};

const PM_METHODOLOGY_EXPLICIT_LEARN = [
  'научусь',
  'быстро освою',
  'легко осваиваю',
  'быстро учусь',
] as const;

/** Ответ про Scrum/Kanban (рекрутер H, project manager): сначала готовность учиться, затем да/нет. */
export const classifyHPMMethodologyAnswer = (userText: string): HSkillTone => {
  const lower = userText.toLowerCase().trim();
  if (PM_METHODOLOGY_EXPLICIT_LEARN.some((p) => lower.includes(p))) return 'learn';
  if (learningMarkers.some((root) => lower.includes(root))) return 'learn';

  if (containsPhrase(lower, 'опыт есть')) return 'yes';
  const tokens = new Set(tokenize(userText));
  if (tokens.has('да')) return 'yes';
  if (tokens.has('есть')) return 'yes';
  if (hasImejuOpytPhrase(userText)) return 'yes';
  if (lower.includes('участвовал') || lower.includes('участвовала')) return 'yes';

  if (tokens.has('нет')) return 'no';
  if (NO_PHRASES.some((p) => containsPhrase(lower, p))) return 'no';

  return 'default';
};

/** Те же правила, что для ответа про Scrum/Kanban (рекрутер H, PM) и про стек Java (Java-разработчик). */
export const classifyHJavaDeveloperAnswer = classifyHPMMethodologyAnswer;

/** Ответы про БД и Docker (рекрутер H, Python): «приходилось» → да; «не приходилось» → нет. */
export const classifyHPythonDeveloperAnswer = (userText: string): HSkillTone => {
  const lower = userText.toLowerCase().trim();
  if (PM_METHODOLOGY_EXPLICIT_LEARN.some((p) => lower.includes(p))) return 'learn';
  if (learningMarkers.some((root) => lower.includes(root))) return 'learn';

  if (containsPhrase(lower, 'не приходилось')) return 'no';

  const tokens = new Set(tokenize(userText));
  if (tokens.has('нет')) return 'no';
  if (NO_PHRASES.some((p) => containsPhrase(lower, p))) return 'no';

  if (containsPhrase(lower, 'приходилось')) return 'yes';
  if (containsPhrase(lower, 'опыт есть')) return 'yes';
  if (tokens.has('да')) return 'yes';
  if (tokens.has('есть')) return 'yes';
  if (hasImejuOpytPhrase(userText)) return 'yes';
  if (lower.includes('участвовал') || lower.includes('участвовала')) return 'yes';

  return 'default';
};

/** Те же правила, что для ответов Python (БД, Docker) и Frontend. */
export const classifyHFrontendDeveloperAnswer = classifyHPythonDeveloperAnswer;

/** Те же формулировки, что и в `skillTonePrefix` (сценарии H: бухгалтер и product owner). */
export const pmVisionTonePrefix = (tone: HSkillTone): string => skillTonePrefix(tone);

export const scheduleTonePrefix = (tone: HScheduleTone): string => {
  switch (tone) {
    case 'yes':
      return 'Добавлю к вашему ответу, что график вам подходит.';
    case 'no':
      return 'Зафиксировал, передам работодателю.';
    default:
      return 'Добавлю к вашему отклику.';
  }
};

/** Строка про график в итоговом саммари рекрутера H (не «да» ⇒ вариант для уточнения с работодателем). */
export const scheduleOutcomeSummaryLine = (tone: HScheduleTone): string =>
  tone === 'yes'
    ? 'Кандидату подходит график компании.'
    : 'У кандидата иные пожелания по графику, требуется обсудить напрямую.';

export const H_TRANSFER_TO_EMPLOYER_CLOSING =
  'Передам ваши ответы представителю работодателя, он свяжется с вами напрямую - сможете обсудить детали и задать вопросы.';
