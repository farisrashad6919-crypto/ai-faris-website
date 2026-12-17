import Link from "next/link";
import { Panel, PageTitle } from "@/features/ielts/components/ui";

export default function IeltsHome() {
  return <><PageTitle eyebrow="IELTS with Faris" title="Your IELTS practice">Write an answer and send it to Faris to mark.</PageTitle>
    <Panel><Link className="button-primary" href="/ielts/login">Sign in</Link></Panel></>;
}
