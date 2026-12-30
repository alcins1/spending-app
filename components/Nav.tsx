import Link from "next/link";
import { logOut } from "@/app/login/actions";

export function Nav() {
  return (
    <nav className="mx-auto flex max-w-xl gap-4 p-4 text-emerald-800">
      <Link href="/">Home</Link>
      <Link href="/ask">Ask AI</Link>
      <Link href="/notes">Notes</Link>
      <Link href="/about">About</Link>
      <Link href="/account">Account</Link>
      <form action={logOut} className="ml-auto">
        <button className="underline">Log out</button>
      </form>
    </nav>
  );
}
