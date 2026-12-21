import type { ServiceId } from "./services";

interface Guide {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  service: ServiceId;
  chapters: [id: string, label: string][];
}

export const guides = [
  {
    slug: "first-automation",
    title: "С чего начать автоматизацию бизнеса",
    summary: "Посчитаем, сколько времени сэкономит сбор отчётов и сколько потом уйдёт на исправления.",
    minutes: 2,
    service: "business-automation",
    chapters: [["task", "Выбор задачи"], ["time", "Калькулятор времени"], ["failure", "Проверка сбоев"], ["brief", "Пример задания"]],
  },
  {
    slug: "first-version",
    title: "Что включить в первую версию приложения",
    summary: "Нужен ли личный кабинет, чтобы один раз вызвать замерщика? Проверим на примере салона кухонь.",
    minutes: 2,
    service: "mvp",
    chapters: [["goal", "Цель первой версии"], ["scope", "Выбор функций"], ["trial", "Проверка на практике"], ["decision", "Следующая версия"]],
  },
  {
    slug: "ai-checks",
    title: "Как проверить ИИ-консультанта до запуска",
    summary: "В инструкции три строки. Заметит ли ИИ выходной? Что пообещает, если спросить о продлении хранения?",
    minutes: 2,
    service: "ai",
    chapters: [["rule", "Правило и образец"], ["test", "Проверка ответа"], ["questions", "Набор вопросов"], ["fix", "Поиск ошибки"]],
  },
] as const satisfies readonly Guide[];

export const guidePath = (slug: string) => "/articles/" + slug + "/";
export const guideFor = (service: ServiceId) => guides.find(guide => guide.service === service);

export const profile = "https://habr.com/ru/users/SeeeRgo/articles/";
export const calendarStory = "https://habr.com/ru/articles/1020956/";

// The three Shape Up posts form a series. Keep them in reading order.
export const archive = [
  {
    heading: "Из практики",
    posts: [
      {
        href: calendarStory,
        date: "2026-04-17", minutes: 3,
        title: "Необратимые изменения в мозгу вайбкодера",
        description: "Год работы с ИИ и пара лишних кликов в Google Календаре.",
      },
      {
        href: "https://habr.com/ru/articles/926742/",
        date: "2025-07-14", minutes: 3,
        title: "Вы все еще документируете сваггер спецификации вручную?",
        description: "Как я научил расширение для Chrome собирать описание API из Swagger.",
      },
      {
        href: "https://habr.com/ru/articles/872120/",
        date: "2025-01-09", minutes: 5,
        title: "Индекс галерности и удержание сотрудников",
        description: "Как я проверяю, заинтересована ли компания в сохранении команды.",
      },
    ],
  },
  {
    heading: "Серия о Shape Up",
    posts: [
      {
        href: "https://habr.com/ru/articles/692040/",
        date: "2022-10-07", minutes: 7,
        title: "Мейнстримовый Agile пора выбрасывать на свалку истории!?",
        description: "Чем меня заинтересовал Shape Up и как команда выбирает задачи.",
      },
      {
        href: "https://habr.com/ru/articles/703086/",
        date: "2022-12-02", minutes: 8,
        title: "Поиски баланса в составлении функциональных требований",
        description: "Какие детали я бы оставил на усмотрение разработчика.",
      },
      {
        href: "https://habr.com/ru/articles/709876/",
        date: "2023-03-13", minutes: 8,
        title: "Разработка свободная от ритуалов",
        description: "Успею ли я за 80 часов перенести обработку опросов из таблицы в приложение?",
      },
    ],
  },
];

const fullDate = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});
export const formatDate = (date: string) => fullDate.format(new Date(date)).replace(/\sг\.$/, "");
