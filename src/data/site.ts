/**
 * Informations du site à un seul endroit.
 * Les champs à `null` ne sont pas affichés : les renseigner avant la mise en ligne.
 */
export const site = {
    name: "Hugo Ferreira",
    /** Adresse officielle du site : la version avec www, vers laquelle Vercel redirige. */
    url: "https://www.hugo-ferreira.fr",
    /** Ville de rattachement, utilisée pour le référencement local. */
    city: "Compiègne",
    postalCode: "60200",
    region: "Hauts-de-France",
    department: "Oise",

    /** Vidéo de présentation, affichée dans l'accueil. Un encadré « Vidéo à venir » s'affiche tant que src est null. */
    video: {
        src: "/videos/presentation.mp4" as string | null,
        poster: "/videos/presentation-miniature.webp" as string | null,
        title: "Vos clients vous cherchent sur Google : voici les 3 étapes pour que ce soit vous qu'ils choisissent",
    },

    legal: {
        address: null as string | null,
        email: null as string | null,
        phone: null as string | null,
        /** À ajouter après l'immatriculation (janvier 2027). */
        siret: null as string | null,
        host: null as { name: string; address: string; phone: string } | null,
    },
};
