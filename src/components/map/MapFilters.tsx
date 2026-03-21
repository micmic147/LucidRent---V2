import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { allStatuses } from "@/lib/constants";

export interface MapFilterState {
  status: string;
  onlyBudget: boolean;
  onlyMamad: boolean;
  onlyLeading: boolean;
  noRedFlags: boolean;
}

interface Props {
  filters: MapFilterState;
  onChange: (f: MapFilterState) => void;
}

const MapFilters = ({ filters, onChange }: Props) => {
  const set = (key: keyof MapFilterState, val: any) => onChange({ ...filters, [key]: val });

  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-card border border-border rounded-lg" dir="rtl">
      <div className="space-y-1 min-w-[140px]">
        <Label className="text-xs">סטטוס</Label>
        <Select value={filters.status} onValueChange={v => set("status", v)}>
          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="הכל" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">הכל</SelectItem>
            {allStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {[
        { key: "onlyBudget" as const, label: "במסגרת התקציב" },
        { key: "onlyMamad" as const, label: 'עם ממ"ד' },
        { key: "onlyLeading" as const, label: "מועמדים מובילים" },
        { key: "noRedFlags" as const, label: "בלי דגל אדום קריטי" },
      ].map(({ key, label }) => (
        <div key={key} className="flex items-center gap-1.5">
          <Switch id={key} checked={filters[key]} onCheckedChange={v => set(key, v)} className="scale-75" />
          <Label htmlFor={key} className="text-xs cursor-pointer whitespace-nowrap">{label}</Label>
        </div>
      ))}
    </div>
  );
};

export default MapFilters;
