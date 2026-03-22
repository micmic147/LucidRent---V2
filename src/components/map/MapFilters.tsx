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
    <div className="flex flex-wrap items-end gap-3 p-3 bg-card border border-border rounded-lg" dir="rtl">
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
        <div key={key} className="space-y-1">
          <Label className="text-xs whitespace-nowrap">{label}</Label>
          <YesNoSelector
            value={filters[key] ? true : false}
            onChange={v => set(key, v)}
            yesLabel="כן"
            noLabel="לא"
            className="h-8 text-xs"
          />
        </div>
      ))}
    </div>
  );
};

export default MapFilters;
