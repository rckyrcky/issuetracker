import "server-only";

import { NextResponse } from "next/server";
import { AppError } from "../exceptions/customErrorClass";
import { EnvObject } from "./env";

type SuccessNextResponseOptions = {
  message: string;
  statusCode: number;
  data: unknown;
  cookie: {
    name: string;
    value: string;
  };
};

/**
 * Returns Next.js Response if success
 * @param options
 * @returns
 */
export function handleSuccessNextResponse({
  message,
  cookie,
  data,
  statusCode = 200,
}: Partial<SuccessNextResponseOptions>) {
  const res = NextResponse.json({ message, data }, { status: statusCode });

  if (cookie) {
    res.cookies.set(cookie.name, cookie.value, {
      httpOnly: true,
      secure: EnvObject.appStatus === "production",
      path: "/",
      sameSite: "strict",
      maxAge: 15 * 60,
    });
  }

  return res;
}

/**
 * Return Next.js Response if error
 * @param err
 * @returns
 */
export function handleErrorNextResponse(err?: unknown) {
  if (err instanceof AppError) {
    return NextResponse.json(
      { message: err.message },
      { status: err.statusCode }
    );
  }

  return NextResponse.json(
    { message: "Internal Server Error" },
    { status: 500 }
  );
}
