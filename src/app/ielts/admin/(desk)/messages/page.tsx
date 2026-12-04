import { PageTitle, Panel, formatDate } from "@/features/ielts/components/ui";
import { getStore } from "@/features/ielts/store";

export const metadata = { title: "Messages" };

const SHOWN = ["fullName", "email", "whatsapp", "telegram", "track", "offerType", "currentLevel", "goal", "nationality", "age", "preferredLanguage", "sourcePage"];

export default async function Messages() {
  const messages = await getStore().listContacts();
  return (
    <>
      <PageTitle eyebrow="Teacher desk" title="Contact form messages">Enquiries from the main site contact form, newest first.</PageTitle>
      {messages.length === 0 ? <Panel><p className="muted-copy text-base">No messages saved yet.</p></Panel> : (
        <ul className="flex flex-col gap-3">
          {messages.map((m) => (
            <li key={m.id}>
              <Panel as="div" className="!p-4">
                <p className="muted-copy mb-2 text-xs">{formatDate(m.createdAt)}</p>
                <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[9rem_1fr]">
                  {SHOWN.filter((k) => m.payload[k]).map((k) => (
                    <div className="contents" key={k}><dt className="font-semibold text-primary">{k}</dt><dd className="break-words">{String(m.payload[k])}</dd></div>
                  ))}
                </dl>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
