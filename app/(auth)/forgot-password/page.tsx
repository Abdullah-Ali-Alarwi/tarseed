"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedUsername || !normalizedEmail) {
      setError("يرجى إدخال اسم المستخدم والبريد الإلكتروني.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setError("يرجى إدخال بريد إلكتروني صحيح.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: functionError } = await supabase.functions.invoke(
        "request-password-reset",
        {
          body: {
            username: normalizedUsername,
            email: normalizedEmail,
          },
        },
      );

      if (functionError) {
        console.error("Password Reset Request Error:", functionError);

        let message = "تعذر إرسال طلب استعادة كلمة المرور.";

        try {
          const context = functionError.context;

          if (context instanceof Response) {
            const result = await context.clone().json();

            if (result?.message) {
              message = result.message;
            }
          }
        } catch (error) {
          console.error("Could not read function response:", error);
        }

        throw new Error(message);
      }

      if (!data?.success) {
        throw new Error(
          data?.message || "تعذر معالجة طلب استعادة كلمة المرور.",
        );
      }

      // حفظ بيانات الحساب للصفحة التالية
      sessionStorage.setItem("passwordResetUsername", normalizedUsername);

      sessionStorage.setItem("passwordResetEmail", normalizedEmail);

      setSuccess("تم إرسال الطلب. تحقق من بريدك الإلكتروني.");

      router.push("/reset-password");
    } catch (err) {
      console.error("Forgot Password Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع. حاول مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-10"
    >
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-7 sm:p-9">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#0E1F33] flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-[#0E1F33]">
              نسيت كلمة المرور؟
            </h1>

            <p className="text-gray-500 text-sm mt-3 leading-6">
              أدخل اسم المستخدم والبريد الإلكتروني المرتبط بحسابك لإرسال كلمة
              مرور مؤقتة.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                اسم المستخدم
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخل اسم المستخدم"
                autoComplete="username"
                disabled={loading}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                البريد الإلكتروني
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                autoComplete="email"
                disabled={loading}
                dir="ltr"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-left outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#0E1F33] text-white font-semibold py-3.5 hover:bg-[#193653] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "جارٍ إرسال الطلب..." : "إرسال كلمة المرور المؤقتة"}
            </button>
          </form>

          <div className="text-center mt-7">
            <Link
              href="/login"
              className="text-sm font-semibold text-[#0E1F33] hover:underline"
            >
              العودة إلى تسجيل الدخول
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Wezzan ERP System
        </p>
      </div>
    </main>
  );
}
