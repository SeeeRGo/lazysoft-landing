export const telegram = "https://t.me/SeeeRGo88";
export const email = "mailto:hello@lazysoft.ru";

export function contactLinks(topic?: string) {
  if (!topic) return { telegram, email };
  const message = encodeURIComponent(`Сергей, здравствуйте! Хочу обсудить задачу по теме «${topic}». `);
  const subject = encodeURIComponent("Lazysoft — " + topic);
  return {
    telegram: telegram + "?text=" + message,
    email: email + "?subject=" + subject + "&body=" + message,
  };
}
