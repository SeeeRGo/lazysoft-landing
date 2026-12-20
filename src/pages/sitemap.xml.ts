import { services, servicePath } from "../data/services";
import { solutions, solutionPath } from "../data/solutions";
import { apps } from "../data/catalog";
import { projects, projectPath } from "../data/projects";
import { guides, guidePath } from "../data/journal";

const site = "https://lazysoft.ru";
const staticPaths = ["/", "/services/", "/about/", "/articles/", "/contact/"];

export const GET = () => {
  const urls = [
    ...staticPaths,
    ...services.map((service) => servicePath(service.slug)),
    "/solutions/",
    ...solutions.map((solution) => solutionPath(solution.slug)),
    "/projects/",
    ...projects.map(project => projectPath(project.slug)),
    ...guides.map(guide => guidePath(guide.slug)),
    ...apps.map((app) => `/apps/${app.slug}/`),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${site}${path}</loc></url>`).join("\n")}
</urlset>`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
