import { createFileRoute } from "@tanstack/react-router";
import { RecordPage } from "@/components/notes/record-page";

export const Route = createFileRoute("/notes/$noteId")({
  component: NoteRoute,
});

function NoteRoute() {
  const { noteId } = Route.useParams();
  return <RecordPage noteId={noteId} />;
}
