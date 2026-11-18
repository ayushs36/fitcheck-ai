import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FitCheck Coach Privacy Policy",
  description:
    "Privacy policy for FitCheck Coach, covering fitness data, cloud accounts, purchases, and account deletion.",
};

export default function MobilePrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950">
      <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          FitCheck Coach
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Privacy Policy</h1>
        <p className="mt-3 text-sm text-slate-500">Last updated: October 26, 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
          <section>
            <h2 className="text-lg font-semibold text-slate-950">What The App Stores</h2>
            <p className="mt-2">
              FitCheck Coach stores the fitness information you choose to enter, including
              account profile details, goals and goal phases, weight logs, calories, protein,
              steps, workouts, exercises, saved exercise targets, weekly-review decisions,
              body measurements, notes, and local backup data.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Progress Photos</h2>
            <p className="mt-2">
              Progress photos are privately backed up to your FitCheck Coach account so they can
              be restored after reinstalling the app or moving to a new device. They are not public
              or shared with other users. Removing a photo removes its backup, and deleting your
              account permanently removes its progress-photo backup.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Where Data Is Stored</h2>
            <p className="mt-2">
              FitCheck Coach stores fitness records locally on your device. When you sign in,
              Supabase stores account-linked records and syncs them between your devices. The app
              also keeps a device cache. Existing device logs are imported only after your
              confirmation.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Cloud Accounts And Use Of Data</h2>
            <p className="mt-2">
              You can sign in with Apple, Google, or email. These providers may share an account
              identifier and, where available, an email address to create and secure your account.
              Apple may provide a private-relay email address. Fitness logs, goals, goal-phase
              history, workout records, optional exercise targets, weekly-review decisions, and
              notes you save in that account are sent to the mobile backend for storage and
              synchronization. Authentication state is stored using the device&apos;s secure storage.
              Service providers process connection and operational information to run these
              services. FitCheck Coach does not sell your data or use third-party advertising
              trackers. Mobile records are separate from the FitCheck AI web demo.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">FitCheck Coach Plus Purchases</h2>
            <p className="mt-2">
              FitCheck Coach Plus is an optional one-time in-app purchase. Apple processes the
              payment; FitCheck Coach does not receive or store your payment-card details.
              RevenueCat processes purchase status so the app can determine whether your account
              has Plus access and restore a previous purchase. Purchase history is governed by
              Apple&apos;s and RevenueCat&apos;s applicable policies.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Backups And Deletion</h2>
            <p className="mt-2">
              You control where exported backups are saved or shared. In cloud-enabled
              versions, Account includes an account-deletion request with recent sign-in
              confirmation. Successful deletion removes your active cloud account and its synced
              records, revokes connected sign-in authorization where supported, and clears that
              account&apos;s active cache on the requesting device. Interrupted device cleanup may
              require a retry. Signing out is not account deletion.
            </p>
            <p className="mt-2">
              Original device logs, saved import backups, exported files, and caches on other
              devices are not automatically erased by this action. Manage those copies on
              each device or wherever you saved them. Deletion from the active database does
              not promise immediate erasure from service-provider backups or operational logs.
              Contact us for help with retained copies or a failed deletion request.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Health Notice</h2>
            <p className="mt-2">
              FitCheck Coach is a fitness logging tool. It is not a medical device and does not
              provide medical diagnosis or treatment advice.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-950">Contact</h2>
            <p className="mt-2">
              For support or privacy questions, visit the{" "}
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
