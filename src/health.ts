import { SaxessConfig } from "./types";

export async function checkHealth(config: SaxessConfig) {
  const url = `${config.authServerUrl}/status`;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(
      `Health check failed with status ${res.status}`
    );
  }

  return res.json() as Promise<{
    message: string;
    status: "ok" | string;
  }>;
}
