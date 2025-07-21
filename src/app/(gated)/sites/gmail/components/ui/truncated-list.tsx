import {
  FC,
  Fragment,
  ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type TruncatedListProps = {
  items: ReactNode[];
  separator?: ReactNode;
};

export const TruncatedList: FC<TruncatedListProps> = ({
  items,
  separator = `, `,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hiddenCount, setHiddenCount] = useState(0);

  useLayoutEffect(() => {
    setHiddenCount(0);
  }, [items, separator]);

  useLayoutEffect(() => {
    if (!containerRef.current) {
      return;
    }

    if (containerRef.current.scrollWidth > containerRef.current.clientWidth) {
      setHiddenCount((count) => count + 1);
    }
  }, [hiddenCount]);

  return (
    <div ref={containerRef} className="flex min-w-0 gap-1.5 whitespace-nowrap">
      {items.slice(0, items.length - hiddenCount).map((item, index) => (
        <Fragment key={index}>
          {item}
          {index < items.length - hiddenCount - 1 && separator}
        </Fragment>
      ))}
      {hiddenCount > 0 && (
        <div className="rounded-[3px] bg-[rgb(245,245,245)] px-1 text-[rgb(68,71,70)] outline outline-[#fad163]">
          {hiddenCount} more
        </div>
      )}
    </div>
  );
};
