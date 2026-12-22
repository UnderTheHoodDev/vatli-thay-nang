import { todayISO } from '@/lib/format';

export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
export const VN_PHONE_REGEX = /^(0|\+84)\d{9,10}$/;
export const FULL_NAME_MAX_LENGTH = 100;

export const VALIDATION_MESSAGES = {
  EMAIL_REQUIRED: 'Vui lòng nhập email',
  EMAIL_INVALID: 'Email không hợp lệ',
  PASSWORD_REQUIRED: 'Vui lòng nhập mật khẩu',
  PASSWORD_INVALID: 'Mật khẩu cần ít nhất 8 ký tự, có 1 chữ hoa và 1 chữ số',
  PASSWORD_MISMATCH: 'Mật khẩu xác nhận không khớp',
  EMAIL_PASSWORD_REQUIRED: 'Vui lòng nhập email và mật khẩu',
  CURRENT_PASSWORD_REQUIRED: 'Vui lòng nhập mật khẩu hiện tại',
  PASSWORD_SAME_AS_CURRENT: 'Mật khẩu mới phải khác mật khẩu hiện tại',
  FULL_NAME_REQUIRED: 'Vui lòng nhập họ và tên',
  FULL_NAME_TOO_LONG: `Họ và tên không được vượt quá ${100} ký tự`,
  PHONE_INVALID: 'Số điện thoại không hợp lệ',
  PROVINCE_REQUIRED: 'Vui lòng chọn tỉnh',
  GENDER_REQUIRED: 'Vui lòng chọn giới tính',
  SCHOOL_REQUIRED: 'Vui lòng nhập tên trường',
  BIRTHDAY_REQUIRED: 'Vui lòng nhập ngày sinh',
  BIRTHDAY_INVALID: 'Ngày sinh không hợp lệ',
  PARENT_PHONE_REQUIRED: 'Vui lòng nhập số điện thoại phụ huynh',
  FACEBOOK_LINK_INVALID: 'Link Facebook không hợp lệ',
} as const;

export function validateNewPassword(password: string, confirmPassword: string): string | null {
  if (!PASSWORD_REGEX.test(password)) return VALIDATION_MESSAGES.PASSWORD_INVALID;
  if (password !== confirmPassword) return VALIDATION_MESSAGES.PASSWORD_MISMATCH;
  return null;
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Học sinh hay dán "facebook.com/ten" không có giao thức — thêm https:// thay vì báo lỗi. */
export function normalizeFacebookLink(value: string): string {
  const link = value.trim();
  return !link || /^https?:\/\//i.test(link) ? link : `https://${link}`;
}

type ProfileFieldValue = string | number | null | undefined;

/** Các ô học sinh phải điền mới vào học được. Link Facebook để tuỳ chọn. */
const REQUIRED_STUDENT_FIELDS = [
  ['fullName', VALIDATION_MESSAGES.FULL_NAME_REQUIRED],
  ['gender', VALIDATION_MESSAGES.GENDER_REQUIRED],
  ['provinceId', VALIDATION_MESSAGES.PROVINCE_REQUIRED],
  ['schoolName', VALIDATION_MESSAGES.SCHOOL_REQUIRED],
  ['parentPhonenumber', VALIDATION_MESSAGES.PARENT_PHONE_REQUIRED],
  ['birthday', VALIDATION_MESSAGES.BIRTHDAY_REQUIRED],
] as const;

/**
 * Lỗi của ô bắt buộc đầu tiên còn thiếu, null = đã đủ. Dùng chung cho hồ sơ từ BE
 * (null = chưa có) lẫn form ('' = chưa điền), để popup và luật lưu không lệch nhau.
 * undefined = BE bản cũ không có trường đó → bỏ qua: bắt điền thứ BE không lưu được
 * thì cả lớp kẹt ở popup.
 */
export function missingStudentField(
  values: Partial<Record<(typeof REQUIRED_STUDENT_FIELDS)[number][0], ProfileFieldValue>>,
): string | null {
  const missing = REQUIRED_STUDENT_FIELDS.find(([key]) => {
    const value = values[key];
    return value !== undefined && String(value ?? '').trim() === '';
  });
  return missing ? missing[1] : null;
}

export const BIRTHDAY_MIN = '1900-01-01';

export function validateProfileContact(values: {
  fullName: string;
  birthday: string;
  parentPhonenumber: string;
  facebookLink: string;
}): string | null {
  if (values.fullName.trim().length > FULL_NAME_MAX_LENGTH) {
    return VALIDATION_MESSAGES.FULL_NAME_TOO_LONG;
  }
  const phone = values.parentPhonenumber.trim();
  if (phone && !VN_PHONE_REGEX.test(phone)) {
    return VALIDATION_MESSAGES.PHONE_INVALID;
  }
  // Gõ tay ô ngày dễ ra năm "0009" hoặc năm tương lai — vẫn là ngày hợp lệ với trình duyệt.
  if (values.birthday && (values.birthday < BIRTHDAY_MIN || values.birthday > todayISO())) {
    return VALIDATION_MESSAGES.BIRTHDAY_INVALID;
  }
  const facebookLink = normalizeFacebookLink(values.facebookLink);
  if (facebookLink && !isValidUrl(facebookLink)) {
    return VALIDATION_MESSAGES.FACEBOOK_LINK_INVALID;
  }
  return null;
}
