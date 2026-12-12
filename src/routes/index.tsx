import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/notes/home-page";

export const Route = createFileRoute("/")({
  component: HomePage,
});
