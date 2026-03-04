import React from "react";
import { NavigationBack } from "@/components/navigation-back-button";

export default function PromiseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <NavigationBack />
      {children}
    </div>
  );
}
