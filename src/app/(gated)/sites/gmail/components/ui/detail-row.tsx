import { FC, ReactNode, memo } from "react";

type DetailRowProps = {
  label: ReactNode;
  children: ReactNode;
};

export const DetailRow: FC<DetailRowProps> = memo(function DetailRow({
  label,
  children,
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex w-[76px] shrink-0 items-center justify-end text-right text-gray-500">
        {label}
      </div>
      <div className="flex items-center gap-1 pr-1 whitespace-pre">
        {children}
      </div>
    </div>
  );
});
