import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { login } from "@/app/actions";

export const metadata = { title: "Log in – TaskVault" };

export default async function LoginPage({ searchParams }) {
  const { registered } = await searchParams;
  return (
    <main>
      <h1>Log in to TaskVault</h1>
      {registered && <p className="notice">Account created. Log in to continue.</p>}
      <AuthForm
        action={login}
        submit="Log in"
        fields={[
          { name: "username", label: "Username", type: "text", auto: "username" },
          { name: "password", label: "Password", type: "password", auto: "current-password" },
        ]}
      />
      <p>No account yet? <Link href="/register">Create one</Link></p>
    </main>
  );
}
