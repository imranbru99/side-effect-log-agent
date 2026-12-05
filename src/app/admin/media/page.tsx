import type { Metadata } from "next";
import { Title } from "@/components/bits";
import { MediaForm } from "@/components/forms";
import { stamp } from "@/lib/format";
import { prisma } from "@/lib/db";
import { deleteMedia } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Media register" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <article>
      <Title
        kicker="Media"
        title="A path register."
        lede="Type a path that already lives on this site, such as /brand/afterword-mark.svg. Afterword does not accept a file upload."
      />
      {saved ? <p className="ok-note">Path registered.</p> : null}
      <MediaForm />
      <table className="ledger">
        <caption>Registered paths</caption>
        <thead>
          <tr>
            <th>Name</th>
            <th>Path</th>
            <th>Mime</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                {asset.name}
                <div className="muted">{asset.note}</div>
              </td>
              <td>
                <a href={asset.path}>{asset.path}</a>
                <div className="muted">{stamp(asset.createdAt)}</div>
              </td>
              <td>{asset.mime}</td>
              <td>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={asset.id} />
                  <button className="btn btn-ghost" type="submit">
                    Remove
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}
