import { createFileRoute } from "@tanstack/react-router";
import { MePage } from "@/components/notes/manage-pages";

export const Route = createFileRoute("/me")({
  component: MePage,
});
