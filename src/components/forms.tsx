"use client";

import { useActionState } from "react";
import { emptyForm, type FormState } from "@/lib/types";
import { login, register } from "@/server/auth-actions";
import { deleteNote, saveNote } from "@/server/note-actions";
import { sendContact, updatePreferences, updateProfile } from "@/server/account-actions";
import {
  createNotice,
  createUser,
  deleteUser,
  saveMedia,
  savePlan,
  savePost,
  saveTestimonial,
  updateRole,
  updateSettings,
  updateUser,
} from "@/server/admin-actions";

function Pending({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button className="btn btn-amber" type="submit" disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, emptyForm);
  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <Pending pending={pending} label="Sign in" />
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" autoComplete="name" required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      <Pending pending={pending} label="Open a daybook" />
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendContact, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" defaultValue={name} required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label className="field">
        <span>Subject</span>
        <input name="subject" type="text" required />
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" required />
      </label>
      <Pending pending={pending} label="Send the note" />
    </form>
  );
}

type Person = { id: string; name: string; email: string };
type NoteValues = { id: string; medicineName: string; symptomWord: string; notedOn: string; userId: string };

export function NoteForm({ note, people }: { note?: NoteValues; people: Person[] | null }) {
  const [state, action, pending] = useActionState(saveNote, emptyForm);
  return (
    <form action={action}>
      {note ? <input type="hidden" name="noteId" value={note.id} /> : null}
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      {people ? (
        <label className="field">
          <span>Daybook</span>
          <select name="userId" defaultValue={note?.userId || people[0]?.id}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="field">
        <span>Medicine name, as printed on the bottle</span>
        <input name="medicineName" type="text" defaultValue={note?.medicineName ?? ""} maxLength={80} />
        <small>Leave this and the symptom word empty only for the single blank note.</small>
      </label>
      <label className="field">
        <span>Symptom word noticed that day</span>
        <input name="symptomWord" type="text" defaultValue={note?.symptomWord ?? ""} maxLength={40} />
      </label>
      <label className="field">
        <span>Day</span>
        <input name="notedOn" type="date" defaultValue={note?.notedOn ?? ""} required />
      </label>
      <Pending pending={pending} label={note ? "Save note" : "File note"} />
    </form>
  );
}

export function DeleteNoteForm({ noteId }: { noteId: string }) {
  const [state, action, pending] = useActionState(deleteNote, emptyForm);
  return (
    <form action={action}>
      <input type="hidden" name="noteId" value={noteId} />
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <button className="btn btn-ghost" type="submit" disabled={pending}>
        {pending ? "Removing…" : "Remove this note"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
}: {
  name: string;
  phone: string;
  address: string;
}) {
  const [state, action, pending] = useActionState(updateProfile, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" defaultValue={name} required />
      </label>
      <label className="field">
        <span>Phone</span>
        <input name="phone" type="text" defaultValue={phone} />
      </label>
      <label className="field">
        <span>Address</span>
        <input name="address" type="text" defaultValue={address} />
      </label>
      <label className="field">
        <span>New password</span>
        <input name="password" type="password" autoComplete="new-password" />
        <small>Leave blank to keep the current password.</small>
      </label>
      <Pending pending={pending} label="Save profile" />
    </form>
  );
}

export function PreferenceForm({ notifyOnShare }: { notifyOnShare: boolean }) {
  const [state, action, pending] = useActionState(updatePreferences, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="check">
        <input type="checkbox" name="notifyOnShare" value="true" defaultChecked={notifyOnShare} />
        <span>Leave an in-app notice when a share line is filed for the first time on a medicine and word.</span>
      </label>
      <Pending pending={pending} label="Save preferences" />
    </form>
  );
}

export function SettingsForm({
  companyName,
  supportEmail,
  enabled,
}: {
  companyName: string;
  supportEmail: string;
  enabled: boolean;
}) {
  const [state, action, pending] = useActionState(updateSettings, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="check">
        <input type="checkbox" name="noteEnabled" value="true" defaultChecked={enabled} />
        <span>noteEnabled. When this is off, SIDE_NOTE records a skip and does not write the share sentence.</span>
      </label>
      <label className="field">
        <span>Public name</span>
        <input name="companyName" type="text" defaultValue={companyName} required />
      </label>
      <label className="field">
        <span>Support email</span>
        <input name="supportEmail" type="email" defaultValue={supportEmail} required />
      </label>
      <Pending pending={pending} label="Save settings" />
    </form>
  );
}

export function UserCreateForm({ roles }: { roles: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createUser, emptyForm);
  const member = roles.find((role) => role.name === "USER")?.id || roles[0]?.id;
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" required />
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      <label className="field">
        <span>Role</span>
        <select name="roleId" defaultValue={member}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
        <small>Staff who choose anything other than USER are refused. The account stays uncreated.</small>
      </label>
      <Pending pending={pending} label="Create account" />
    </form>
  );
}

export function UserEditForm({
  user,
  roles,
}: {
  user: { id: string; name: string; phone: string; address: string; active: boolean; roleId: string };
  roles: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState(updateUser, emptyForm);
  return (
    <form action={action}>
      <input type="hidden" name="userId" value={user.id} />
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" defaultValue={user.name} required />
      </label>
      <label className="field">
        <span>Phone</span>
        <input name="phone" type="text" defaultValue={user.phone} />
      </label>
      <label className="field">
        <span>Address</span>
        <input name="address" type="text" defaultValue={user.address} />
      </label>
      <label className="field">
        <span>Role</span>
        <select name="roleId" defaultValue={user.roleId}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
        <small>Changing this role is refused for staff, even if the control is visible.</small>
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user.active} />
        <span>Account is active</span>
      </label>
      <label className="field">
        <span>Reset password</span>
        <input name="password" type="password" autoComplete="new-password" />
        <small>Admins only. Leave blank to keep the current password.</small>
      </label>
      <Pending pending={pending} label="Save account" />
    </form>
  );
}

export function DeleteUserForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState(deleteUser, emptyForm);
  return (
    <form action={action}>
      <input type="hidden" name="userId" value={userId} />
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <button className="btn btn-ghost" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Delete this account"}
      </button>
    </form>
  );
}

export function RoleForm({
  role,
  permissions,
  selected,
}: {
  role: { id: string; name: string; description: string };
  permissions: { id: string; key: string; name: string }[];
  selected: string[];
}) {
  const [state, action, pending] = useActionState(updateRole, emptyForm);
  return (
    <form action={action}>
      <input type="hidden" name="roleId" value={role.id} />
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <p>
        <strong>{role.name}</strong>
      </p>
      <label className="field">
        <span>Description</span>
        <textarea name="description" defaultValue={role.description} />
      </label>
      <fieldset>
        <legend className="kicker">Permissions</legend>
        {permissions.map((permission) => (
          <label className="check" key={permission.id}>
            <input
              type="checkbox"
              name="permissionId"
              value={permission.id}
              defaultChecked={selected.includes(permission.id)}
            />
            <span>
              {permission.name} <span className="muted">({permission.key})</span>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="muted">Staff who save this form are refused. The role is left unchanged.</p>
      <Pending pending={pending} label="Save role" />
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, emptyForm);
  return (
    <form action={action}>
      {post ? <input type="hidden" name="postId" value={post.id} /> : null}
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Title</span>
        <input name="title" type="text" defaultValue={post?.title ?? ""} required />
      </label>
      <label className="field">
        <span>Slug</span>
        <input name="slug" type="text" defaultValue={post?.slug ?? ""} />
      </label>
      <label className="field">
        <span>Excerpt</span>
        <textarea name="excerpt" defaultValue={post?.excerpt ?? ""} />
      </label>
      <label className="field">
        <span>Body</span>
        <textarea name="content" defaultValue={post?.content ?? ""} />
      </label>
      <label className="field">
        <span>Author name</span>
        <input name="authorName" type="text" defaultValue={post?.authorName ?? ""} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? false} />
        <span>Published</span>
      </label>
      <Pending pending={pending} label="Save post" />
    </form>
  );
}

export function TestimonialForm({
  item,
}: {
  item?: { id: string; name: string; role: string; quote: string; sortOrder: number; published: boolean };
}) {
  const [state, action, pending] = useActionState(saveTestimonial, emptyForm);
  return (
    <form action={action}>
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" defaultValue={item?.name ?? ""} required />
      </label>
      <label className="field">
        <span>Role</span>
        <input name="role" type="text" defaultValue={item?.role ?? ""} required />
      </label>
      <label className="field">
        <span>Quote</span>
        <textarea name="quote" defaultValue={item?.quote ?? ""} required />
      </label>
      <label className="field">
        <span>Sort order</span>
        <input name="sortOrder" type="number" defaultValue={item?.sortOrder ?? 0} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={item?.published ?? true} />
        <span>Published</span>
      </label>
      <Pending pending={pending} label="Save quote" />
    </form>
  );
}

export function PlanForm({
  plan,
}: {
  plan?: {
    id: string;
    name: string;
    priceCents: number;
    period: string;
    description: string;
    features: string;
    sortOrder: number;
    highlighted: boolean;
  };
}) {
  const [state, action, pending] = useActionState(savePlan, emptyForm);
  return (
    <form action={action}>
      {plan ? <input type="hidden" name="id" value={plan.id} /> : null}
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" defaultValue={plan?.name ?? ""} required />
      </label>
      <label className="field">
        <span>Price label in cents</span>
        <input name="priceCents" type="number" min={0} defaultValue={plan?.priceCents ?? 0} required />
      </label>
      <label className="field">
        <span>Period</span>
        <input name="period" type="text" defaultValue={plan?.period ?? "month"} required />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea name="description" defaultValue={plan?.description ?? ""} />
      </label>
      <label className="field">
        <span>Features, one per line</span>
        <textarea name="features" defaultValue={plan?.features ?? ""} />
      </label>
      <label className="field">
        <span>Sort order</span>
        <input name="sortOrder" type="number" defaultValue={plan?.sortOrder ?? 0} />
      </label>
      <label className="check">
        <input type="checkbox" name="highlighted" defaultChecked={plan?.highlighted ?? false} />
        <span>Highlight on the public page</span>
      </label>
      <Pending pending={pending} label="Save price label" />
    </form>
  );
}

export function MediaForm() {
  const [state, action, pending] = useActionState(saveMedia, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Name</span>
        <input name="name" type="text" required />
      </label>
      <label className="field">
        <span>Path</span>
        <input name="path" type="text" placeholder="/brand/afterword-mark.svg" required />
        <small>A path already on this site. Afterword does not upload files.</small>
      </label>
      <label className="field">
        <span>Mime type</span>
        <input name="mime" type="text" placeholder="image/svg+xml" required />
      </label>
      <label className="field">
        <span>Note</span>
        <input name="note" type="text" />
      </label>
      <Pending pending={pending} label="Register path" />
    </form>
  );
}

export function NoticeForm({ people }: { people: Person[] }) {
  const [state, action, pending] = useActionState(createNotice, emptyForm);
  return (
    <form action={action}>
      {state.error ? <p className="alert" role="alert">{state.error}</p> : null}
      <label className="field">
        <span>Who</span>
        <select name="userId" defaultValue="all">
          <option value="all">Every active account</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Title</span>
        <input name="title" type="text" required />
      </label>
      <label className="field">
        <span>Body</span>
        <textarea name="body" required />
      </label>
      <Pending pending={pending} label="Leave the notice" />
    </form>
  );
}

export type { FormState };
