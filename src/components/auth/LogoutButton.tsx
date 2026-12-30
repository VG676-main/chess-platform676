import { logoutAction } from "@/server/actions";

export function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <form action={logoutAction}>
      <button type="submit" className={`btn btn-ghost min-h-11 px-4 ${className}`.trim()}>
        Выйти
      </button>
    </form>
  );
}
