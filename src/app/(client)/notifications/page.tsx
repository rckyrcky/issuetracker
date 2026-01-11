import { Appbar } from "@/components/mods/appbar";
import NotificationContent from "./notification-content";

export default async function NotificationPage() {
  return (
    <section className="space-y-6 pb-10">
      <Appbar>
        <h1 className="flex-1 text-3xl font-bold break-words line-clamp-2">
          Notification
        </h1>
      </Appbar>
      <NotificationContent></NotificationContent>
    </section>
  );
}
