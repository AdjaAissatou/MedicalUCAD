"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { accueilParRole } from "@/lib/authz";

export type ChangementMdpState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

/**
 * Changement du mot de passe provisoire — valable pour **tous les rôles**
 * (étudiant comme personnel) lors de la première connexion. Après succès,
 * redirige vers l'accueil du rôle.
 */
export async function changerMotDePasseInitial(
  _prev: ChangementMdpState,
  formData: FormData
): Promise<ChangementMdpState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const nouveau = String(formData.get("nouveau") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (nouveau.length < 6) {
    return { fieldErrors: { nouveau: ["Au moins 6 caractères."] } };
  }
  if (nouveau !== confirmation) {
    return {
      fieldErrors: { confirmation: ["Les mots de passe ne correspondent pas."] },
    };
  }

  // Refuse de réutiliser le mot de passe provisoire actuel.
  const actuel = await prisma.user.findUnique({
    where: { id: user.id },
    select: { motDePasse: true },
  });
  if (actuel && (await bcrypt.compare(nouveau, actuel.motDePasse))) {
    return {
      fieldErrors: {
        nouveau: ["Choisissez un mot de passe différent du mot de passe provisoire."],
      },
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      motDePasse: await bcrypt.hash(nouveau, 10),
      motDePasseProvisoire: false,
    },
  });

  redirect(accueilParRole(user));
}
