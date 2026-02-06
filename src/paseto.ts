import { V2 } from "paseto";

let cachedPublicKey: Buffer | null = null;

export async function verifyPaseto(
  authServerUrl: string,
  clientName: string,
  token: string
) {
  if (!cachedPublicKey) {
    const jwks = await fetch(`${authServerUrl}/auth/jwks.json`)
      .then(r => r.json());

    const key = jwks.keys.find((k: any) => k.kid === "saxess-key-1");
    if (!key) throw new Error("JWKS key not found");

    cachedPublicKey = Buffer.from(key.x, "base64url");
  }

  const payload: any = await V2.verify(token, cachedPublicKey, {
    issuer: "https://saxess.identity",
    audience: clientName
  });

  if (payload.exp < Date.now() / 1000) {
    throw new Error("Token expired");
  }

  return payload;
}
