const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NICKNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeNickname(nickname: string): string {
  return nickname.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) {
    return "Введите электронную почту.";
  }
  if (value.length > 254 || !EMAIL_PATTERN.test(value)) {
    return "Введите корректный адрес электронной почты.";
  }
  return null;
}

export function validateNickname(nickname: string): string | null {
  const value = nickname.trim();
  if (!value) {
    return "Введите никнейм.";
  }
  if (!NICKNAME_PATTERN.test(value)) {
    return "Никнейм: 3–20 символов, только латиница, цифры и подчёркивание.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) {
    return "Введите пароль.";
  }
  if (password.length < 8) {
    return "Пароль должен содержать не меньше 8 символов.";
  }
  if (password.length > 128) {
    return "Пароль слишком длинный.";
  }
  return null;
}

export function validateBio(bio: string): string | null {
  if (bio.length > 400) {
    return "Описание профиля не должно превышать 400 символов.";
  }
  return null;
}
