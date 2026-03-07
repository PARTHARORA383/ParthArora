import React from "react";
import { NavigationBack } from "@/components/navigation-back-button";

export default function PromiseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="py-10">
      <NavigationBack />
      {children}
    </div>
  );
}
