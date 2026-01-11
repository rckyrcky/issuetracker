import "server-only";

import * as jose from "jose";
import { EnvObject } from "./env";

/**
 * Generates access token
 * @param payload
 * @returns
 */
export async function createAccessToken(payload: { id: number }) {
  const secret = new TextEncoder().encode(EnvObject.secretKey);
  return await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: EnvObject.algorithm })
    .setIssuedAt()
    .setIssuer(EnvObject.issuer)
    .setExpirationTime(EnvObject.expire)
    .sign(secret);
}

/**
 * Verifies access token
 * @param token
 * @returns
 */
export async function verifyAccessToken(token: string) {
  const secret = new TextEncoder().encode(EnvObject.secretKey);

  try {
    const { payload } = await jose.jwtVerify(token, secret, {
      issuer: EnvObject.issuer,
    });
    return { isValid: true, data: payload };
  } catch (_) {
    return { isValid: false, data: null };
  }
}
