import { CustomSuccessMessages } from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { loggingHandler } from "@/lib/utils/containers";
import { EnvObject } from "@/lib/utils/env";
import { NextResponse } from "next/server";

/**
 * Handle POST /api/auth/logout
 */
export const POST = authOnly(async (req) => {
  const response = NextResponse.json(
    { message: CustomSuccessMessages.logout },
    { status: 200 }
  );

  response.cookies.set("accessToken", "", {
    httpOnly: true,
    secure: EnvObject.appStatus === "production",
    path: "/",
    sameSite: "strict",
    maxAge: 0,
  });

  loggingHandler.logSuccessResponse(req);

  return response;
});
