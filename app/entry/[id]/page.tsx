import { notFound } from "next/navigation";
import { EntryEditor } from "@/components/EntryEditor";
import { getEntry } from "@/lib/entries";

type Props = { params: { id: string } };

export default async function EntryPage({ params }: Props) {
  const { id } = params;
  const entry = await getEntry(id);
  if (!entry) notFound();
  return <EntryEditor initial={entry} />;
}
