import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { arabicError } from "@/lib/auth-ids";
import { fetchRecordPage, type RecordCursor, type RecordQuery } from "@/lib/paged-records";

export function usePagedRecords<T extends RecordCursor>(options: RecordQuery, version = "") {
  const [rows, setRows] = useState<T[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(true);
  const generation = useRef(0);
  const lock = useRef(false);
  const key = JSON.stringify(options);
  const load = useCallback(async (cursor?: RecordCursor) => {
    if (cursor && lock.current) return;
    const request = cursor ? generation.current : ++generation.current;
    lock.current = true; setBusy(true);
    try {
      const page = await fetchRecordPage<T>(JSON.parse(key) as RecordQuery, cursor);
      if (request !== generation.current) return;
      setRows((current) => cursor ? [...current, ...page.rows.filter((r) => !current.some((c) => c.id === r.id))] : page.rows);
      setHasMore(page.hasMore);
    } catch (error) {
      if (request === generation.current) toast.error(arabicError((error as Error).message));
    } finally {
      if (request === generation.current) { lock.current = false; setBusy(false); }
    }
  }, [key]);
  useEffect(() => { void load(); return () => { generation.current++; lock.current = false; }; }, [load, version]);
  const more = () => { const cursor = rows.at(-1); if (cursor && hasMore) void load(cursor); };
  return { rows, hasMore, busy, more, reload: () => load() };
}