import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/server/session';
import { getProfileAction } from '@/actions/v1/profile/get-profile';
import { listProvinces } from '@/actions/v1/provinces';
import { missingStudentField } from '@/lib/validation';
import RequiredProfileDialog from '@/components/features/profile/RequiredProfileDialog';
import AppSidebar, { DASHBOARD_NAV } from '@/components/app/AppSidebar';
import AppTopbar from '@/components/app/AppTopbar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { roleHomePath } from '@/lib/auth/routes';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Gọi song song: chờ session xong mới lấy hồ sơ thì mỗi lần vào web thêm một vòng mạng.
  const [session, profile] = await Promise.all([getCurrentSession(), getProfileAction()]);
  if (!session) redirect('/auth/login');
  if (!session.hasPassword) redirect('/auth/change-password');
  if (session.role !== 'STUDENT') redirect(roleHomePath(session.role));

  // Thiếu thông tin → popup bắt buộc, thay cho nội dung trang. Không lấy được hồ sơ hoặc
  // danh sách tỉnh (BE lỗi) thì vẫn cho vào: thà bỏ sót một lần còn hơn khoá cả lớp.
  const provinces = profile && missingStudentField(profile) ? await listProvinces() : [];

  return (
    <div className="font-opensans bg-muted/40 min-h-svh">
      <SidebarProvider defaultOpen>
        <AppSidebar title="Lớp học Vật Lí Thầy Năng" items={DASHBOARD_NAV} />
        <SidebarInset className="bg-muted/40 min-w-0">
          <AppTopbar email={session.email} role={session.role} />
          <main className="min-w-0 flex-1 px-4 pt-3 pb-4 md:px-6 md:pt-4 md:pb-6 lg:px-8 lg:pt-5 lg:pb-8">
            {profile && provinces.length > 0 ? (
              <RequiredProfileDialog profile={profile} provinces={provinces} />
            ) : (
              children
            )}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
