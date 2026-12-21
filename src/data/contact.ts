export const telegram = "https://t.me/SeeeRGo88";
export const email = "mailto:hello@lazysoft.ru";

const openings: Record<string, string> = {
  websites: "Хочу обсудить сайт.",
  "web-apps": "Хочу обсудить веб-приложение.",
  "mobile-app-development": "Хочу обсудить мобильное приложение.",
  "business-automation": "Хочу автоматизировать часть работы.",
  "crm-automation": "Хочу доработать CRM.",
  ai: "Хочу обсудить, где нам пригодится ИИ.",
  mvp: "Хочу обсудить первую версию продукта.",
  "browser-extensions": "Хочу обсудить расширение для браузера.",
  ecommerce: "Хочу наладить резервирование товаров в магазине.",
  construction: "Хочу упростить сбор фотоотчётов со стройки.",
  logistics: "Хочу сократить число ошибок при сборке заказов.",
  "small-business": "Хочу видеть, кому ещё не ответили.",
  startups: "Хочу проверить спрос на новый сервис.",
  experts: "Хочу настроить запись на консультации.",
  "script-factory": "Заинтересовал ваш проект Script Factory. У меня похожая задача.",
  "ai-consultant": "Хочу обсудить ИИ-консультанта по нашим материалам.",
};

export function contactLinks(topic?: string, slug?: string) {
  if (!topic) return { telegram, email };
  const greeting = "Сергей, здравствуйте! ";
  const opening = slug && openings[slug];
  const message = greeting + (opening ? opening + " " : "");
  return {
    telegram: telegram + "?text=" + encodeURIComponent(message),
    email: email + "?subject=" + encodeURIComponent("Lazysoft — " + topic) + "&body=" + encodeURIComponent(greeting),
  };
}
