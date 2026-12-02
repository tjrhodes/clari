/**
 * How clari handles the reader's data, in the page's language.
 * Open to everyone, signed in or not.
 */
import { dictionary } from "@/lib/i18n/dictionary";

/** Each section of the privacy text, in order. */
export default async function PrivacyPage() {
  const { privacy } = await dictionary();
  return (
    <main className="wrap py-8 space-y-6 max-w-2xl!">
      <h1 className="text-4xl">{privacy.title}</h1>
      {privacy.sections.map((section) => (
        <section key={section.heading} className="space-y-2">
          <h2 className="text-xl">{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </main>
  );
}
