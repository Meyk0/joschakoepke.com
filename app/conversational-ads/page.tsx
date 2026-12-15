import type { Metadata } from "next";
import Demo from "./Demo";

const title = "What if ads could prove they fit? | Joscha Koepke";
const description = "One bag, two questions. Check whether it fits both airlines, compare the price with baggage fees, then try a backpack you already own.";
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
