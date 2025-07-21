import { FC, ReactNode, memo } from "react";

type FormattingBarProps = {
  children: ReactNode;
};

export const FormattingBar: FC<FormattingBarProps> = memo(
  function FormattingBar({ children }) {
    return (
      <div className="flex w-[574px] items-center justify-between p-1 shadow-[0_4px_5px_0_rgba(0,0,0,.14),0_1px_10px_0_rgba(0,0,0,.12),0_2px_4px_-1px_rgba(0,0,0,.2)] select-none">
        {children}
      </div>
    );
  },
);
