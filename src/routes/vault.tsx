import { createFileRoute } from "@tanstack/react-router";
import { VaultPage } from "@/components/notes/manage-pages";

export const Route = createFileRoute("/vault")({
  component: VaultPage,
});
