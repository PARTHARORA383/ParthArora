"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { createContext, useContext } from "react";

interface WorkCardContextType {}

const WorkCardContext = createContext<WorkCardContextType | null>(null);

function useWorkCard() {
  const context = useContext(WorkCardContext);
  if (!context) throw new Error("WorkCard components must be inside WorkCard");
  return context;
}

interface WorkCardProps {
  className?: string;
  children: React.ReactNode;
  id: string;
}

function WorkCard({ className, children, id }: WorkCardProps) {
  return (
    <motion.div
      id={id}
      layout
      className={cn("relative rounded-md overflow-hidden", className)}
    >
      <WorkCardContext.Provider value={{}}>{children}</WorkCardContext.Provider>
    </motion.div>
  );
}

function WorkCardHeader({
  className,
  children,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ filter: "blur(2px)" }}
      animate={{ filter: "blur(0px)" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("flex items-center justify-between gap-3", className)}
    >
      {children}
    </motion.div>
  );
}

function WorkCardBody({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={cn("flex flex-col gap-1", className)}>
      {children}
    </motion.div>
  );
}

function WorkCardTitle({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ filter: "blur(2px)" }}
      animate={{ filter: "blur(0px)" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("text-base font-medium", className)}
    >
      {children}
    </motion.div>
  );
}

function WorkCardCompany({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ filter: "blur(2px)" }}
      animate={{ filter: "blur(0px)" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("text-sm text-muted-foreground", className)}
    >
      {children}
    </motion.div>
  );
}

function WorkCardDescription({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ filter: "blur(2px)" }}
      animate={{ filter: "blur(0px)" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn("text-sm text-muted-foreground", className)}
    >
      {children}
    </motion.div>
  );
}

function WorkCardDate({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={cn(
        "absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export {
  WorkCard,
  WorkCardHeader,
  WorkCardBody,
  WorkCardTitle,
  WorkCardCompany,
  WorkCardDescription,
  WorkCardDate,
};
