import { Can } from '@/components/auth/can';
import { PERMISSIONS } from '@/lib/permissions';

export const instant = false;

export const metadata = { title: 'Bảng điều khiển | TaskFlow' };

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Bảng điều khiển</h1>
      <p className="mt-2 text-muted">Các workspace của bạn sẽ hiện ở đây.</p>

      <Can permission={PERMISSIONS.ROLE_MANAGE}>
        <section className="mt-6 rounded-card border border-line bg-surface p-4">
          <h2 className="font-medium">Quản trị hệ thống</h2>
        </section>
      </Can>
    </main>
  );
}