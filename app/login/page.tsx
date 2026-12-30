import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { logIn } from "./actions";

export default function LoginPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  return (
    <AuthForm title="Log in" button="Log in" action={logIn} passwordHelp="current-password" searchParams={searchParams}>
      <Link href="/signup">Make a new account</Link>
      <br />
      <Link href="/forgot">I forgot my password</Link>
    </AuthForm>
  );
}
