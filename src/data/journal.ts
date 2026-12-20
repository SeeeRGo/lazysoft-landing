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
    summary: "На примере утренних отчётов разберём, какие шаги поручить программе. В калькуляторе можно посчитать, сколько времени освободится за неделю.",
    minutes: 3,
    service: "business-automation",
    chapters: [["task", "Выбор задачи"], ["time", "Калькулятор времени"], ["failure", "Проверка сбоев"], ["brief", "Пример задания"]],
  },
  {
    slug: "first-version",
    title: "Что включить в первую версию приложения",
    summary: "Нужны ли личный кабинет и календарь, чтобы записаться на замер кухни? Меняем цель первой версии и смотрим, как меняется список функций.",
    minutes: 3,
    service: "mvp",
    chapters: [["goal", "Цель первой версии"], ["scope", "Выбор функций"], ["trial", "Проверка на практике"], ["decision", "Следующая версия"]],
  },
  {
    slug: "ai-checks",
    title: "Как проверить ИИ-консультанта до запуска",
    summary: "Условия выдачи заказа занимают три строки. Проверим, заметит ли консультант выходной и что ответит, если в инструкции нет нужного правила.",
    minutes: 3,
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
        description: "Что изменилось за год работы с ИИ и при чём тут лишние клики в Google Календаре.",
      },
      {
        href: "https://habr.com/ru/articles/926742/",
        date: "2025-07-14", minutes: 3,
        title: "Вы все еще документируете сваггер спецификации вручную?",
        description: "Как я сделал расширение для Chrome, которое собирает описание API из Swagger.",
      },
      {
        href: "https://habr.com/ru/articles/872120/",
        date: "2025-01-09", minutes: 5,
        title: "Индекс галерности и удержание сотрудников",
        description: "По каким признакам я сужу о том, насколько компании важно сохранить команду.",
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
        description: "Чем меня заинтересовал подход Shape Up и как в нём выбирают задачи для команды.",
      },
      {
        href: "https://habr.com/ru/articles/703086/",
        date: "2022-12-02", minutes: 8,
        title: "Поиски баланса в составлении функциональных требований",
        description: "Как описать идею достаточно подробно и оставить разработчику свободу в деталях.",
      },
      {
        href: "https://habr.com/ru/articles/709876/",
        date: "2023-03-13", minutes: 8,
        title: "Разработка свободная от ритуалов",
        description: "Дневник эксперимента. Можно ли за 80 часов перенести обработку опросов из таблицы в приложение?",
      },
    ],
  },
];

const fullDate = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});
export const formatDate = (date: string) => fullDate.format(new Date(date)).replace(/\sг\.$/, "");
