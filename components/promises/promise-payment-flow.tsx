"use client";

import { PromiseIllustration } from "@/components/promises/promise-illustration";

import React from "react";
import { useEffect, useRef, useState } from "react";
import { RunButton } from "@/components/promises/run-promise";
import { PromiseArray } from "@/components/promises/promise-illustration";
export const PromisePaymentFlow = ({
  promiseArray,
  text,
}: {
  promiseArray: PromiseArray[];
  text: React.ReactNode;
}) => {
  const [step, setStep] = React.useState(-1);
  const [runKey, setRunKey] = React.useState(0);
  const isFirstRender = useRef(true);
  const [disabled, setDisabled] = useState(false);

  const createOrder = async () => {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve("order created");
      }, 3000);
      return;
    });
  };

  const openGateway = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("gateway opened");
      }, 3000);
    });
  };

  const verifySignature = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("signature verified");
      }, 3000);
    });
  };
  const updateDatabase = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("database updated");
      }, 3000);
    });
  };
  const sendReceipt = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve("receipt sent");
      }, 3000);
    });
  };

  const PaymentFlow = async () => {
    try {
      setDisabled(true);
      setStep(0);
      await createOrder();
      setStep(1);
      await openGateway();
      setStep(2);
      await verifySignature();
      setStep(3);
      await updateDatabase();
      setStep(4);
      await sendReceipt();
      setStep(5);
    } catch (e) {
      console.log(e);
    } finally {
      setDisabled(false);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    PaymentFlow();
  }, [runKey]);

  return (
    <div>
      <div className="text-end mr-4"></div>
      <div className="flex flex-col items-start gap-6">
        <div className="flex items-center justify-between w-full">
          {text}
          <RunButton
            setState={() => {
              setStep(-1);
              setRunKey((prev) => prev + 1);
            }}
            disabled={disabled}
          >
            Run Promise
          </RunButton>
        </div>
        <PromiseIllustration
          promiseArray={promiseArray}
          step={step}
          setStep={setStep}
          className="min-w-[42rem] max-w-[42rem]"
          runKey={runKey}
        />
      </div>
    </div>
  );
};
