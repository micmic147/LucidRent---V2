import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import YesNoSelector from "@/components/ui/yes-no-selector";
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
    <div className="bg-card border border-border rounded-xl p-3 space-y-3" dir="rtl">
      {/* Status filter — full width */}
      <div className="space-y-1">
        <Label className="text-xs font-medium text-muted-foreground">סטטוס</Label>
        <Select value={filters.status} onValueChange={v => set("status", v)}>
          <SelectTrigger className="h-10 text-sm w-full"><SelectValue placeholder="הכל" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">הכל</SelectItem>
            {allStatuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Boolean filters — 2 per row on mobile, 4 on larger */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { key: "onlyBudget" as const, label: "במסגרת תקציב" },
          { key: "onlyMamad" as const, label: 'עם ממ"ד' },
          { key: "onlyLeading" as const, label: "מועמדים" },
          { key: "noRedFlags" as const, label: "ללא דגלים" },
        ].map(({ key, label }) => (
          <div key={key} className="space-y-1">
            <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
            <YesNoSelector
              value={filters[key] ? true : false}
              onChange={v => set(key, v)}
              yesLabel="כן"
              noLabel="לא"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MapFilters;
