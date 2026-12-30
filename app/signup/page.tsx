import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { signUp } from "../login/actions";

export default function SignUpPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  return (
    <AuthForm title="Make an account" button="Sign up" action={signUp} passwordHelp="new-password" searchParams={searchParams}>
      <Link href="/login">I already have an account</Link>
    </AuthForm>
  );
}
