import { UserError } from "@/lib/exceptions/customErrorClass";
import {
  CustomErrorMessages,
  CustomSuccessMessages,
} from "@/lib/exceptions/customMessages";
import { authOnly } from "@/lib/utils/authUtils";
import { issueHistoriesHandler, loggingHandler } from "@/lib/utils/containers";
import {
  handleSuccessNextResponse,
  handleErrorNextResponse,
} from "@/lib/utils/responseUtils";
import { IssuesParamsSchema } from "@/lib/validators/issuesSchema";
import { SearchParamsSchema } from "@/lib/validators/searchParamsSchema";

/**
 * Handle GET /api/projects/issues/{issue_id}/history
 */

export const GET = authOnly<{ issue_id: string }>(async (req, ctx) => {
  const _params = await ctx!.params;
  const newParams = { id: _params.issue_id };

  const searchParams = req.nextUrl.searchParams;
  const cursor = searchParams.get("cursor") ?? undefined;

  const validatedParams = IssuesParamsSchema.safeParse(newParams);
  const validatedSearchParams = SearchParamsSchema.safeParse({ cursor });

  if (!validatedParams.success || !validatedSearchParams.success) {
    return handleErrorNextResponse(
      new UserError(CustomErrorMessages.etc.checkInput)
    );
  }

  try {
    const data = await issueHistoriesHandler.handleGetIssueHistories(
      validatedParams.data.id,
      req.authData!.id!,
      validatedSearchParams.data.cursor
    );
   
    return handleSuccessNextResponse({
      data,
      message: CustomSuccessMessages.fetch,
    });
  } catch (error) {
    loggingHandler.logErrorResponse(req, error);
    return handleErrorNextResponse(error);
  }
});
