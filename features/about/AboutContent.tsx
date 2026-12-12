import type { getDocumentCopy } from "./public-documents";
import { EffortGoLinkButton, FlashMapleLinkButton } from "./WebSiteLinkButton";

const sections = [
  ["s1Title", "s1Body"],
  ["s2Title", "s2Body"],
  ["s3Title", "s3Body"],
  ["s4Title", "s4Body"],
] as const;

export function AboutContent({
  page,
  homeHref,
}: {
  page: ReturnType<typeof getDocumentCopy>;
  homeHref?: string;
}) {
  return (
    <div className="space-y-4">
      {sections.map(([titleKey, bodyKey]) => (
        <section key={titleKey}>
          <h2 className="text-lg font-semibold">{page[titleKey]}</h2>
          <p className="mt-2 text-md leading-6 text-muted-foreground">{page[bodyKey]}</p>
        </section>
      ))}
      {"s5Title" in page && (
        <section>
          <h2 className="text-lg font-semibold">{page.s5Title}</h2>
          <p className="mt-2 text-md leading-6 text-muted-foreground">
            {page.s5Body}{" "}
            <FlashMapleLinkButton href={homeHref} />{page.s5SentenceEnd}
            <br />
            {page.s5MoreApps}{" "}
            <EffortGoLinkButton />{page.s5SentenceEnd}
          </p>
        </section>
      )}
    </div>
  );
}
