import { createAuthClient } from "better-auth/react";
import { managedAuthClient } from "@runablehq/managed-auth/client";
const EMAIL_TOKEN_KEY = "jamiati.email-session";
export function getSessionToken(): string {
  return (
    authClient.managedAuth.getToken() ||
    localStorage.getItem(EMAIL_TOKEN_KEY) ||
    ""
  );
}
export function saveEmailToken(token: string) {
  authClient.managedAuth.clearToken();
  localStorage.setItem(EMAIL_TOKEN_KEY, token);
}
export function clearEmailToken() {
  localStorage.removeItem(EMAIL_TOKEN_KEY);
}
export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_WEBSITE_URL ?? window.location.origin,
  basePath: "/api/auth",
  fetchOptions: {
    auth: { type: "Bearer", token: () => getSessionToken() },
    onSuccess: (context) => {
      if (new URL(context.request.url).pathname.endsWith("/sign-out"))
        clearEmailToken();
    },
  },
  plugins: [
    managedAuthClient({
      applicationId: import.meta.env.VITE_APPLICATION_ID,
      issuer: import.meta.env.VITE_RUNABLE_AUTH_ISSUER,
    }),
  ],
});
await authClient.managedAuth.handleRedirect();
