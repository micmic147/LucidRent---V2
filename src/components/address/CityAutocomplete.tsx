import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandInput, CommandList, CommandEmpty, CommandItem, CommandGroup } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, ChevronsUpDown, Check, PenLine } from "lucide-react";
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
  const [freeTextMode, setFreeTextMode] = useState(false);
  const [freeText, setFreeText] = useState("");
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
            placeholder="הזינו שם עיר..."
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
            <span className={cn("truncate", value && "text-foreground")}>{value || "בחרו עיר..."}</span>
          </span>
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
            <CommandEmpty>{loading ? "טוען..." : "לא נמצאו יישובים תואמים"}</CommandEmpty>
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
                  className="text-right py-2.5 cursor-pointer"
                >
                  <Check className={cn("ml-2 h-4 w-4 shrink-0", cityCode === c.city_code ? "opacity-100" : "opacity-0")} />
                  {c.city_name_he}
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
