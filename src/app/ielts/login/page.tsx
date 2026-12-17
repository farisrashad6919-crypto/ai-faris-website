import { LoginForm } from "@/features/ielts/components/login-form";
import { Panel, PageTitle } from "@/features/ielts/components/ui";
import { portalConfig } from "@/features/ielts/supabase";

export default function Login() {
  const available = !!portalConfig();
  return <><PageTitle eyebrow="Student area" title="Sign in">For students who work with Faris.</PageTitle>
    <Panel>{available ? <LoginForm /> : <p className="font-semibold" role="status">The student area is not open yet.</p>}</Panel></>;
}
