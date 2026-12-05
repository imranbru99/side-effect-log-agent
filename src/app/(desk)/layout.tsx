import { headers } from "next/headers";
import { DeskFrame } from "@/components/shells";
import { requireUser } from "@/lib/session";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const path = (await headers()).get("x-pathname") ?? "";
  return (
    <DeskFrame user={user} path={path}>
      {children}
    </DeskFrame>
  );
}
