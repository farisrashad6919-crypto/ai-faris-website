import { redirect } from "next/navigation";

import { Flash, Label, PageTitle, Panel, first } from "@/features/ielts/components/ui";
import { isAdmin, isAdminConfigured } from "@/features/ielts/auth";
import { loginAction } from "@/features/ielts/admin-actions";

export const metadata = { title: "Teacher sign in" };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await isAdmin()) redirect("/ielts/admin");
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-md">
      <PageTitle eyebrow="Teacher area" title="Sign in" />
      <Flash error={first(sp.error)} />
      {!isAdminConfigured() ? (
        <Panel><p className="text-base leading-7">The admin password is not set on the server. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET, then reload.</p></Panel>
      ) : (
        <Panel>
          <form action={loginAction} className="flex flex-col gap-4">
            <div>
              <Label htmlFor="password">Password</Label>
              <input autoComplete="current-password" className="premium-input" id="password" name="password" required type="password" />
            </div>
            <div><button className="button-primary" type="submit">Sign in</button></div>
          </form>
        </Panel>
      )}
    </div>
  );
}
