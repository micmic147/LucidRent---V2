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
        className={cn(
          "flex-1 px-4 py-2 text-sm font-medium transition-colors min-w-[52px]",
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
        className={cn(
          "flex-1 px-4 py-2 text-sm font-medium transition-colors min-w-[52px] border-r border-border",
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
