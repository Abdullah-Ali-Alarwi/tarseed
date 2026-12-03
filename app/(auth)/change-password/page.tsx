"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function ChangePasswordPage() {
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

  // التحقق من جلسة المستخدم
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const resetRequired =
          user.app_metadata?.password_reset_required === true;

        if (!resetRequired) {
          router.replace("/login");
          return;
        }

        const expiresAt = user.app_metadata?.password_reset_expires_at;

        const expirationTime = expiresAt ? new Date(expiresAt).getTime() : 0;

        if (!Number.isFinite(expirationTime) || expirationTime <= Date.now()) {
          setError(
            "انتهت صلاحية كلمة المرور المؤقتة. يرجى طلب كلمة مرور جديدة.",
          );
          return;
        }

        const savedUser = localStorage.getItem("authUser");

        if (!savedUser) {
          router.replace("/login");
          return;
        }

        const parsedUser = JSON.parse(savedUser);

        const contactEmail = user.user_metadata?.contactEmail;

        if (!parsedUser.username || typeof contactEmail !== "string") {
          setError("تعذر تحميل بيانات الحساب.");
          return;
        }

        if (!mounted) return;

        setUsername(parsedUser.username);
        setEmail(contactEmail);
        setReady(true);
      } catch (err) {
        console.error("CHANGE PASSWORD INITIALIZATION ERROR:", err);

        if (mounted) {
          setError("تعذر تحميل بيانات الحساب.");
        }
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [router]);

  // تغيير كلمة المرور
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!temporaryPassword || !newPassword || !confirmPassword) {
      setError("يرجى تعبئة جميع الحقول.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError("يجب أن تتكون كلمة المرور من 8 إلى 72 حرفاً.");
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

      // التأكد من أن المستخدم ما زال مسجلاً
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("انتهت جلسة تسجيل الدخول. يرجى تسجيل الدخول مجدداً.");
      }

      // استدعاء وظيفة Supabase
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

      if (functionError) {
        console.error("PASSWORD CHANGE FUNCTION ERROR:", functionError);

        let message = "تعذر الاتصال بخدمة تغيير كلمة المرور.";

        if (functionError.context instanceof Response) {
          try {
            const result = await functionError.context.clone().json();

            if (result?.message) {
              message = result.message;
            }
          } catch {
            // تعذر قراءة الاستجابة
          }
        }

        throw new Error(message);
      }

      if (!data?.success) {
        throw new Error(data?.message || "تعذر تغيير كلمة المرور.");
      }

      setSuccess("تم تغيير كلمة المرور بنجاح. سيتم تحويلك إلى تسجيل الدخول.");

      // حذف بيانات المستخدم المحلية
      localStorage.removeItem("authUser");

      document.cookie = "token=; path=/; max-age=0";

      document.cookie = "username=; path=/; max-age=0";

      document.cookie = "type=; path=/; max-age=0";

      document.cookie = "role=; path=/; max-age=0";

      // إنهاء الجلسة الحالية فقط
      await supabase.auth.signOut({
        scope: "local",
      });

      setTimeout(() => {
        router.replace("/login");
      }, 2000);
    } catch (err) {
      console.error("CHANGE PASSWORD ERROR:", err);

      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-slate-100 flex items-center justify-center px-4"
      >
        <div className="text-center">
          {error ? (
            <div className="max-w-md rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
              <p>{error}</p>

              <Link
                href="/forgot-password"
                className="mt-4 inline-block font-semibold underline"
              >
                طلب كلمة مرور مؤقتة جديدة
              </Link>

              <div>
                <Link
                  href="/login"
                  className="mt-3 inline-block text-sm text-[#0E1F33]"
                >
                  العودة لتسجيل الدخول
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">جارٍ التحقق من الحساب...</p>
          )}
        </div>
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
          {/* Header */}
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
              يجب تغيير كلمة المرور المؤقتة قبل متابعة استخدام النظام.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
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

            {/* Email */}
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

            {/* Temporary Password */}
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
                placeholder="أدخل كلمة المرور المؤقتة"
                autoComplete="off"
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />
            </div>

            {/* New Password */}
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
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />

              <p className="text-xs text-gray-400 mt-2">
                يجب ألا تقل كلمة المرور عن 8 أحرف.
              </p>
            </div>

            {/* Confirm Password */}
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
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#0E1F33] focus:ring-2 focus:ring-[#0E1F33]/10 disabled:bg-gray-100"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#0E1F33] text-white font-semibold py-3.5 hover:bg-[#193653] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? "جارٍ تغيير كلمة المرور..."
                : "تأكيد كلمة المرور الجديدة"}
            </button>
          </form>

          <div className="text-center mt-7">
            <Link
              href="/login"
              className="text-sm font-semibold text-gray-500 hover:text-[#0E1F33] hover:underline"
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
