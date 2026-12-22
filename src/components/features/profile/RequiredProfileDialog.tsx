'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ActionButton } from '@/components/ui/custom';
import { handleActionResult } from '@/lib/actions';
import { formToProfilePayload, profileToForm } from '@/lib/profile-form';
import { missingStudentField, validateProfileContact } from '@/lib/validation';
import { logoutAction } from '@/actions/v1/auth/logout';
import { updateProfileAction } from '@/actions/v1/profile/update-profile';
import ProfileContactFields from '@/components/features/users/ProfileContactFields';
import type { Province } from '@/types/auth';
import type { IUserProfile } from '@/types/actions/profile';

interface Props {
  profile: IUserProfile;
  provinces: Province[];
}

/**
 * Popup học sinh phải điền xong mới vào học được. Layout /dashboard hiện nó THAY cho
 * nội dung trang; lưu xong layout render lại và popup tự mất. `open` cố định, không có
 * onOpenChange nên Esc hay bấm ra ngoài đều không đóng được.
 */
export default function RequiredProfileDialog({ profile, provinces }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(() => profileToForm(profile));
  const [saving, startSaving] = useTransition();
  const [loggingOut, startLogout] = useTransition();
  const pending = saving || loggingOut;

  function submit(e: React.FormEvent) {
    e.preventDefault();

    const error = missingStudentField(form) ?? validateProfileContact(form);
    if (error) {
      toast.error(error);
      return;
    }

    startSaving(async () => {
      const result = await updateProfileAction(formToProfilePayload(form));
      handleActionResult(result.errors, undefined, 'Cập nhật thông tin thành công');
    });
  }

  function logout() {
    startLogout(async () => {
      const result = await logoutAction();
      router.push(result.redirectTo ?? '/auth/login');
    });
  }

  return (
    <Dialog open>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Cập nhật thông tin tài khoản</DialogTitle>
          <DialogDescription>
            {profile.email} — bạn cần điền đủ các ô có dấu * để vào học.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ProfileContactFields
            values={form}
            onChange={(key, value) => setForm((s) => ({ ...s, [key]: value }))}
            provinces={provinces}
            disabled={pending}
            idPrefix="required-"
            markRequired
          />
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button
              type="button"
              variant="outline"
              onClick={logout}
              disabled={pending}
              className="cursor-pointer"
            >
              Đăng xuất
            </Button>
            <ActionButton
              type="submit"
              isLoading={saving}
              loadingText="Đang lưu..."
              disabled={pending}
              className="cursor-pointer"
            >
              Lưu và vào học
            </ActionButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
