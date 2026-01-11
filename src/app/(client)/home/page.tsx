import HomeContent from "@/app/(client)/home/home-content";
import { HomeFloatingMenu } from "./floating-menu";
import { cookies } from "next/headers";
import { customFetch } from "@/lib/utils/clientUtils";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { notFound } from "next/navigation";
import { EnvObject } from "@/lib/utils/env";
import { HomeAppbar } from "./server-component";

export default async function HomePage() {
  const cookie = await cookies();

  try {
    const { result } = await customFetch<CurrentUserInfo>({
      url: `${EnvObject.appUrl}/api/auth/me`,
      method: "get",
      otherOption: {
        headers: {
          Cookie: cookie.toString(),
        },
      },
    });

    if (result.status !== "success") {
      throw new Error(result.message);
    }

    return (
      <section className="space-y-10 pb-10">
        <HomeAppbar name={result.data!.name}></HomeAppbar>
        <HomeContent></HomeContent>
        <HomeFloatingMenu></HomeFloatingMenu>
      </section>
    );
  } catch (_) {
    notFound();
  }
}
