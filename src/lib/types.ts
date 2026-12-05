export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnShare: boolean;
  active: boolean;
  role: AppRole;
  permissions: string[];
};

export type FormState = { error: string; ok?: string };

export const emptyForm: FormState = { error: "" };
