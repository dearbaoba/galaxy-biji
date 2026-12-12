import { createFileRoute } from "@tanstack/react-router";
import { TagsPage } from "@/components/notes/manage-pages";

export const Route = createFileRoute("/tags")({
  component: TagsPage,
});
