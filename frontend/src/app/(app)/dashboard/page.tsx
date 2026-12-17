import { Can } from "@/components/auth/can";
import { T } from "@/i18n/t";
import { PERMISSIONS } from "@/lib/permissions";

export const instant = false;

export const metadata = { title: "Bảng điều khiển | TaskFlow" };

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold tracking-tight">
        <T k="dashboard.title" />
      </h1>
      <p className="mt-2 text-muted">
        <T k="dashboard.empty" />
      </p>

      <Can permission={PERMISSIONS.ROLE_MANAGE}>
        <section className="mt-6 rounded-card border border-line bg-surface p-4">
          <h2 className="font-medium">
            <T k="dashboard.admin" />
          </h2>
        </section>
      </Can>
    </main>
  );
}
