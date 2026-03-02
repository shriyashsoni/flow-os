"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as fcl from "@onflow/fcl";
import "../services/flow";
import { Wallet } from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState({ loggedIn: null });
  const router = useRouter();

  useEffect(() => {
    fcl.currentUser.subscribe(setUser);
  }, []);

  const handleAuth = async () => {
    if (user.loggedIn) {
      fcl.unauthenticate();
    } else {
      await fcl.logIn();
      router.push("/dashboard");
    }
  };

  return (
    <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="font-bold text-2xl tracking-tighter text-white">
              Flow<span className="text-primary">OS</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {user.loggedIn && (
              <span className="text-xs text-primary hidden sm:inline-block bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
                {user.addr}
              </span>
            )}
            <button
              onClick={handleAuth}
              className="flex items-center gap-2 bg-primary hover:bg-primaryHover text-black px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg font-semibold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] text-sm sm:text-base"
            >
              <Wallet size={18} />
              <span className="hidden sm:inline">{user.loggedIn ? "Disconnect" : "Connect Wallet"}</span>
              <span className="sm:hidden">{user.loggedIn ? "Log Out" : "Connect"}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
