import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FitCheck Coach Terms of Use",
  description: "Terms of use for FitCheck Coach.",
};

export default function MobileTermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950">
      <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">FitCheck Coach</p>
        <h1 className="mt-2 text-3xl font-semibold">Terms of Use</h1>
        <p className="mt-3 text-sm text-slate-500">Last updated: October 26, 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
          <section>
            <h2 className="text-lg font-semibold text-slate-950">Using FitCheck Coach</h2>
            <p className="mt-2">
              FitCheck Coach is a personal fitness logging and progress-tracking app. You may use
              it for lawful personal purposes and are responsible for the information you enter and
              the security of your device and sign-in account.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Health Notice</h2>
            <p className="mt-2">
              FitCheck Coach provides general fitness information and trend calculations. It is not
              medical advice and does not diagnose, treat, cure, or prevent any condition. Consult
              a qualified health professional for medical, nutrition, or exercise guidance.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">FitCheck Coach Plus</h2>
            <p className="mt-2">
              FitCheck Coach Plus is an optional one-time, non-consumable in-app purchase. It
              permanently unlocks the Plus features available at the time of purchase for the
              Apple Account used to buy it, subject to Apple&apos;s purchase and refund policies.
              Purchases are processed by Apple. Core logging features remain available without a
              purchase.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Your Data</h2>
            <p className="mt-2">
              You retain control of the fitness data you enter. Review the{" "}
              <Link href="/mobile-privacy" className="font-medium text-blue-700 underline underline-offset-4">
                Privacy Policy
              </Link>{" "}
              for details about storage, cloud sync, exports, and account deletion.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Changes and Support</h2>
            <p className="mt-2">
              We may update the app or these terms as the product changes. Continued use after an
              update means you accept the revised terms. For questions, visit the{" "}
              <Link href="/mobile-support" className="font-medium text-blue-700 underline underline-offset-4">
                FitCheck Coach support page
              </Link>.
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}
