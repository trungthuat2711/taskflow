import { notFound } from "next/navigation";
import { BoardView } from "@/components/kanban/board-view";
import { parseRouteId } from "@/lib/kanban";

export const instant = false;

export const metadata = { title: "Bảng | TaskFlow" };

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const boardId = parseRouteId(id);
  if (boardId === null) {
    notFound();
  }

  return (
    <main className="p-6">
      <BoardView boardId={boardId} />
    </main>
  );
}
