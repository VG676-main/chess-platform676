"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type AuthFormProps = {
  mode: "login" | "register";
};

export function AuthForm({ mode }: AuthFormProps) {
  const [notice, setNotice] = useState("");
  const isRegister = mode === "register";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      "Форма пока визуальная. Учётные записи и проверка пароля будут подключены на следующем этапе.",
    );
  }

  return (
    <form className="card rise mx-auto w-full max-w-md p-6 sm:p-8" onSubmit={onSubmit}>
      <p className="eyebrow">{isRegister ? "Новый аккаунт" : "С возвращением"}</p>
      <h1 className="display mt-3 text-4xl">
        {isRegister ? "Регистрация" : "Вход"}
      </h1>
      <p className="muted mt-3 text-sm leading-6">
        {isRegister
          ? "Создайте место за доской. Пока это макет будущего кабинета."
          : "Войдите, чтобы открыть профиль. Пока это макет будущего кабинета."}
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {isRegister ? (
          <label className="field">
            <span>Имя</span>
            <input name="name" autoComplete="name" placeholder="Как к вам обращаться" />
          </label>
        ) : null}
        <label className="field">
          <span>Почта</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
          />
        </label>
        <label className="field">
          <span>Пароль</span>
          <input
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            placeholder="Не менее 8 символов"
          />
        </label>
      </div>

      <button type="submit" className="btn btn-primary mt-6 w-full">
        {isRegister ? "Создать аккаунт" : "Войти"}
      </button>

      {notice ? (
        <p className="mt-4 rounded-2xl bg-[var(--pine-soft)] px-4 py-3 text-sm leading-6 text-[var(--pine-deep)]" role="status">
          {notice}
        </p>
      ) : null}

      <p className="muted mt-5 text-sm">
        {isRegister ? "Уже есть аккаунт?" : "Ещё нет аккаунта?"}{" "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="font-bold text-[var(--pine-deep)] underline-offset-4 hover:underline"
        >
          {isRegister ? "Войти" : "Зарегистрироваться"}
        </Link>
      </p>
    </form>
  );
}
