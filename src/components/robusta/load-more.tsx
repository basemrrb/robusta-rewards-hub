import { ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LoadMore({ hasMore, busy, more }: { hasMore: boolean; busy: boolean; more: () => void }) {
  if (!hasMore && !busy) return null;
  return <div className="mt-4 flex justify-center">{busy ? <Loader2 className="h-5 w-5 animate-spin text-primary" aria-label="جارٍ التحميل" /> : <Button variant="outline" onClick={more}><ChevronDown />عرض المزيد</Button>}</div>;
}