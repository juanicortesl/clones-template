import { useRouter } from "next/navigation";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { getUpdateSearchParamLink } from "@/lib/utils/url";

type UpdateSearchParam = (
  name: string,
  value: string | number | boolean | null,
) => void;
export function useUpdateSearchParam(): UpdateSearchParam {
  const searchParams = useSearchParams();
  const router = useRouter();

  const updateSearchParam = useCallback(
    (name: string, value: string | number | boolean | null) => {
      const link = getUpdateSearchParamLink(searchParams, name, value);
      router.push(link);
    },
    [searchParams, router],
  );

  return updateSearchParam;
}

export function useUpdateSearchParamLink(
  name: string,
  value: string | number | boolean | null,
): string {
  const searchParams = useSearchParams();
  return getUpdateSearchParamLink(searchParams, name, value);
}
