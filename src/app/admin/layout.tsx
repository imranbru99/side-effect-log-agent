import { headers } from "next/headers";
import { OfficeFrame } from "@/components/shells";
import { requireOffice } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireOffice();
  const path = (await headers()).get("x-pathname") ?? "";
  return (
    <OfficeFrame user={user} path={path}>
      {children}
    </OfficeFrame>
  );
}
