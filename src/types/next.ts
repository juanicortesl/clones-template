import { Metadata, ResolvingMetadata } from "next";
import { NextRequest } from "next/server";
import { FC, ReactNode } from "react";

type UnknownParams = Record<string, string | string[] | undefined>;

export type AppRouteHandler<Params extends UnknownParams = UnknownParams> = (
  // For some reason, using `...params: Parameters<AppRouteHandlerFn>`
  // results in a type error:
  // Type "AppRouteHandlerFnContext" is not a valid type for the function's second argument.
  //   Expected "Promise<any>", got "Promise<Record<string, string | string[] | undefined>> | undefined".
  //     Expected "Promise<any>", got "undefined".
  // So we copy it and modify it slightly by making `ctx.params` non-optional.
  req: NextRequest,
  ctx: {
    params: Promise<Params>;
  },
) => Promise<Response>;

export type NextLayout<Params extends UnknownParams = UnknownParams> = FC<{
  children: ReactNode;
  params: Promise<Params>;
}>;

export type NextPage<
  Params extends UnknownParams = UnknownParams,
  SearchParams extends UnknownParams = UnknownParams,
> = FC<{
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}>;

export type NextErrorPage = FC<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

export type GenerateMetadata<
  Params extends UnknownParams = UnknownParams,
  SearchParams extends UnknownParams = UnknownParams,
> = (
  props: {
    params: Promise<Params>;
    searchParams: Promise<SearchParams>;
  },
  parent: ResolvingMetadata,
) => Promise<Metadata>;
