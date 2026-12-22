import type { AnchorHTMLAttributes, Ref } from "react";
import { navigate } from "./next-navigation";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> };

export default function Link({ href, onClick, ...rest }: Props) {
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || !href.startsWith("/")) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
