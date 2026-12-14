import { Suspense } from "react";
import { pageMetadata } from "@/lib/i18n/server";
import { LoginForm } from "./login-form";
import { DynamicMarker } from "@/components/dynamic-marker";

export async function generateMetadata() {
  return pageMetadata("login");
}

export default function LoginPage() {
  return (
    <>
      {/* Menü bu sayfada gizli; menü boşluğundan bağımsız, tam ekran ortalı */}
      <main className="bg-background fixed inset-0 z-50 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </main>
      <DynamicMarker />
    </>
  );
}
