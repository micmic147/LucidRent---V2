import { cn } from "@/lib/utils";

interface YesNoSelectorProps {
  value: boolean | null | undefined;
  onChange: (value: boolean) => void;
  yesLabel?: string;
  noLabel?: string;
  disabled?: boolean;
  className?: string;
}

const YesNoSelector = ({
  value,
  onChange,
  yesLabel = "יש",
  noLabel = "אין",
  disabled = false,
  className,
}: YesNoSelectorProps) => {
  return (
    <div className={cn("flex rounded-lg border border-border overflow-hidden", className)} dir="rtl">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(true)}
        aria-pressed={value === true}
        className={cn(
          "flex-1 px-3 py-2.5 text-sm font-medium transition-colors min-w-[44px] min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          value === true
            ? "bg-primary text-primary-foreground shadow-sm"
            : "bg-background text-muted-foreground hover:bg-muted/50"
        )}
      >
        {yesLabel}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(false)}
        aria-pressed={value === false}
        className={cn(
          "flex-1 px-3 py-2.5 text-sm font-medium transition-colors min-w-[44px] min-h-[44px] border-r border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          value === false
            ? "bg-destructive/10 text-destructive shadow-sm"
            : "bg-background text-muted-foreground hover:bg-muted/50"
        )}
      >
        {noLabel}
      </button>
    </div>
  );
};

export default YesNoSelector;
