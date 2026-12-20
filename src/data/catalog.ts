export interface FaqItem {
  question: string;
  answer: string;
}

export interface App {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  benefit: string;
  year: string;
  category: string;
  status: string;
  repository: string;
  stack: string[];
  problem: string;
  solution: string;
  workflow: string[];
  capabilities: string[];
  serviceSlugs: string[];
  faq: FaqItem[];
}

export const apps: App[] = [
  {
    slug: "script-factory",
    title: "Script Factory",
    seoTitle: "Script Factory — управление повторяемыми сценариями | Lazysoft",
    description:
      "Автоматизация работы на компьютере из 1С. Сценарий объединяет действия на сайтах, работу с файлами и отправку результата в 1С.",
    benefit: "Задачи на компьютере по команде из 1С",
    year: "2026",
    category: "Автоматизация процессов",
    status: "Открытый репозиторий",
    repository: "https://github.com/SeeeRGo/script_factory",
    stack: ["Node.js", "SQLite", "Docker"],
    problem:
      "Когда один результат требует последовательно запустить несколько скриптов, ручное управление быстро превращается в ожидание, повторные проверки и потерянные промежуточные данные.",
    solution:
      "Script Factory объединяет шаги в управляемую цепочку, выполняет их через очередь и сохраняет состояние процесса в одном месте.",
    workflow: [
      "Сотрудник запускает задачу из 1С.",
      "Сервис ставит задачу в очередь, выполняет действия в браузере и обрабатывает файлы на компьютере.",
      "Статус и результат каждого шага сохраняются для проверки.",
      "Сервис возвращает результат в 1С. При сбое связи он может повторить отправку.",
    ],
    capabilities: [
      "Цепочки повторяемых сценариев",
      "Очередь и статусы выполнения",
      "Хранение результатов шагов",
      "Запуск в Docker",
    ],
    serviceSlugs: ["business-automation", "web-apps"],
    faq: [
      {
        question: "Для кого полезен Script Factory?",
        answer:
          "Для команд, у которых результат регулярно собирается последовательным запуском нескольких технических сценариев.",
      },
      {
        question: "Где посмотреть реализацию?",
        answer: "Исходный код и актуальный статус проекта доступны в публичном GitHub-репозитории.",
      },
    ],
  },
  {
    slug: "linkedin-intelligence",
    title: "LinkedIn Discourse Intelligence",
    seoTitle: "LinkedIn Discourse Intelligence — отраслевой мониторинг | Lazysoft",
    description:
      "Система находит отраслевых авторов, оценивает публикации и комментарии и собирает главное в интерфейсе и Telegram-дайджесте.",
    benefit: "Сигнал отделяется от информационного шума",
    year: "2026",
    category: "Мониторинг и аналитика",
    status: "Открытый репозиторий",
    repository: "https://github.com/SeeeRGo/linkedin_intelligence",
    stack: ["TypeScript", "Convex", "OpenAI"],
    problem:
      "Отраслевые наблюдения распределены между авторами, публикациями и длинными ветками комментариев. Ручной просмотр занимает время и плохо масштабируется.",
    solution:
      "Система собирает материалы выбранных авторов, оценивает их значимость и формирует компактное представление важных сигналов.",
    workflow: [
      "Формируется список интересующих авторов и направлений.",
      "Публикации и обсуждения поступают в единый поток обработки.",
      "Система оценивает материалы и выделяет наиболее содержательные.",
      "Результат доступен в интерфейсе и Telegram-дайджесте.",
    ],
    capabilities: [
      "Мониторинг отраслевых авторов",
      "Оценка публикаций и комментариев",
      "Интерфейс для просмотра сигналов",
      "Telegram-дайджест",
    ],
    serviceSlugs: ["mvp", "web-apps"],
    faq: [
      {
        question: "Что демонстрирует проект?",
        answer:
          "Полный продуктовый сценарий: от сбора материалов до оценки, интерфейса и доставки результата в Telegram.",
      },
      {
        question: "Где посмотреть код?",
        answer: "Архитектура и текущий статус опубликованы в репозитории проекта на GitHub.",
      },
    ],
  },
  {
    slug: "swagger-converter",
    title: "Swagger Converter Extension",
    seoTitle: "Конвертер Swagger и OpenAPI в DOCX — Lazysoft",
    description:
      "Chrome-расширение превращает Swagger/OpenAPI-спецификацию в DOCX с описанием эндпоинтов, запросов и ответов.",
    benefit: "Спецификация превращается в документ",
    year: "2025",
    category: "Браузерное расширение",
    status: "Открытый репозиторий",
    repository: "https://github.com/SeeeRGo/swagger-converter-extension",
    stack: ["React", "TypeScript", "Chrome Extension"],
    problem:
      "Когда API нужно передать в виде обычного документа, разработчики вручную копируют описание эндпоинтов, параметры и примеры из Swagger.",
    solution:
      "Расширение принимает OpenAPI-спецификацию и автоматически формирует структурированный DOCX с основными данными API.",
    workflow: [
      "Пользователь передаёт расширению Swagger/OpenAPI-спецификацию.",
      "Структура API разбирается на эндпоинты, запросы и ответы.",
      "Данные преобразуются в читаемую структуру документа.",
      "Готовый DOCX можно скачать и передать дальше.",
    ],
    capabilities: [
      "Чтение Swagger/OpenAPI",
      "Описание эндпоинтов",
      "Параметры запросов и ответов",
      "Формирование DOCX",
    ],
    serviceSlugs: ["browser-extensions", "business-automation"],
    faq: [
      {
        question: "Зачем DOCX, если существует Swagger UI?",
        answer:
          "DOCX нужен в процессах, где документацию согласуют, архивируют или передают людям вне среды разработки.",
      },
      {
        question: "Где прочитать историю проекта?",
        answer:
          "Процесс и мотивы разработки описаны в отдельной статье на Хабре, ссылка доступна на странице проекта и в репозитории.",
      },
    ],
  },
  {
    slug: "calendar-integrator",
    title: "Calendar Conference Integrator",
    seoTitle: "Видеоконференции в Google Calendar — расширение Lazysoft",
    description:
      "Расширение добавляет в событие Google Calendar ссылку Яндекс Телемоста, Jitsi, Zoom или Teams.",
    benefit: "Встреча создаётся без похода по сервисам",
    year: "2026",
    category: "Браузерное расширение",
    status: "Открытый репозиторий",
    repository: "https://github.com/SeeeRGo/v0-calendar-conference-variety",
    stack: ["Manifest V3", "OAuth 2.0", "Google Calendar"],
    problem:
      "Чтобы создать встречу не в Google Meet, приходится отдельно открывать сервис видеоконференций, создавать комнату и возвращаться в календарь со ссылкой.",
    solution:
      "Расширение добавляет выбор сервиса непосредственно в сценарий создания события Google Calendar.",
    workflow: [
      "Пользователь создаёт событие в Google Calendar.",
      "Выбирает подходящий сервис видеоконференций.",
      "Расширение получает или формирует ссылку встречи.",
      "Ссылка добавляется в событие без ручного переключения между сервисами.",
    ],
    capabilities: [
      "Интеграция с Google Calendar",
      "Яндекс Телемост и Jitsi",
      "Подключение Zoom и Teams",
      "OAuth 2.0 и Manifest V3",
    ],
    serviceSlugs: ["browser-extensions", "business-automation"],
    faq: [
      {
        question: "Какие сервисы поддерживаются?",
        answer:
          "Проект предусматривает Яндекс Телемост, Jitsi, Zoom и Microsoft Teams. Актуальный статус интеграций указан в репозитории.",
      },
      {
        question: "Почему это браузерное расширение?",
        answer:
          "Так действие появляется непосредственно в интерфейсе календаря и не требует отдельного приложения для одного короткого сценария.",
      },
    ],
  },
];

