import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { estEtudiant } from "@/lib/authz";
import { EtudiantShell } from "@/components/etudiant/etudiant-shell";
import { MotDePasseProvisoire } from "@/components/etudiant/mot-de-passe-provisoire";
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

  const [notifications, compte] = await Promise.all([
    prisma.notification.count({ where: { userId: user.id, lu: false } }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { motDePasseProvisoire: true },
    }),
  ]);

  return (
    <EtudiantShell user={user} notifications={notifications}>
      <PushRegistrar />
      {compte?.motDePasseProvisoire ? (
        <MotDePasseProvisoire prenom={user.prenom} />
      ) : (
        children
      )}
    </EtudiantShell>
  );
}
