import { Suspense } from "react";
import { savePassword } from "../forgot/actions";

type Props = { searchParams: Promise<{ message?: string }> };

async function Message({ searchParams }: Props) {
  const { message } = await searchParams;
  return message ? <p role="alert">Please choose a new password of at least 10 letters.</p> : null;
}

export default function NewPasswordPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-sm p-4">
      <h1 className="text-2xl font-bold">Choose a new password</h1>
      <form action={savePassword} className="mt-4 space-y-3">
        <label className="block">
          New password
          <input name="password" type="password" required minLength={10} autoComplete="new-password" className="mt-1 w-full rounded-lg border bg-white p-2" />
        </label>
        <Suspense>
          <Message searchParams={searchParams} />
        </Suspense>
        <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">Save</button>
      </form>
    </main>
  );
}
