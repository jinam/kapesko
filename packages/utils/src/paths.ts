const app = "/app";
const api = "/api";
const auth = `${api}/auth`;

export const paths = {
  home: "/",
  privacy: "/privacy",
  login: "/login",
  register: "/register",
  app,
  appRoot: `${app}/`,
  appWildcard: `${app}/*`,
  graphql: `${api}/graphql`,
  stripeWebhook: `${api}/stripe/webhook`,
  auth: {
    session: `${auth}/session`,
    requestCode: `${auth}/request-code`,
    verifyCode: `${auth}/verify-code`,
    register: `${auth}/register`,
    logout: `${auth}/logout`,
  },
} as const;

export function loginPath(returnTo: string) {
  if (returnTo === paths.app || returnTo === paths.appRoot) return paths.login;
  return paths.login + "?" + new URLSearchParams({ returnTo });
}

export function appDestination(target: string | null, origin: string) {
  if (target?.startsWith(paths.app)) {
    const url = new URL(target, origin);
    if (url.pathname === paths.app || url.pathname.startsWith(paths.appRoot)) return url.href;
  }
  return paths.app;
}
