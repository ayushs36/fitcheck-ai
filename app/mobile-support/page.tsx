import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FitCheck Coach Support",
  description: "Support information for FitCheck Coach.",
};

const supportItems = [
  {
    title: "Getting Started",
    body: "Sign in with Apple, Google, or email, choose cutting, maintaining, or bulking, then log only the fields you know each day.",
  },
  {
    title: "Blank Fields",
    body: "Blank weight, calories, protein, steps, and workout fields are treated as unknown. They are skipped in averages instead of counted as zero.",
  },
  {
    title: "Backups",
    body: "Use Account to export a backup before changing devices, testing reset, or reinstalling the app.",
  },
  {
    title: "Weekly Reviews And Goals",
    body: "Rolling pace updates with each weigh-in. The weekly review compares completed weeks, so it may differ from the rolling trend. Goal phases keep prior cut, maintenance, and bulk targets understandable over time.",
  },
  {
    title: "Account And Deletion",
    body: "Sign in to sync your records between your devices. In Account, choose Delete account to remove your cloud account and synced records. Signing out only ends the session.",
  },
  {
    title: "FitCheck Coach Plus",
    body: "Plus is an optional one-time purchase that permanently unlocks structured programs, deeper training and goal insights, lifting tools, and CSV export. Core logging, charts, history, and goals remain free.",
  },
  {
    title: "Purchases And Restore",
    body: "Purchases are processed by Apple. To restore a previous Plus purchase, sign in to the same Apple Account used to buy it, then choose Restore Purchases from the Plus section in Account.",
  },
];

export default function MobileSupportPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950">
      <section className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          FitCheck Coach
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Support</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Help with daily logging, training, goal-aware progress, FitCheck Coach Plus, and your
          private account.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {supportItems.map((item) => (
            <article key={item.title} className="rounded-2xl bg-slate-100 p-4">
              <h2 className="font-semibold text-slate-950">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
          <h2 className="font-semibold text-slate-950">Need Help?</h2>
          <p className="mt-2">
            Email{" "}
            <a
              href="mailto:fitcheckcoach.support@gmail.com?subject=FitCheck%20Coach%20Support"
              className="break-all font-medium text-blue-700 underline underline-offset-4"
            >
              fitcheckcoach.support@gmail.com
            </a>
            {" "}for FitCheck Coach support or privacy questions.
          </p>
          <p className="mt-2">
            Include your device model, iOS version, app version, and a short description of what you
            were trying to do. Do not send sensitive health information unless it is required to
            explain the issue.
          </p>
          <p className="mt-2">
            Review the{" "}
            <Link href="/mobile-privacy" className="font-medium text-blue-700 underline underline-offset-4">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/mobile-terms" className="font-medium text-blue-700 underline underline-offset-4">
              Terms of Use
            </Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
