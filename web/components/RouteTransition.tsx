"use client";
import { usePathname } from "next/navigation";
export default function RouteTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div
      data-route-transition
      key={pathname}
      className="motion-safe:animate-page-enter"
    >
      {children}
    </div>
  );
}
