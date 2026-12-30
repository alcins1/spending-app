import { Suspense } from "react";
import { sendLink } from "./actions";

type Props = { searchParams: Promise<{ message?: string }> };

async function Message({ searchParams }: Props) {
  const { message } = await searchParams;
  return message ? <p role="alert">If this email has an account, a link is on its way.</p> : null;
}

export default function ForgotPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-sm p-4">
      <h1 className="text-2xl font-bold">Forgot your password?</h1>
      <form action={sendLink} className="mt-4 space-y-3">
        <label className="block">
          Email
          <input name="email" type="email" required className="mt-1 w-full rounded-lg border bg-white p-2" />
        </label>
        <Suspense>
          <Message searchParams={searchParams} />
        </Suspense>
        <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Send link</button>
      </form>
    </main>
  );
}
