import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://lazysoft.ru",
  build: { inlineStylesheets: "always" },
  trailingSlash: "always",
});
