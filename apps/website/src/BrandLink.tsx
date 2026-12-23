import { Logo } from "@kapesko/ui";
import { paths } from "@kapesko/utils";

type BrandLinkProps = {
  href?: string;
  className?: string;
  placement?: "header" | "footer" | "page";
};

const sizes = {
  header: "text-[clamp(21px,6vw,28px)] nav-wide:text-[32px]",
  footer: "text-[26px]",
  page: "text-[28px] md:text-[32px]",
};

export function BrandLink({ href = paths.home, className = "", placement = "page" }: BrandLinkProps) {
  return (
    <a href={href} className={`flex text-black dark:text-white ${sizes[placement]} ${className}`}>
      <Logo variant="coin" />
    </a>
  );
}
