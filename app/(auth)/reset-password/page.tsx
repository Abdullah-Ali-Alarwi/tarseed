"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const savedUsername = sessionStorage.getItem("passwordResetUsername");

    const savedEmail = sessionStorage.getItem("passwordResetEmail");

    if (!savedUsername || !savedEmail) {
      router.replace("/forgot-password");
      return;
    }

    setUsername(savedUsername);
    setEmail(savedEmail);

    setReady(true);
  }, [router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log("1. RESET FORM SUBMITTED");

    setError("");
    setSuccess("");

    if (!temporaryPassword || !newPassword || !confirmPassword) {
      setError("يرجى تعبئة جميع الحقول.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError("يجب أن تتكون كلمة المرور الجديدة من 8 إلى 72 حرفاً.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("كلمتا المرور الجديدتان غير متطابقتين.");
      return;
    }

    if (newPassword === temporaryPassword) {
      setError("يجب أن تكون كلمة المرور الجديدة مختلفة عن المؤقتة.");
      return;
    }

    try {
      setLoading(true);

      const functionUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/complete-password-reset`;

      console.log("2. STARTING SUPABASE FUNCTION");
      console.log("Function URL:", functionUrl);
      console.log("Username:", username);
      console.log("Email:", email);

      const { data, error: functionError } = await supabase.functions.invoke(
        "complete-password-change",
        {
          body: {
            username,
            email,
            temporaryPassword,
            newPassword,
          },
        },
      );

      console.log("3. FUNCTION RESPONSE:", {
        data,
        functionError,
      });

      if (functionError) {
        console.error("SUPABASE FUNCTION ERROR:", functionError);

        console.error("ERROR CONTEXT:", functionError.context);

        let message = "تعذر الاتصال بخدمة تغيير كلمة المرور.";

        if (functionError.context instanceof Response) {
          console.error("HTTP STATUS:", functionError.context.status);

          try {
            const responseText = await functionError.context.clone().text();

            console.error("SERVER RESPONSE:", responseText);

            try {
              const responseData = JSON.parse(responseText);

              if (responseData.message) {
                message = responseData.message;
              }
            } catch {
              // الاستجابة ليست JSON
            }
          } catch (readError) {
            console.error("RESPONSE READ ERROR:", readError);
          }
        }

        throw new Error(message);
      }

      if (!data?.success) {
        console.error("FUNCTION RETURNED UNSUCCESSFUL RESPONSE:", data);

        throw new Error(data?.message || "تعذر تغيير كلمة المرور.");
      }

      console.log("4. PASSWORD RESET SUCCESSFUL");

      sessionStorage.removeItem("passwordResetUsername");

      sessionStorage.removeItem("passwordResetEmail");

      setSuccess("تم تغيير كلمة المرور بنجاح. سيتم تحويلك إلى تسجيل الدخول.");

      setTimeout(() => {
        router.replace("/login");
      }, 2000);
    } catch (err) {
      console.error("COMPLETE PASSWORD RESET ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ غير متوقع. حاول مرة أخرى.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-slate-100 flex items-center justify-center"
      >
        <p className="text-gray-500">جارٍ تحميل الصفحة...</p>
      </main>
    );
  }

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
              تغيير كلمة المرور
            </h1>

            <p className="text-gray-500 text-sm mt-3 leading-6">
              أدخل كلمة المرور المؤقتة التي وصلتك عبر البريد، ثم اختر كلمة مرور
              جديدة لحسابك.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                اسم المستخدم
              </label>

              <input
                type="text"
                value={username}
                readOnly
                dir="ltr"
                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-left text-gray-600"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                البريد الإلكتروني
              </label>

              <input
                type="email"
                value={email}
                readOnly
                dir="ltr"
                className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-left text-gray-600"
              />
            </div>

            <div>
              <label
                htmlFor="temporaryPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                كلمة المرور المؤقتة
              </label>

              <input
                id="temporaryPassword"
                type="password"
                value={temporaryPassword}
                onChange={(e) => setTemporaryPassword(e.target.value)}
                placeholder="أدخل كلمة المرور التي وصلتك"
                autoComplete="off"
                disabled={loading}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                كلمة المرور الجديدة
              </label>

              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الجديدة"
                autoComplete="new-password"
                disabled={loading}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />

              <p className="text-xs text-gray-400 mt-2">
                يجب ألا تقل كلمة المرور عن 8 أحرف.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                تأكيد كلمة المرور الجديدة
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="أعد إدخال كلمة المرور الجديدة"
                autoComplete="new-password"
                disabled={loading}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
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
              {loading ? "جارٍ تغيير كلمة المرور..." : "تغيير كلمة المرور"}
            </button>
          </form>

          <div className="text-center mt-7">
            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-[#0E1F33] hover:underline"
            >
              طلب كلمة مرور مؤقتة جديدة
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