export const navLinks = [
  { href: "/services/", label: "Услуги" },
  { href: "/solutions/", label: "Решения" },
  { href: "/#cases", label: "Кейсы" },
  { href: "/about/", label: "О студии" },
  { href: "/articles/", label: "Статьи" },
];

export const articles = [
  {
    href: "https://habr.com/ru/articles/1020956/",
    date: "Апр 2026 · 3 мин · 22.7K прочтений",
    title: "Необратимые изменения в мозгу вайбкодера",
    description: "Рефлексия о годе вайбкодинга через опыт разработки браузерного расширения.",
  },
  {
    href: "https://habr.com/ru/articles/926742/",
    date: "Июл 2025 · 3 мин · 9.4K прочтений",
    title: "Вы все еще документируете сваггер спецификации вручную?",
    description: "Практическая статья о расширении, которое превращает Swagger/OpenAPI в документацию.",
  },
  {
    href: "https://habr.com/ru/articles/872120/",
    date: "Янв 2025 · 5 мин · 10.4K прочтений",
    title: "Индекс галерности и удержание сотрудников",
    description: "Размышление про аутсорс, процессы в компаниях и удержание разработчиков.",
  },
  {
    href: "https://habr.com/ru/articles/709876/",
    date: "Мар 2023 · 8 мин · 1.3K прочтений",
    title: "Разработка свободная от ритуалов",
    description: "Кейс о попытке применить Shape Up в реальной задаче.",
  },
  {
    href: "https://habr.com/ru/articles/703086/",
    date: "Дек 2022 · 8 мин · 1.9K прочтений",
    title: "Поиски баланса в составлении функциональных требований",
    description: "Shaping требований до начала реализации.",
  },
  {
    href: "https://habr.com/ru/articles/692040/",
    date: "Окт 2022 · 7 мин · 12.3K прочтений",
    title: "Мейнстримовый Agile пора выбрасывать на свалку истории!?",
    description: "Взгляд разработчика на процессы за пределами привычных Agile-ритуалов.",
  },
];
