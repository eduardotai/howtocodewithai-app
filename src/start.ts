import { createMiddleware, createStart } from "@tanstack/react-start";
import { redirectWwwToApex } from "./lib/www-redirect";

const wwwToApex = createMiddleware().server(async ({ next, request }) => {
  const redirected = redirectWwwToApex(request);
  if (redirected) throw redirected;
  return next();
});

export const startInstance = createStart(() => ({
  requestMiddleware: [wwwToApex],
}));
