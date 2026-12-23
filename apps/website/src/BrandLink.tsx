import { Logo } from "@kapesko/ui";
import { paths } from "@kapesko/utils";

type BrandLinkProps = {
  href?: string;
  className?: string;
};

export function BrandLink({ href = paths.home, className = "" }: BrandLinkProps) {
  return (
    <a href={href} className={`brand flex text-black dark:text-white ${className}`}>
      <Logo variant="coin" />
    </a>
  );
}
