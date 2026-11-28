import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { peutAccederModule, accueilParRole } from "@/lib/authz";

// Garde d'accès au module « Ordonnances » (médecin : prescription ;
// pharmacien : dispensation).
export default async function OrdonnancesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!peutAccederModule(user, "ordonnances")) redirect(accueilParRole(user));
  return <>{children}</>;
}
