import type { Metadata } from "next";
import Demo from "./Demo";

const title = "What if ads could prove they fit? | Joscha Koepke";
const description = "Try an interactive ad that checks a suitcase against two flights, then see what happens when you already have a bag that fits.";
const url = "https://www.joschakoepke.com/conversational-ads";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", siteName: "Joscha Koepke" },
  twitter: { title, description, card: "summary_large_image" },
};

export default function ConversationalAds() {
  return <Demo />;
}
