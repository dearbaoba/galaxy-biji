import { createFileRoute } from "@tanstack/react-router";
import { CategoriesPage } from "@/components/notes/manage-pages";

export const Route = createFileRoute("/categories")({
  component: CategoriesPage,
});
