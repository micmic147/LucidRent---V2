import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem, CommandGroup } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, ChevronsUpDown, Check, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreetAutocompleteProps {
  cityCode: number | null;
  value: string;
  streetCode: number | null;
  onChange: (streetName: string, streetCode: number | null) => void;
  className?: string;
}

export default function StreetAutocomplete({ cityCode, value, streetCode, onChange, className }: StreetAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [streets, setStreets] = useState<{ street_code: number; street_name_he: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [freeTextMode, setFreeTextMode] = useState(false);
  const [freeText, setFreeText] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const search = useCallback(async (q: string) => {
    if (!cityCode) return;
    setLoading(true);
    try {
      let qb = supabase
        .from("official_streets")
        .select("street_code, street_name_he")
        .eq("city_code", cityCode)
        .eq("is_active", true)
        .order("street_name_he")
        .limit(30);

      if (q.trim()) {
        qb = qb.ilike("street_name_he", `%${q.trim()}%`);
      }

      const { data } = await qb;
      setStreets(data ?? []);
    } finally {
      setLoading(false);
    }
  }, [cityCode]);

  useEffect(() => {
    if (!open || !cityCode) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 200);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, open, cityCode, search]);

  useEffect(() => {
    if (open && cityCode) search(query);
  }, [open, cityCode]);

  // Reset free-text mode when city changes
  useEffect(() => {
    setFreeTextMode(false);
    setFreeText("");
  }, [cityCode]);

  if (!cityCode) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 w-full h-12 rounded-lg border border-dashed border-muted-foreground/30 bg-muted/30 px-3 text-sm text-muted-foreground select-none",
          className
        )}
      >
        <MapPin className="h-4 w-4 shrink-0 opacity-50" />
        <span>יש לבחור עיר קודם</span>
      </div>
    );
  }

  if (freeTextMode) {
    return (
      <div className="space-y-1.5">
        <div className="relative">
          <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            value={freeText}
            onChange={(e) => {
              setFreeText(e.target.value);
              onChange(e.target.value, null);
            }}
            placeholder="הזינו שם רחוב..."
            className={cn("h-12 pr-9 text-right", className)}
          />
        </div>
        <button
          type="button"
          onClick={() => { setFreeTextMode(false); setFreeText(""); }}
          className="text-xs text-primary hover:underline"
        >
          חזרה לרשימה הרשמית
        </button>
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full h-12 justify-between font-normal text-right shadow-sm hover:bg-muted/50 transition-colors",
            !value && "text-muted-foreground",
            className
          )}
        >
          <span className="flex items-center gap-2 truncate">
            <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className={cn("truncate", value && "text-foreground")}>{value || "בחרו רחוב..."}</span>
          </span>
          <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="חיפוש רחוב..."
            value={query}
            onValueChange={setQuery}
            className="text-right"
          />
          <CommandList>
            <CommandEmpty>{loading ? "טוען..." : "לא נמצאו רחובות תואמים בעיר שנבחרה"}</CommandEmpty>
            <CommandGroup>
              {streets.map((s) => (
                <CommandItem
                  key={s.street_code}
                  value={String(s.street_code)}
                  onSelect={() => {
                    onChange(s.street_name_he, s.street_code);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="text-right py-2.5 cursor-pointer"
                >
                  <Check className={cn("ml-2 h-4 w-4 shrink-0", streetCode === s.street_code ? "opacity-100" : "opacity-0")} />
                  {s.street_name_he}
                </CommandItem>
              ))}
            </CommandGroup>
            <div className="border-t border-border px-3 py-2">
              <button
                type="button"
                onClick={() => { setOpen(false); setFreeTextMode(true); setFreeText(value); }}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
              >
                <PenLine className="h-3.5 w-3.5" />
                הזנה חופשית
              </button>
            </div>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
