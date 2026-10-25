import { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Work | Frontend Developer",
  description: "Explore all the interactive components and my work",
};

export default function WorkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div>{children}</div>;
}
