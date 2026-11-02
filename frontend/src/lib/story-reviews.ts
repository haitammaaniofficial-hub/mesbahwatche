/**
 * Customer messages from the "LES AVIS" Instagram highlight, saved as screenshots in
 * /public/stories/avis. `quote` is the customer's own words, `fr` a French gloss when
 * they wrote in Darija or English.
 */
export interface StoryReview {
  src: string;
  channel: "Instagram" | "WhatsApp";
  quote: string;
  fr?: string;
  alt: string;
}

export const STORY_HIGHLIGHT_URL = "https://www.instagram.com/stories/highlights/17942066220136891/";

export const STORY_REVIEWS: StoryReview[] = [
  {
    src: "/stories/avis/avis-01.jpg",
    channel: "Instagram",
    quote: "I got mine",
    fr: "J’ai reçu la mienne",
    alt: "Photo d’un client au volant portant une montre carrée à cadran vert et bracelet vert",
  },
  {
    src: "/stories/avis/avis-02.jpg",
    channel: "Instagram",
    quote: "Choukraan, qualité waaera wlh",
    fr: "Merci, la qualité est top, vraiment",
    alt: "Message d’un client : « Raa wslaatni choukraan » puis « Choukraan qualité waaera wlh choukraan »",
  },
  {
    src: "/stories/avis/avis-03.jpg",
    channel: "Instagram",
    quote: "Hawa khouya wsalni zwin bzzf",
    fr: "Voilà mon frère, c’est arrivé, très beau",
    alt: "Photo d’un portefeuille noir matelassé reçu par une cliente, avec son message de remerciement",
  },
  {
    src: "/stories/avis/avis-04.jpg",
    channel: "WhatsApp",
    quote: "Tooooppp ❤️ Khdmaa nqiyaaa",
    fr: "Top ! Du travail soigné",
    alt: "Photo d’une montre carrée à cadran blanc dans son écrin bleu, envoyée par un client sur WhatsApp",
  },
  {
    src: "/stories/avis/avis-05.jpg",
    channel: "WhatsApp",
    quote: "Bonjour j’ai reçu ma commande, très belle 🤍",
    alt: "Photo de plusieurs porte-monnaie et coffrets reçus par une cliente sur WhatsApp",
  },
  {
    src: "/stories/avis/avis-06.jpg",
    channel: "WhatsApp",
    quote: "Merci",
    alt: "Photo de six montres dans leurs coffrets, reçues par un client",
  },
  {
    src: "/stories/avis/avis-07.jpg",
    channel: "Instagram",
    quote: "WORTH THE HYPE",
    fr: "Ça vaut vraiment le coup",
    alt: "Photo d’un couple portant deux montres noires assorties, à une terrasse de café",
  },
  {
    src: "/stories/avis/avis-08.jpg",
    channel: "Instagram",
    quote: "Thnku sm 🥰",
    fr: "Merci beaucoup !",
    alt: "Photo d’un petit sac monogrammé reçu par une cliente, avec son message de remerciement",
  },
  {
    src: "/stories/avis/avis-09.jpg",
    channel: "WhatsApp",
    quote: "Thnku so much bro",
    fr: "Merci beaucoup !",
    alt: "Photo de trois montres dans leurs écrins, reçues avec l’offre 1+1 = 3e offerte",
  },
  {
    src: "/stories/avis/avis-10.jpg",
    channel: "Instagram",
    quote: "3 portes-monnaie… dakchi ghzal, merci bcp 👌",
    fr: "Trois porte-monnaie commandés, tout est magnifique, merci beaucoup",
    alt: "Message d’un client ayant commandé trois porte-monnaie sur WhatsApp et ravi du résultat",
  },
  {
    src: "/stories/avis/avis-11.jpg",
    channel: "Instagram",
    quote: "The order has arrived and it’s beautiful! The quality is amazing too",
    fr: "La commande est arrivée, elle est magnifique ! La qualité est incroyable aussi",
    alt: "Photo d’un portefeuille camel à chaîne dorée reçu par une cliente, avec son message",
  },
];
