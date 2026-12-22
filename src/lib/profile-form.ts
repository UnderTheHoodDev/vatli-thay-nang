import { toDateInputValue } from '@/lib/format';
import { normalizeFacebookLink } from '@/lib/validation';
import type { ProfileContactValues } from '@/components/features/users/ProfileContactFields';
import type { IUpdateProfilePayload, IUserProfile } from '@/types/actions/profile';

export function profileToForm(profile: IUserProfile): ProfileContactValues {
  return {
    fullName: profile.fullName ?? '',
    gender: profile.gender ?? '',
    provinceId: profile.provinceId ? String(profile.provinceId) : '',
    schoolName: profile.schoolName ?? '',
    parentPhonenumber: profile.parentPhonenumber ?? '',
    facebookLink: profile.facebookLink ?? '',
    birthday: toDateInputValue(profile.birthday),
  };
}

export function formToProfilePayload(form: ProfileContactValues): IUpdateProfilePayload {
  const payload: IUpdateProfilePayload = {
    fullName: form.fullName.trim(),
    schoolName: form.schoolName.trim(),
    parentPhonenumber: form.parentPhonenumber.trim(),
    facebookLink: normalizeFacebookLink(form.facebookLink),
  };
  if (form.gender) payload.gender = form.gender;
  if (form.provinceId) payload.provinceId = Number(form.provinceId);
  if (form.birthday) payload.birthday = form.birthday;
  return payload;
}
