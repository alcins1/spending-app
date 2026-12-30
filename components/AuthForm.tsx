import { Suspense } from "react";

const MESSAGES: Record<string, string> = {
  wrong: "The email or password is not correct.",
  weak: "Please use a real email and a password of at least 10 letters.",
  failed: "Could not make the account. Please try again later.",
  "check-email": "Check your email and press the link in it. Then log in.",
  link: "That link is old or already used. Please log in or try again.",
};

type Search = Promise<{ message?: string }>;

type Props = {
  title: string;
  button: string;
  action: (form: FormData) => Promise<void>;
  passwordHelp: "current-password" | "new-password";
  searchParams: Search;
  children: React.ReactNode;
};

async function Message({ searchParams }: { searchParams: Search }) {
  const { message } = await searchParams;
  return message && MESSAGES[message] ? <p role="alert">{MESSAGES[message]}</p> : null;
}

const box = "mt-1 w-full rounded-lg border border-gray-300 bg-white p-2";

export function AuthForm({ title, button, action, passwordHelp, searchParams, children }: Props) {
  return (
    <main className="mx-auto max-w-sm p-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <form action={action} className="mt-4 space-y-3">
        <label className="block">
          Email
          <input className={box} name="email" type="email" required autoComplete="email" />
        </label>
        <label className="block">
          Password
          <input className={box} name="password" type="password" required autoComplete={passwordHelp} />
        </label>
        <Suspense>
          <Message searchParams={searchParams} />
        </Suspense>
        <button className="rounded-lg bg-emerald-800 px-4 py-2 text-white">{button}</button>
      </form>
      <div className="mt-4 text-emerald-800">{children}</div>
    </main>
  );
}
