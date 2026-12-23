"use client";

import { NavigationBack } from "@/components/navigation-back-button";
import { Header } from "@/components/header";
import { CaseStudyStep } from "@/components/case-study-step";

const USER_JOURNEY = [
  {
    title: "Landing page",
    description:
      "Employees land on the HR Portal and can jump straight into a conversation — ask a question or describe what's bothering them, no sign-in required to get started.",
    src: "/case-studies/hr-assist/01-landing.webp",
    alt: "HR Portal landing page with the headline 'Introducing Your Personal HR Assistant' and a chat input",
  },
  {
    title: "Sign in with Microsoft",
    description:
      "To raise or track a ticket, employees sign in with their organisation's Microsoft account — single sign-on, no separate password to manage.",
    src: "/case-studies/hr-assist/02-sign-in.webp",
    alt: "Welcome back sign-in screen with a 'Sign in with Microsoft' button",
  },
  {
    title: "Dashboard & assistant",
    description:
      "Once signed in, employees see their ticket dashboard alongside the HR assistant — asking policy questions and raising grievances in the same place.",
    src: "/case-studies/hr-assist/03-dashboard-chat.png",
    alt: "HR Assist dashboard with ticket categories and a chat panel answering a policy question",
  },
];

export default function HrAssistCaseStudyPage() {
  return (
    <div className="px-4 py-10">
      <NavigationBack href="/experience" />
      <Header count={USER_JOURNEY.length} heading={"HR-Assist Portal"} />

      <div className="space-y-10">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-normal tracking-tight">User journey</h2>
          <p className="text-muted-foreground text-sm lg:text-base">
            How an employee discovers HR Assist, signs in, and starts a
            conversation.
          </p>
        </div>

        <div className="space-y-10">
          {USER_JOURNEY.map((step, i) => (
            <CaseStudyStep key={step.title} index={i + 1} {...step} />
          ))}
        </div>
      </div>
    </div>
  );
}
