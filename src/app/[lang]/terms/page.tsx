/** clari's terms of use, in the page's language. Open to everyone. */
import { TextPage } from "@/components/TextPage";
import { dictionary } from "@/lib/i18n/dictionary";

export default async function TermsPage() {
  const { terms } = await dictionary();
  return <TextPage title={terms.title} sections={terms.sections} />;
}
