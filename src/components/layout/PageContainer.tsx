import type { ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "main";
}

export default function PageContainer({
  children,
  className = "",
  as = "div",
}: PageContainerProps) {
  const Component = as;
  return (
    <Component className={`page-container ${className}`}>{children}</Component>
  );
}
