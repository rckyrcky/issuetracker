import { Appbar } from "@/components/mods/appbar";
import TrashContent from "./trash-content";

export default async function TrashPage() {
  return (
    <section className="space-y-6 pb-10">
      <Appbar>
        <h1 className="flex-1 text-3xl font-bold break-words line-clamp-2">
          Trash
        </h1>
      </Appbar>
      <TrashContent></TrashContent>
    </section>
  );
}
