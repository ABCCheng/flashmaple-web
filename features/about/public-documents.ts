import type { Dictionary } from "@/lib/i18n";

export const publicDocuments = ["about", "privacy", "terms"] as const;
export type PublicDocument = (typeof publicDocuments)[number];

const documentKeys = {
  about: "aboutAppPage",
  privacy: "privacyPolicy",
  terms: "termsPage",
} as const;

export function getDocumentCopy(dictionary: Dictionary, document: PublicDocument) {
  return dictionary[documentKeys[document]];
}
