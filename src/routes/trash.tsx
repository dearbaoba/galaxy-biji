import { createFileRoute } from "@tanstack/react-router";
import { TrashPage } from "@/components/notes/manage-pages";

export const Route = createFileRoute("/trash")({
  component: TrashPage,
});
