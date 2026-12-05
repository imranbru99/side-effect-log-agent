import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function noteEnabled() {
  return (await getSetting("noteEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail] = await Promise.all([
    getSetting("companyName", "Afterword"),
    getSetting("supportEmail", "hello@afterword.test"),
  ]);
  return { companyName, supportEmail };
}
