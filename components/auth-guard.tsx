"use client";

import type React from "react";

import { usePrivy } from "@privy-io/react-auth";
import { LoginModal } from "@/components/login-modal";
import { LoadingScreen } from "@/components/loading-screen";

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { ready, authenticated } = usePrivy();

  if (!ready) {
    return <LoadingScreen />;
  }

  if (!authenticated) {
    return <LoginModal />;
  }

  return (
    <>
      <div className="font-cabin">{children}</div>
    </>
  );
}
