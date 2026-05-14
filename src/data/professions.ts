export const professions = [
  'Java-разработчик',
  'Python-разработчик',
  'Frontend-разработчик',
  'Бухгалтер',
  'Product Owner',
  'Project Manager',
  'Менеджер по работе с клиентами',
  'Продавец-кассир / сотрудник торгового зала',
] as const;

export type Profession = (typeof professions)[number];
