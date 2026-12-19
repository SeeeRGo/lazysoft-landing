import { httpRouter } from "convex/server";
import { endpoint as portfolioEndpoint } from "./portfolioHttp";

const http = httpRouter();
for (const method of ["GET", "POST", "OPTIONS"] as const) {
  http.route({ path: "/portfolio-03212396", method, handler: portfolioEndpoint });
}

export default http;
