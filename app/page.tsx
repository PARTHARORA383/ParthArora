import {
  AnimatedCard,
  AnimatedCardBody,
  AnimatedCardDate,
  AnimatedCardDescription,
  AnimatedCardHeader,
} from "@/components/animated-card";
import { Navbar } from "@/components/navbar";
import { Quote } from "@/components/qoute";

export default function HomePage() {
  const icon = (
    <svg
      aria-label="Arrow Top Right Icon"
      fill="none"
      height="24"
      role="graphics-symbol"
      viewBox="0 0 24 24"
      width="24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mr-0.5 size-4.5 text-gray-1000 transition-colors duration-200 ease-out group-hover:text-gray-1200 scale-x-[-1]"
    >
      <path
        d="M9.70711 4.70711C10.0976 4.31658 10.0976 3.68342 9.70711 3.29289C9.31658 2.90237 8.68342 2.90237 8.29289 3.29289L3.29289 8.29289C2.90237 8.68342 2.90237 9.31658 3.29289 9.70711L8.29289 14.7071C8.68342 15.0976 9.31658 15.0976 9.70711 14.7071C10.0976 14.3166 10.0976 13.6834 9.70711 13.2929L6.41421 10H10.4C12.0967 10 13.309 10.0008 14.2594 10.0784C15.198 10.1551 15.7927 10.3018 16.27 10.545C17.2108 11.0243 17.9757 11.7892 18.455 12.73C18.6982 13.2073 18.8449 13.802 18.9216 14.7406C18.9992 15.691 19 16.9033 19 18.6V20C19 20.5523 19.4477 21 20 21C20.5523 21 21 20.5523 21 20V18.5556C21 16.913 21 15.6191 20.9149 14.5778C20.8281 13.5154 20.6478 12.6283 20.237 11.8221C19.5659 10.5049 18.4951 9.43407 17.1779 8.76295C16.3717 8.35217 15.4846 8.17186 14.4222 8.08507C13.3809 7.99999 12.087 7.99999 10.4444 8L6.41421 8L9.70711 4.70711Z"
        fill="currentColor"
      ></path>
    </svg>
  );
  return (
    <div>
      <Navbar />
      <div className="space-y-4 pt-16">
        <h1 className="text-xl px-4">
          Hey I'm Parth Arora - Frontend Developer
        </h1>
        <p className="text-lg px-4 text-foreground/90 ">
          I am a typescript nerd who loves building polished products
        </p>
        <p className="text-lg px-4 text-foreground/90">
          I happily spend hours polishing tiny details and interactions that
          most people will probably never notice.
        </p>
      </div>
      {/* Projects */}
      <div className="mt-8">
        <h1 className="text-lg font-medium px-4 mb-2">Projects</h1>

        <AnimatedCard href="https://usefork.dev" target height={90}>
          <AnimatedCardBody>
            <AnimatedCardHeader>
              <div className="flex items-center justify-between w-full">
                {/* Heading */}
                <span className="text-foreground/70 whitespace-nowrap">
                  <span className="text-foreground">UseFork – </span>Design-led
                  components for bold interfaces
                </span>

                {/* Date */}
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  12 Jan 2026
                </span>
              </div>
            </AnimatedCardHeader>

            <AnimatedCardDescription>
              A collection of beautifully crafted and interactive components for
              modern web applications.
            </AnimatedCardDescription>
          </AnimatedCardBody>

          <AnimatedCardDate></AnimatedCardDate>
        </AnimatedCard>
      </div>

      {/* Work */}
      <div className="mt-8">
        <h1 className="text-lg font-medium px-4">Work</h1>

        <AnimatedCard href="https://usefork.dev" target height={300}>
          <AnimatedCardBody>
            <AnimatedCardHeader>
              {" "}
              <div className="flex items-center justify-between w-full">
                {/* Heading */}
                <span className="text-foreground/70 whitespace-nowrap">
                  <span className="text-foreground">
                    ThoughtSol Infotech –{" "}
                  </span>
                  Frontend Developer
                </span>

                {/* Date */}
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  Currently
                </span>
              </div>
            </AnimatedCardHeader>

            <AnimatedCardDescription>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Architected and developed the frontend for an AI-powered
                  avatar chatbot platform, enabling real-time interaction
                  between users and AI avatars.
                </li>

                <li>
                  Implemented WebRTC-based live streaming to support low-latency
                  avatar video communication and seamless real-time responses.
                </li>

                <li>
                  Designed and built a modern chat interface for interacting
                  with AI avatars, focusing on smooth message rendering,
                  usability, and responsiveness.
                </li>

                <li>
                  Optimized frontend performance and UI responsiveness through
                  efficient state management, asynchronous data handling, and
                  scalable component architecture.
                </li>
              </ul>
            </AnimatedCardDescription>
          </AnimatedCardBody>
        </AnimatedCard>

        <AnimatedCard href="https://usefork.dev" target height={200}>
          <AnimatedCardBody>
            <AnimatedCardHeader>
              {" "}
              <div className="flex items-center justify-between w-full">
                {/* Heading */}
                <span className="text-foreground/70 whitespace-nowrap">
                  <span className="text-foreground">Team Shiksha – </span>
                  Contributer
                </span>

                {/* Date */}
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  Currently
                </span>
              </div>
            </AnimatedCardHeader>

            <AnimatedCardDescription>
              <ul className="list-disc pl-4 space-y-1">
                <li>Open source contributor to the RSVP project.</li>
                <li>
                  Revamped the <span className="font-medium">Create Event</span>{" "}
                  and <span className="font-medium">Edit Event</span> pages.
                </li>
                <li>
                  Took the feature from{" "}
                  <span className="font-medium">design to development</span>,
                  improving the UI structure and user experience.
                </li>
                <li>
                  Implemented the changes through a pull request that enhanced
                  the event creation flow.
                </li>
              </ul>
            </AnimatedCardDescription>
          </AnimatedCardBody>
        </AnimatedCard>
      </div>

      <div className="mt-8">
        <h1 className="text-lg font-medium px-4">Articles</h1>
        <AnimatedCard href="/promises" height={80}>
          <AnimatedCardBody>
            <AnimatedCardHeader>
              {" "}
              <div className="flex items-center justify-between w-full">
                {/* Heading */}

                <span className="text-foreground">
                  Promise Chaining in Javascript
                </span>

                {/* Date */}
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  4 March 2026
                </span>
              </div>
            </AnimatedCardHeader>

            <AnimatedCardDescription>
              Understanding how promises work and how chaining simplifies async
              flows.
            </AnimatedCardDescription>
          </AnimatedCardBody>
        </AnimatedCard>

        <Quote>
          do so much work that it would be unreasonable for you not to be
          successful
        </Quote>
      </div>
    </div>
  );
}
