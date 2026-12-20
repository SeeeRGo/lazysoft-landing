import { q, all, reduce } from "./elements.js";
const cases = q("#cases"),
  dlg = q("#case-detail");
let ix = 0;
function advance() {
  ix = 1 - ix;
  all("article").forEach((a, i) => (a.hidden = ix !== i));
  q(".counter").textContent = "0" + (ix + 1) + " / 02";
}
all(".next,.prev").forEach((b) => (b.onclick = advance));
if (new URLSearchParams(location.search).get("case") === "ai") advance();
function openCase(article) {
  q("#info").replaceChildren(article.querySelector("template").content.cloneNode(true));
  dlg.showModal();
  dlg.scrollTop = 0;
}
all("#casesList article").forEach(
  (article) => (article.querySelector(".more").onclick = () => openCase(article)),
);
q("#show-rag").onclick = () => openCase(q("#rag-case"));
dlg.querySelector("a").addEventListener("click", () => dlg.close());
q(".close").onclick = () => dlg.close();

addEventListener("keydown", (e) => {
  if (
    !q("dialog[open]") &&
    cases.getBoundingClientRect().top < innerHeight &&
    cases.getBoundingClientRect().bottom > 0 &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    ["ArrowRight", "ArrowLeft"].includes(e.key)
  )
    advance();
});

const example = q("#example"),
  scenarioButtons = all(".scenarios button");
const paths = [
  [
    ["Клиент заполнил форму", "Сайт присвоил заявке номер 42 и передал её в CRM."],
    ["В CRM появилась сделка", "В карточке уже есть имя, телефон и адрес для замера."],
    ["Менеджеру осталось позвонить", "В списке задач появился звонок, чтобы согласовать время замера."],
  ],
  [
    [
      "Сайт отправил заявку дважды",
      "CRM приняла заявку № 42, но сайт не получил подтверждение и повторил отправку.",
    ],
    ["Сервис нашёл сделку по номеру заявки", "Сайт получил подтверждение. Вторая сделка не появилась."],
    [
      "Одна задача на звонок",
      "Если клиент закажет ещё один замер, у новой заявки будет свой номер. Менеджер увидит её отдельно.",
    ],
  ],
  [
    ["CRM недоступна", "Сайт сохранил заявку № 42 в очереди и подтвердил клиенту, что получил её."],
    ["Менеджер узнает о задержке", "Если связь долго не восстанавливается, сервис отправит уведомление."],
    [
      "Связь восстановилась",
      "Сервис проверит, есть ли в CRM сделка по заявке № 42. Если её нет, создаст сделку и задачу на звонок.",
    ],
  ],
];
function traceOrder(index) {
  scenarioButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
  q(".trace").replaceChildren(
    ...paths[index].map(([title, copy]) => {
      const step = document.createElement("li"),
        heading = document.createElement("strong");
      heading.textContent = title;
      step.append(heading, copy);
      return step;
    }),
  );
}
scenarioButtons.forEach((b, i) => (b.onclick = () => traceOrder(i)));
q("#show-order").onclick = () => {
  traceOrder(0);
  example.showModal();
};

// Opening a lower item can collapse a long answer above the viewport.
for (const need of all(".needs details")) {
  need.addEventListener("toggle", (event) => {
    if (!need.open || !need.contains(document.activeElement)) return;
    const { top, bottom } = need.getBoundingClientRect();
    if (top < 80 || bottom > innerHeight - 12)
      need.scrollIntoView({ block: "nearest", behavior: reduce.matches ? "instant" : "smooth" });
  });
}
