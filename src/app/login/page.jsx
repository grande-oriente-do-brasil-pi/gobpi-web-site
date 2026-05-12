import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Portal do Irmão — Login",
  description: "Acesso restrito para membros do Grande Oriente do Brasil - Piauí.",
};

export default async function LoginPage() {
  const cookieStore = await cookies();
  const raw = cookieStore.get("member_session")?.value;

  if (raw) {
    try {
      const session = JSON.parse(raw);
      if (session?.cim && session?.name) redirect("/portal");
    } catch {
      // cookie malformado — exibe o formulário
    }
  }

  return <LoginForm />;
}
