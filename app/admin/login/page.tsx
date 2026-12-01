import { redirect } from "next/navigation";
import { estAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = { title: "Connexion admin", robots: { index: false } };

export default async function LoginPage() {
  if (await estAdmin()) redirect("/admin");
  return (
    <main className="etape">
      <div className="etape__carte">
        <h1 className="titre-admin">Espace admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
