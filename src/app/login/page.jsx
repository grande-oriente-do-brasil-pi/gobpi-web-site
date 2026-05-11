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
    let valid = false;
    try {
      JSON.parse(raw);
      valid = true;
    } catch {
      // cookie malformado — exibe o formulário
    }
    if (valid) redirect("/portal");
  }

  return <LoginForm />;
}
