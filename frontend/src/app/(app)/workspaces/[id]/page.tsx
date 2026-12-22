import { notFound } from "next/navigation";
import { WorkspaceDetail } from "@/components/kanban/workspace-detail";
import { parseRouteId } from "@/lib/kanban";

export const instant = false;

export const metadata = { title: "Không gian | TaskFlow" };

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workspaceId = parseRouteId(id);
  if (workspaceId === null) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <WorkspaceDetail workspaceId={workspaceId} />
    </main>
  );
}
