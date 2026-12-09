import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5">
      <div className="w-full max-w-sm">
        <p className="text-center font-serif text-2xl text-gold italic">JS &amp; PARTNERS</p>
        <h1 className="mt-2 text-center text-xl font-bold text-white">홈페이지 관리자</h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
