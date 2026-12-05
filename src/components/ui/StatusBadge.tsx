import { Icon } from "./Icon";

// Figma "Status Badge" (success): mint fill, green border and text.
export function StatusBadge({ children, icon }: { children: React.ReactNode; icon?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border-[0.667px] border-[#5aa17d] bg-[rgb(185_228_198/0.28)] px-[8.667px] py-[4.667px] font-body text-sm leading-[18px] font-bold text-[#10654d]">
      {icon && <Icon name="check-success" size={16} />}
      {children}
    </span>
  );
}
