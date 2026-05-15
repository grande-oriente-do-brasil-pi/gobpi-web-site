import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Portal do Irmão - Login",
  description:
    "Acesso restrito para maçons ativos do Grande Oriente do Brasil - Piauí.",
};

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/portal");
  return <LoginForm />;
}
