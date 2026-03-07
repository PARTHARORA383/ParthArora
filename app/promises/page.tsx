import { PromisePaymentFlow } from "@/components/promises/promise-payment-flow";
import { CustomCodeBlock } from "@/components/custom-code-block";
import { PromiseArray } from "@/components/promises/promise-illustration";
import {
  FileText,
  CreditCard,
  ShieldCheck,
  Database,
  Mail,
} from "lucide-react";

export default function PromisePage() {
  const promiseChaining = `const processPaymentFlow = () => {
    createOrder()
      .then(openGateway)
      .then(verifySignature)
      .then(updateDatabase)
      .then(sendReceipt)
      .catch(handleFailure)
  }`;

  const paymentPromiseFlow: PromiseArray[] = [
    {
      label: "Creating Order",
      icon: <FileText size={18} />,
      color: "text-blue-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Opening Payment Gateway",
      icon: <CreditCard size={18} />,
      color: "text-purple-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Verifying Signature",
      icon: <ShieldCheck size={18} />,
      color: "text-yellow-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Updating Database",
      icon: <Database size={18} />,
      color: "text-green-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Sending Receipt Email",
      icon: <Mail size={18} />,
      color: "text-pink-500",
      promiseStatus: "resolved",
      time: 2000,
    },
  ];
  const paymentPromiseFlowReject: PromiseArray[] = [
    {
      label: "Creating Order",
      icon: <FileText size={18} />,
      color: "text-blue-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Opening Payment Gateway",
      icon: <CreditCard size={18} />,
      color: "text-purple-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Verifying Signature",
      icon: <ShieldCheck size={18} />,
      color: "text-yellow-500",
      promiseStatus: "rejected",
      time: 2000,
    },
    {
      label: "Updating Database",
      icon: <Database size={18} />,
      color: "text-green-500",
      promiseStatus: "resolved",
      time: 2000,
    },
    {
      label: "Sending Receipt Email",
      icon: <Mail size={18} />,
      color: "text-pink-500",
      promiseStatus: "resolved",
      time: 2000,
    },
  ];

  return (
    <div className="pb-10">
      <h1 className="text-lg font-medium text-foreground mb-4 ">
        Promises Chaining
      </h1>
      <div className="flex flex-col gap-6 text-foreground/85">
        <p className="text-lg">
          Promises can be chained, allowing multiple asynchronous operations to
          run in sequence. Each{" "}
          <code className="bg-muted-foreground/10 rounded p-0.5">.then()</code>{" "}
          waits for the previous promise to resolve, and the resolved value is
          passed to the next step in the chain.
        </p>

        <p className="text-lg">
          To understand promise chaining better let us take an example of a
          payment flow. A payment flow is not a single action. It is a sequence
          of multiple asynchronus calls that happens in a specific order
        </p>

        <p className="text-lg">
          Like in the example below, watch how each{" "}
          <code className="bg-muted-foreground/10 rounded p-0.5">.then()</code>{" "}
          is triggered only after the previous promise resolves.
        </p>
      </div>

      <div className="flex flex-col items-start rounded-lg gap-6 mt-4 text-foreground/85">
        <CustomCodeBlock
          code={[
            {
              language: "javascript",
              filename: "PromisePage.jsx",
              code: promiseChaining,
            },
          ]}
        />
        <PromisePaymentFlow
          promiseArray={paymentPromiseFlow}
          text={
            <p className="text-lg">
              Notice how every{" "}
              <code className="bg-muted-foreground/10 rounded p-0.5">
                .then()
              </code>{" "}
              runs sequentially.
            </p>
          }
        />

        <p className="text-lg">
          Now let’s see what happens when one of the promises in the chain gets
          rejected.
        </p>

        <p className="text-lg">
          In a promise chain, if any{" "}
          <code className="bg-muted-foreground/10 rounded p-0.5">.then()</code>
          returns a rejected promise or throws an error, the execution
          immediately stops and control jumps to the{" "}
          <code className="bg-muted-foreground/10 rounded p-0.5">
            .catch()
          </code>{" "}
          block.
        </p>

        <p className="text-lg">
          This means all the remaining{" "}
          <code className="bg-muted-foreground/10 rounded p-0.5">.then()</code>
          blocks after the failure are skipped. They are never executed.
        </p>

        <PromisePaymentFlow
          promiseArray={paymentPromiseFlowReject}
          text={
            <p className="text-lg">
              Notice when{" "}
              <span className="font-medium">Verifying Signature</span> fails the
              following{" "}
              <code className="bg-muted-foreground/10 rounded p-0.5">
                .then()
              </code>{" "}
              are skipped.
            </p>
          }
        />

        <p className="text-lg">
          This above example shows how much simplicity promises bring to the
          complex asynchronus operations
        </p>

        <p className="text-lg">
          However, the example was just for explanation purpose only in a real
          world payment application using this approach would compromise
          atomicity and lead to inconsistencies in payment.
        </p>
      </div>
    </div>
  );
}
