import { FC, ReactNode, memo } from "react";

type MainContentProps = { children: ReactNode };

export const MainContent: FC<MainContentProps> = memo(function MainContent({
  children,
}) {
  return (
    <div className="flex min-w-0 grow flex-col rounded-2xl bg-white">
      {children}
    </div>
  );
});
