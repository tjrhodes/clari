/** How clari handles the reader's data, in the page's language. Open to everyone. */
import { TextPage } from "@/components/TextPage";
import { dictionary } from "@/lib/i18n/dictionary";

export default async function PrivacyPage() {
  const { privacy } = await dictionary();
  return <TextPage title={privacy.title} sections={privacy.sections} />;
}
