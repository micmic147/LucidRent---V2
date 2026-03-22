import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem, CommandGroup } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown, Check } from "lucide-react";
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

  if (!cityCode) {
    return (
      <Button
        variant="outline"
        disabled
        className={cn("w-full h-12 justify-start font-normal text-muted-foreground cursor-not-allowed", className)}
      >
        יש לבחור עיר קודם
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full h-12 justify-between font-normal text-right", !value && "text-muted-foreground", className)}
        >
          <span className="truncate">{value || "בחרו רחוב..."}</span>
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
            <CommandEmpty>{loading ? "טוען..." : "לא נמצאו רחובות"}</CommandEmpty>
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
                  className="text-right"
                >
                  <Check className={cn("ml-2 h-4 w-4", streetCode === s.street_code ? "opacity-100" : "opacity-0")} />
                  {s.street_name_he}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
