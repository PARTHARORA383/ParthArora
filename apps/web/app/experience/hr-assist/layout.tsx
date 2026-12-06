import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HR-Assist Portal | Case Study",
  description:
    "A look at the HR-Assist Portal — a RAG-based HR assistant built on FastAPI, Azure AI Search and Azure OpenAI.",
};

export default function HrAssistCaseStudyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div>{children}</div>;
}
