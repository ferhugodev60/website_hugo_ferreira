"use server";

import { Resend } from "resend";
import {
    activityOptions,
    budgetOptions,
    featureOptions,
    labelOf,
    projectOptions,
    timelineOptions,
    type QuotePayload,
} from "@/data/quote";

const MAX_LENGTH = { name: 100, email: 200, phone: 30, company: 120, message: 2000 };
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

/** Nettoie un champ d'une seule ligne (pas de saut de ligne dans un sujet d'email). */
const singleLine = (value: unknown) =>
    typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim() : "";

/** Envoie une demande de devis : les réponses aux questions, puis les coordonnées. */
export async function sendQuote(formData: QuotePayload) {
    try {
        // Un robot a rempli le champ piège : on répond « ok » sans rien envoyer
        if (formData?.website) return { success: true };

        // Les réponses doivent correspondre aux choix proposés dans le formulaire
        const project = labelOf(projectOptions, singleLine(formData?.project));
        const activity = labelOf(activityOptions, singleLine(formData?.activity));
        const budget = labelOf(budgetOptions, singleLine(formData?.budget));
        const timeline = labelOf(timelineOptions, singleLine(formData?.timeline));
        const rawFeatures = Array.isArray(formData?.features) ? formData.features.slice(0, featureOptions.length) : [];
        const features = rawFeatures
            .map((id) => labelOf(featureOptions, singleLine(id)))
            .filter((label): label is NonNullable<typeof label> => Boolean(label));

        const name = singleLine(formData?.name);
        const email = singleLine(formData?.email);
        const phone = singleLine(formData?.phone);
        const company = singleLine(formData?.company);
        const message = typeof formData?.message === "string" ? formData.message.trim() : "";

        const isValid =
            project && activity && budget && timeline &&
            name.length > 0 && name.length <= MAX_LENGTH.name &&
            email.length <= MAX_LENGTH.email && EMAIL_PATTERN.test(email) &&
            phone.length <= MAX_LENGTH.phone &&
            company.length <= MAX_LENGTH.company &&
            message.length <= MAX_LENGTH.message;

        if (!isValid) return { success: false, error: "Champs invalides" };

        const rows: [string, string][] = [
            ["Projet", project],
            ["Activité", company ? `${activity} (${company})` : activity],
            ["Fonctionnalités", features.length ? features.join(", ") : "aucune précisée"],
            ["Budget", budget],
            ["Délai", timeline],
            ["Nom", name],
            ["Email", email],
            ["Téléphone", phone || "non renseigné"],
        ];

        const resend = new Resend(process.env.RESEND_API_KEY);
        const { data, error } = await resend.emails.send({
            from: "Site hugo-ferreira.fr <contact@hugo-ferreira.fr>",
            to: ["ferreira.hugo602@gmail.com"],
            subject: `Demande de devis : ${project}, ${name}`,
            replyTo: email,
            text: `${rows.map(([key, value]) => `${key} : ${value}`).join("\n")}\n\n${message || "Pas de message."}`,
            html: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Nouvelle demande de devis</h2>
          <table style="border-collapse: collapse;">
            ${rows
                .map(
                    ([key, value]) =>
                        `<tr><td style="padding: 4px 16px 4px 0; color: #666;">${key}</td><td style="padding: 4px 0;"><strong>${escapeHtml(value)}</strong></td></tr>`
                )
                .join("")}
          </table>
          <hr />
          <p style="white-space: pre-wrap;">${message ? escapeHtml(message) : "<em>Pas de message.</em>"}</p>
        </div>
      `,
        });

        if (error) {
            console.error("Erreur API Resend:", error);
            return { success: false, error: "Envoi impossible" };
        }

        return { success: true, id: data?.id };
    } catch (error) {
        console.error("Erreur critique serveur:", error);
        return { success: false, error: "Envoi impossible" };
    }
}
