import { redirect } from "next/navigation";
import { memo } from "react";
import { NextPage } from "@/lib/types/next";

const RootPage: NextPage = memo(async function RootPage() {
  redirect("/mail/u/0/inbox");
});

export default RootPage;
