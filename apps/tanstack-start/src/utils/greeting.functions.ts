import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { formatGreeting, normalizeName } from "../lib/greeting";

export const getServerInfo = createServerFn({ method: "GET" }).handler(
  async () => {
    return {
      greeting: env.APP_GREETING,
      serverTime: new Date().toISOString(),
    };
  },
);

export const greetPerson = createServerFn({ method: "POST" })
  .validator((data: { name: string }) => {
    const name = normalizeName(typeof data.name === "string" ? data.name : "");
    if (!name) {
      throw new Error("Enter a name first.");
    }
    return { name };
  })
  .handler(async ({ data }) => {
    return {
      message: formatGreeting(env.APP_GREETING, data.name),
      serverTime: new Date().toISOString(),
    };
  });
