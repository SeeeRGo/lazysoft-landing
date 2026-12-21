import { expect, it } from "vitest";
import { contactLinks, email, telegram } from "../src/data/contact";
import { projects } from "../src/data/projects";
import { services } from "../src/data/services";
import { solutions } from "../src/data/solutions";

it("leaves the links blank for a visitor's own topic", () => {
  expect(contactLinks()).toEqual({ email, telegram });
});

it("prefills each Telegram draft and keeps the email topic in the subject only", () => {
  const topics = [
    ...services.map(({ slug, title }) => ({ slug, topic: title })),
    ...projects,
    ...solutions,
  ];
  const drafts = new Set<string>();
  for (const { slug, topic } of topics) {
    const links = contactLinks(topic, slug);
    const mail = new URL(links.email).searchParams;
    const draft = new URL(links.telegram).searchParams.get("text")?.trim() ?? "";
    const greeting = mail.get("body")?.trim() ?? "";
    expect(mail.get("subject")).toBe("Lazysoft — " + topic);
    expect(greeting).toBeTruthy();
    expect(greeting).not.toContain(topic);
    expect(draft.startsWith(greeting + " "), slug).toBe(true);
    drafts.add(draft);
  }
  expect(drafts.size).toBe(topics.length);
});
