import { Appbar } from "@/components/mods/appbar";
import { CurrentUserInfo } from "@/lib/definitions/types/usersType";
import { customFetch } from "@/lib/utils/clientUtils";
import { EnvObject } from "@/lib/utils/env";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import EditProfile from "./edit-profile";
import EditPassword from "./edit-password";
import { Separator } from "@/components/ui/separator";

export default async function ProfilePage() {
  try {
    const cookie = await cookies();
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
      <section className="space-y-6 pb-10">
        <Appbar>
          <h1 className="flex-1 text-3xl font-bold break-words line-clamp-2">
            Profile
          </h1>
        </Appbar>
        <EditProfile currentUser={result.data!}></EditProfile>
        <Separator className="my-8"></Separator>
        <EditPassword></EditPassword>
      </section>
    );
  } catch (_) {
    notFound();
  }
}
