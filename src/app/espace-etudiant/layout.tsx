import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { estEtudiant } from "@/lib/authz";
import { EtudiantShell } from "@/components/etudiant/etudiant-shell";
import { PushRegistrar } from "@/components/etudiant/push-registrar";

export default async function EspaceEtudiantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  // Réservé aux comptes étudiants ; le personnel est renvoyé vers son espace.
  if (!estEtudiant(user)) redirect("/tableau-de-bord");
  // Première connexion : changement de mot de passe obligatoire.
  if (user.motDePasseProvisoire) redirect("/changer-mot-de-passe");

  const notifications = await prisma.notification.count({
    where: { userId: user.id, lu: false },
  });

  return (
    <EtudiantShell user={user} notifications={notifications}>
      <PushRegistrar />
      {children}
    </EtudiantShell>
  );
}
