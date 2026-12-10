import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { register } from "@/app/actions";

export const metadata = { title: "Create account – TaskVault" };

export default function RegisterPage() {
  return (
    <main>
      <h1>Create your TaskVault account</h1>
      <AuthForm
        action={register}
        submit="Create account"
        fields={[
          { name: "username", label: "Username", type: "text", auto: "username" },
          { name: "email", label: "Email", type: "email", auto: "email" },
          { name: "password", label: "Password (8 to 72 characters)", type: "password", auto: "new-password" },
        ]}
      />
      <p>Already registered? <Link href="/login">Log in</Link></p>
    </main>
  );
}
