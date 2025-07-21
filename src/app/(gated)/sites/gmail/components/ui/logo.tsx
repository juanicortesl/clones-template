import { FC, memo } from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "@/app/(gated)/sites/gmail/assets/images/logo.png";

export const Logo: FC = memo(function Logo() {
  return (
    <Link href="/">
      <Image src={logo} alt="Gmail" className="" />
    </Link>
  );
});
