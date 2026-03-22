import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem, CommandGroup } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CityAutocompleteProps {
  value: string;
  cityCode: number | null;
  onChange: (cityName: string, cityCode: number | null) => void;
  className?: string;
}

export default function CityAutocomplete({ value, cityCode, onChange, className }: CityAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cities, setCities] = useState<{ city_code: number; city_name_he: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const search = useCallback(async (q: string) => {
    setLoading(true);
    try {
      let qb = supabase
        .from("official_cities")
        .select("city_code, city_name_he")
        .eq("is_active", true)
        .order("city_name_he")
        .limit(30);

      if (q.trim()) {
        qb = qb.ilike("city_name_he", `%${q.trim()}%`);
      }

      const { data } = await qb;
      setCities(data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 200);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, open, search]);

  useEffect(() => {
    if (open) search(query);
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full h-12 justify-between font-normal text-right", !value && "text-muted-foreground", className)}
        >
          <span className="truncate">{value || "בחרו עיר..."}</span>
          <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="חיפוש עיר..."
            value={query}
            onValueChange={setQuery}
            className="text-right"
          />
          <CommandList>
            <CommandEmpty>{loading ? "טוען..." : "לא נמצאו ערים"}</CommandEmpty>
            <CommandGroup>
              {cities.map((c) => (
                <CommandItem
                  key={c.city_code}
                  value={String(c.city_code)}
                  onSelect={() => {
                    onChange(c.city_name_he, c.city_code);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="text-right"
                >
                  <Check className={cn("ml-2 h-4 w-4", cityCode === c.city_code ? "opacity-100" : "opacity-0")} />
                  {c.city_name_he}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
