import type { Gender, Role, UserStatus } from '@/types/auth';

export interface IUserProfile {
  id: number;
  email: string;
  fullName: string | null;
  gender: Gender | null;
  /** undefined = backend bản cũ chưa trả trường này. */
  birthday?: string | null;
  provinceId: number | null;
  province: string | null;
  schoolName: string | null;
  parentPhonenumber: string | null;
  facebookLink: string | null;
  role: Role;
  status: UserStatus;
}

export interface IUpdateProfilePayload {
  fullName?: string;
  gender?: Gender;
  birthday?: string;
  provinceId?: number;
  schoolName?: string;
  parentPhonenumber?: string;
  facebookLink?: string;
}

export interface IUpdateProfileResult {
  success: boolean;
  errors: string[];
}
