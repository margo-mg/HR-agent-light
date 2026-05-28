export const professions = [
  'Java-разработчик',
  'Python-разработчик',
  'QA Automation Engineer (Python)',
  'Frontend-разработчик',
  'Бухгалтер',
  'Product Owner',
  'Project Manager',
  'Менеджер по работе с клиентами',
  'Продавец-кассир / сотрудник торгового зала',
] as const;

export type Profession = (typeof professions)[number];
