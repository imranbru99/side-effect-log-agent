import { SiteFrame } from "@/components/shells";
import { getSessionUser } from "@/lib/session";
import { publicBrand } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand()]);
  return (
    <SiteFrame user={user} supportEmail={brand.supportEmail}>
      {children}
    </SiteFrame>
  );
}
