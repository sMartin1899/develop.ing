import { redirect } from "next/navigation";

// The summary has three pages; /summary opens the first one.
export default function SummaryPage() {
  redirect("/summary/ranking");
}
