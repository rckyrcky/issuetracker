import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { handleErrorNextResponse } from "./responseUtils";
import { verifyAccessToken } from "./tokenUtils";
import {
  AuthenticationError,
  RateLimitError,
  UserError,
} from "../exceptions/customErrorClass";
import { CustomErrorMessages } from "../exceptions/customMessages";
import { EnvObject } from "./env";
import { checkRateLimit, rateLimit } from "./rateLimitUtils";
import { getUserIp } from "./dataUtils";

export type AuthData = {
  isLogin: boolean;
  id: number | null;
};

export type AuthRequest = NextRequest & { authData?: AuthData };

/**
 * Checks if user is already authenticated
 * @param req
 * @returns
 */
export async function isUserAuthenticated(req: NextRequest): Promise<AuthData> {
  const accessToken = req.cookies.get("accessToken")?.value;

  if (!accessToken) {
    return { isLogin: false, id: null };
  }

  const validatedAccessToken = await verifyAccessToken(accessToken);
  if (!validatedAccessToken.isValid) {
    return { isLogin: false, id: null };
  }

  return {
    isLogin: true,
    id: validatedAccessToken.data!.id as number,
  };
}

/**
 * Protects method for authenticated user only
 * @param handler
 * @returns
 */
export function authOnly<T = unknown>(
  handler: (
    ...args: [req: AuthRequest, params?: { params: Promise<T> }]
  ) => Promise<NextResponse>
) {
  return async (
    ...args: [req: AuthRequest, params?: { params: Promise<T> }]
  ): Promise<NextResponse> => {
    const req = args[0];
    const authData = await isUserAuthenticated(req);

    if (!authData.isLogin) {
      return handleErrorNextResponse(new AuthenticationError());
    }

    if (EnvObject.appStatus === "production") {
      const mutationMethods = ["post", "patch", "delete"];
      const mutationMethod = mutationMethods.includes(req.method.toLowerCase());

      if (mutationMethod) {
        const ip = getUserIp(req);
        const success = await checkRateLimit(
          rateLimit.mutation,
          `ip:${ip}_user-id:${authData.id}`
        );

        if (!success) {
          return handleErrorNextResponse(new RateLimitError());
        }
      }
    }
    req.authData = authData;
    return handler(...args);
  };
}

/**
 * Protects method for guest only
 * @param handler
 * @returnsF
 */
export function guestOnly<T = unknown>(
  handler: (
    ...args: [req: AuthRequest, params?: { params: Promise<T> }]
  ) => Promise<NextResponse>
) {
  return async (
    ...args: [req: AuthRequest, params?: { params: Promise<T> }]
  ): Promise<NextResponse> => {
    const req = args[0];
    const ip = getUserIp(req);
    const isLoginRoute = req.nextUrl.pathname === "/api/auth/login";
    const isSignupRoute = req.nextUrl.pathname === "/api/auth/signup";

    let successPromise: Promise<boolean> | null = null;

    if (EnvObject.appStatus === "production") {
      if (isLoginRoute) {
        successPromise = checkRateLimit(rateLimit.login, `ip:${ip}`);
      } else if (isSignupRoute) {
        successPromise = checkRateLimit(rateLimit.signup, `ip:${ip}`);
      }
    }

    const authDataPromise = isUserAuthenticated(req);

    const [success, authData] = await Promise.all([
      successPromise ?? Promise.resolve(true),
      authDataPromise,
    ]);

    if (!success) {
      return handleErrorNextResponse(new RateLimitError());
    }

    if (authData.isLogin) {
      return handleErrorNextResponse(
        new UserError(CustomErrorMessages.etc.loggedIn)
      );
    }
    req.authData = authData;

    return handler(...args);
  };
}
