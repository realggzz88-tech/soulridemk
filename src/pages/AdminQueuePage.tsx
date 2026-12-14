import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Seo from "@/components/Seo";

interface SubmissionRow {
  id: string;
  name: string;
  status: string;
  story: string;
  lat: number;
  lng: number;
  created_at: string;
}

export default function AdminQueuePage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<SubmissionRow[] | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabaseConfigured || !user) return;
    let live = true;
    const db = supabase as unknown as {
      from: (table: string) => {
        select: (columns: string) => {
          eq: (column: string, value: string) => {
            order: (column: string, opts: { ascending: boolean }) => Promise<{ data: SubmissionRow[] | null; error: { message: string } | null }>;
          };
        };
      };
    };
    db
      .from("spot_submissions")
      .select("id,name,status,story,lat,lng,created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (!live) return;
        if (error) setMessage(error.message);
        else setRows(data ?? []);
      });
    return () => {
      live = false;
    };
  }, [user]);

  async function decide(id: string, status: "approved" | "rejected") {
    const db = supabase as unknown as {
      rpc: (fn: string, args: { p_id: string; p_status: string }) => Promise<{ error: { message: string } | null }>;
    };
    const { error } = await db.rpc("decide_spot_submission", { p_id: id, p_status: status });
    if (error) {
      setMessage(error.message);
      return;
    }
    setRows((current) => current?.filter((row) => row.id !== id) ?? []);
  }

  return (
    <div className="mx-auto w-full max-w-content px-4 py-8 sm:px-6">
      <Seo title="Модерација" description="Ред за преглед на предложени места." path="/admin" noindex />
      <h1 className="font-display text-[31px] font-extrabold">Ред за преглед</h1>
      <p className="mt-2 text-sm text-muted-foreground">Само администратор одобрува или одбива. Нема примерни редови.</p>
      {!supabaseConfigured && <p className="mt-6">Бекендот не е поставен.</p>}
      {supabaseConfigured && !user && <p className="mt-6">Најави се со администраторска сметка.</p>}
      {message && <p className="mt-4 text-sm text-destructive">{message}</p>}
      {rows && rows.length === 0 && <p className="mt-6">Нема предлози што чекаат.</p>}
      <ul className="mt-6 flex flex-col gap-4">
        {rows?.map((row) => (
          <li key={row.id} className="rounded-lg border border-border bg-card p-4">
            <h2 className="font-display text-xl">{row.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {row.lat.toFixed(4)}, {row.lng.toFixed(4)}
            </p>
            <p className="mt-2 text-sm">{row.story}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground" onClick={() => void decide(row.id, "approved")}>
                Одобри
              </button>
              <button type="button" className="inline-flex h-11 items-center rounded-lg border border-input px-4 font-semibold" onClick={() => void decide(row.id, "rejected")}>
                Одбиј
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
