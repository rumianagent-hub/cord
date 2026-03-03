"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        return;
      }

      if (data.token) {
        localStorage.setItem("socket-token", data.token);
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: "#5865f2" }}>
      <div className="w-full max-w-md rounded-lg p-8" style={{ backgroundColor: "#313338" }}>
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-[#f2f3f5]">Create an account</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded bg-red-500/10 p-3 text-sm text-red-400">{error}</div>
          )}

          <div>
            <label className="mb-2 block text-xs font-bold uppercase text-[#b5bac1]">
              Username
            </label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="border-0 bg-[#1e1f22] text-[#f2f3f5] placeholder:text-[#949ba4] focus-visible:ring-1 focus-visible:ring-[#5865f2]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase text-[#b5bac1]">
              Email
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-0 bg-[#1e1f22] text-[#f2f3f5] placeholder:text-[#949ba4] focus-visible:ring-1 focus-visible:ring-[#5865f2]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase text-[#b5bac1]">
              Password
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="border-0 bg-[#1e1f22] text-[#f2f3f5] placeholder:text-[#949ba4] focus-visible:ring-1 focus-visible:ring-[#5865f2]"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5865f2] text-white hover:bg-[#4752c4]"
          >
            {loading ? "Creating account..." : "Continue"}
          </Button>

          <p className="text-sm text-[#949ba4]">
            Already have an account?{" "}
            <Link href="/login" className="text-[#00a8fc] hover:underline">
              Log In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
