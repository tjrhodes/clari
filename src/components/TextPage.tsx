/** A plain page of titled sections: the privacy page and the terms share it. */
import { PageHead } from "./PageHead";

type TextPageProps = { title: string; sections: { heading: string; body: string }[] };

/** The title band, then each section in a column narrow enough to read comfortably, on the page's left edge. */
export function TextPage({ title, sections }: TextPageProps) {
  return (
    <main>
      <PageHead title={title} />
      <div className="wrap py-6 md:py-8">
        <div className="max-w-2xl space-y-6">
          {sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="text-xl">{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
