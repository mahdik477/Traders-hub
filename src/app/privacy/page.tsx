import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME } from "@/lib/sections";
import { PRO_NAME } from "@/lib/pro/plan";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information TolaTrade stores, why, and how to delete it.",
};

// Not yet reviewed by a lawyer (same for /disclaimer). Written to match what the site actually does today:
//   * optional accounts (Supabase Auth: Google, emailed code or an optional
//     password, hashed by Supabase) storing only a
//     user id, an email address and an 18+ confirmation time;
//   * saved listings, comparisons, recently viewed, learning progress,
//     "what I'm using" ticks and per-firm alert preferences, kept in the browser and — when signed in —
//     on the person's own account rows;
//   * Pro (Stripe): payments happen on Stripe's site. We keep only the Stripe
//     customer number, plan status and dates (table `subscriptions`);
//   * no marketing or alert emails are sent yet (only account emails, sent through Resend: sign-in code, confirm
//     address, password reset); the alert tick is a recorded preference only.
// Visits and partner-link clicks are counted without cookies by Vercel Web
// Analytics (src/components/SiteAnalytics.tsx).
// Update this page the day any of that changes (an email tool, other analytics…).
export default function PrivacyPage() {
  return (
    <div className="max-w-3xl">
      <PageIntro title={<>Privacy Policy</>} />
      <p className="meta mt-3">Last updated: 27 December 2026.</p>

      <div className="mt-8 space-y-8 text-muted">
        <section>
          <h2 className="section-title text-foreground">The short version</h2>
          <p className="mt-2">
            You can use everything on {SITE_NAME} except {PRO_NAME} without an account and without telling us who you are.
            We count visits and clicks on partner links, without cookies, to see what people find useful. If you choose to create an account, we store the minimum needed to run it: a user id,
            your email address, and the time you confirmed you are 18 or over — plus the things you
            choose to save or tick on the site, and a password if you choose to set one. We don&apos;t ask for or use names, photos or phone
            numbers (see the note about Google below). If you buy Pro, you pay on Stripe&apos;s site and we never see your
            card number. We don&apos;t sell your data, and we
            don&apos;t send marketing email.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">What we collect, and when</h2>
          <h3 className="mt-3 font-semibold text-foreground">Without an account</h3>
          <p className="mt-2">
            We count page visits and clicks on our partner (affiliate) links, using Vercel Web Analytics.
            For each one, Vercel may record the time, the page address or the partner whose link was clicked, the site
            you came from, any campaign label in the link you followed, your approximate location (such as
            country or city), and your device type, operating system and browser. It sets no cookies.
            To tell one visitor from another, it creates a code from the request your browser sends. Vercel
            says this visitor session is discarded after 24 hours and that the figures aren&apos;t tied to you or
            your IP address. We only see totals, and we don&apos;t connect them to your account or email.
          </p>
          <p className="mt-2">
            The site also remembers a few preferences in your own browser&apos;s local
            storage so they&apos;re there next visit: the country you picked on
            Prop Firms, listings you&apos;ve saved, pages you&apos;ve viewed recently, Learn parts and
            quizzes you&apos;ve marked done, any price-alert boxes you&apos;ve ticked, and the firms, brokers,
            courses and tools you&apos;ve marked as ones you use (&ldquo;I use this&rdquo;). Those preferences never
            leave your device unless you sign in; clearing your browser&apos;s site data removes them.
          </p>
          <h3 className="mt-4 font-semibold text-foreground">With an account</h3>
          <p className="mt-2">
            If you create an account (with Google, with a code we email you, or with an email address and
            a password), our account provider creates a user id for you and we store:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>your email address (from Google, or the one you typed);</li>
            <li>the date and time you ticked &ldquo;I&apos;m 18 or over&rdquo;;</li>
            <li>
              the same preferences listed above — saved listings, saved comparisons, recently viewed
              pages, learning progress, which firms you&apos;ve asked for price or promo alerts about,
              and the firms, brokers, courses and tools you&apos;ve marked as ones you use — so they follow
              you to other devices. &ldquo;I use this&rdquo; is something you tick yourself; we don&apos;t
              check it, count it across people or show it to anyone else.
            </li>
            <li>
              if you choose to set one, your password. Our account provider stores it in hashed form (it
              can&apos;t be read back, including by us); we never see, store or log it ourselves. Setting a
              password is optional — you can always sign in with Google or an emailed code instead.
            </li>
          </ul>
          <p className="mt-2">
            <strong className="font-semibold text-foreground">If you press &ldquo;Get {PRO_NAME}&rdquo;</strong>, we send Stripe
            your email address and user id, even if you don&apos;t finish paying. You type your payment details on
            Stripe&apos;s own page, not on ours. We store the customer number Stripe gives you, whether your plan is active, and the dates it renews or ends. In
            our Stripe account we can also see your payments, the name and country you gave Stripe, and the type, last
            four digits and expiry date of your card. We never see the full card number.
          </p>
          <p className="mt-2">
            An account is only created on the &ldquo;Create your account&rdquo; page, or the first time
            you continue with Google. Asking for a sign-in code on the &ldquo;Sign in&rdquo; page never
            creates one. If you sign up with a password, we email you a code to confirm the address is
            yours before the account can be used. The address you type (and the password, in hashed
            form) is stored from the moment you submit the form, even if the code is never entered.
            Unconfirmed accounts can&apos;t be signed in to; if one was created with your address by
            mistake, email us and we&apos;ll delete it. To protect the people who use {SITE_NAME}, both pages
            show the same &ldquo;check your inbox&rdquo; message whether or not an address already has an
            account, so nobody can use them to find out who has one.
          </p>
          <p className="mt-2">
            When you sign in with Google, Google also sends your display name and profile picture. Our
            sign-in provider (Supabase) keeps them, along with sign-in timestamps, in its own sign-in
            record for your account.{" "}
            <strong className="font-semibold text-foreground">
              We never copy them into our own tables and never display them
            </strong>
            , and they are deleted with everything else when you delete your account. We use the email
            address only.
          </p>
          <p className="mt-2">
            We don&apos;t use analytics cookies, advertising cookies or tracking pixels. The only cookies
            set are the ones that keep you signed in, plus one that remembers you chose &ldquo;Skip for
            now&rdquo; on the choose-a-password screen, so we don&apos;t ask again on every sign-in, and
            one (kept for an hour) that notes a password was created in this browser, so nobody else
            can set a password on your address before you confirm it.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Why we collect it, and our legal basis</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong className="font-semibold text-foreground">Running your account</strong> — the user
              id, email and (if you set one) your password are what let you sign in and keep your saved
              items, progress and &ldquo;I use this&rdquo; ticks in sync. Legal basis:
              performance of a contract with you (GDPR Article 6(1)(b)).
            </li>
            <li>
              <strong className="font-semibold text-foreground">Payments for {PRO_NAME}</strong> — we use the details
              above to take your payment, switch Pro on and off, and handle refunds and disputes. Legal basis:
              performance of a contract with you (Article 6(1)(b)), and our legal duty to keep records of sales
              (Article 6(1)(c)).
            </li>
            <li>
              <strong className="font-semibold text-foreground">The 18+ confirmation</strong> — the site
              is for adults and we keep a record that you told us so. Legal basis: our legitimate
              interest in not offering accounts to children (Article 6(1)(f)).
            </li>
            <li>
              <strong className="font-semibold text-foreground">Price and promo alerts</strong> — the
              tick box on a firm&apos;s page is <em>unticked by default</em> and only records that you
              asked. <strong className="font-semibold text-foreground">No alert emails are sent yet.</strong>{" "}
              If and when we start sending them, they will go only to people who ticked the box, every
              email will carry an unsubscribe link, and we&apos;ll update this page first. Legal basis:
              your consent (Article 6(1)(a)), which you can withdraw by unticking the box or deleting
              your account.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Counting visits and partner clicks</strong>{" "}
              — this shows us which pages and listings people use and whether our advertising works. Legal
              basis: our legitimate interest in understanding and improving the site (Article 6(1)(f)).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="section-title text-foreground">Who else sees it</h2>
          <p className="mt-2">
            We don&apos;t sell, rent or trade your data to anyone. These service providers process it on our
            behalf, only to the extent needed to do their job:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong className="font-semibold text-foreground">Supabase</strong> hosts our account
              database and handles sign-in, including creating the sign-in, sign-up confirmation and password-reset
              codes, and storing your password in hashed form if you set one.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Resend</strong> delivers those account
              emails, so it handles your email address and the content of the email, including the
              one-time code. We have open and click tracking switched off. Resend keeps its own delivery
              records for a limited time, which can be after you delete your account.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Google</strong>, if you choose
              &ldquo;Continue with Google&rdquo;, tells us your email address and that you signed in.
              Google&apos;s own privacy policy covers what Google itself records.
            </li>
            <li>
              <strong className="font-semibold text-foreground">Stripe</strong>, only if you press &ldquo;Get {PRO_NAME}&rdquo;, takes the
              payment, runs the billing page and sends receipts. It checks payments for fraud and sets its own cookies on
              its own pages. It also uses some of this data for its own legal duties, as its{" "}
              <a href="https://stripe.com/privacy" className="text-accent underline" rel="noreferrer">
                privacy policy
              </a>{" "}
              explains.
            </li>
          </ul>
          <p className="mt-2">
            If we start sending alert emails, we&apos;ll say here which service sends them. Our hosting
            provider (Vercel) serves the pages and sees ordinary web server logs such as IP addresses,
            as any website host does.
          </p>
          <p className="mt-2">
            As well as the providers listed above, Vercel processes data on our behalf when it counts visits and
            partner clicks. When you
            open a partner link you leave {SITE_NAME}, and that company&apos;s own privacy policy applies. The
            link contains our partner code, so the company can tell you came from us.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">How long we keep it</h2>
          <p className="mt-2">
            Account data: for as long as your account exists. Delete your account (see below) and everything about you
            is removed from our database immediately — the deletion cascades through every table. If you ever pressed
            &ldquo;Get {PRO_NAME}&rdquo;, Stripe keeps its own record of your email address, user id and any payments, and we
            can still see it in our Stripe account. Email us to ask for it to be erased, apart from anything the law
            requires to be kept. If
            you simply stop using the site, we may delete accounts that have been inactive for a long
            time; we&apos;ll say so here before we start doing that.
          </p>
          <p className="mt-2">
            Visit and partner-click counts: Vercel discards the visitor session after 24 hours. The counts
            themselves are kept for longer, for as long as our Vercel plan stores them, and aren&apos;t
            linked to your account.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Deleting your account</h2>
          <p className="mt-2">
            Open{" "}
            <Link href="/my-hub" className="text-accent hover:underline">
              My Hub
            </Link>{" "}
            while signed in and choose &ldquo;Delete my account&rdquo;. It asks you to confirm, then
            removes your user id, email, confirmation time and every saved item, comparison, progress
            tick and alert preference, the firms, brokers, courses and tools you&apos;ve marked as ones you
            use, and your password if you set one. If you&apos;re on {PRO_NAME}, it is cancelled straight away and you
            aren&apos;t charged again. There&apos;s no waiting period, and we don&apos;t keep an archive copy. The
            exceptions are Resend&apos;s own delivery records of account emails already sent to you, which it
            keeps for a limited time, and Stripe&apos;s record of your email address, user id and any payments.
            Anything stored only in your browser stays until you clear that browser&apos;s site data.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Your rights</h2>
          <p className="mt-2">
            Under GDPR (and similar data-protection laws elsewhere), you can ask us to:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>tell you what data of yours we hold (almost all of it is visible in My Hub);</li>
            <li>correct it, if it&apos;s wrong;</li>
            <li>delete it entirely (&ldquo;the right to be forgotten&rdquo; — see above, it&apos;s self-service);</li>
            <li>stop using it, without deleting it, in some cases;</li>
            <li>give you a copy of it in a portable format, if you want to take it elsewhere; and</li>
            <li>object to us using it, or withdraw your consent, at any time.</li>
          </ul>
          <p className="mt-2">
            To exercise any of these, contact us using the details below. We&apos;ll respond within 30
            days. If you&apos;re not satisfied with how we&apos;ve handled your request, you also have the
            right to complain to your local data protection authority.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Children&apos;s privacy</h2>
          <p className="mt-2">
            {SITE_NAME} isn&apos;t directed at children, and accounts are for people aged 18 or over —
            we ask you to confirm this the first time you sign in. Choosing &ldquo;I&apos;m under 18&rdquo;
            deletes the account that was just created, email address included. If we learn an account
            belongs to someone under 18 we&apos;ll delete it.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Security</h2>
          <p className="mt-2">
            Your data sits in a database where every table is protected by row-level security: a
            signed-in person can read and change only their own rows, and nobody can read anyone
            else&apos;s — including through the public key the website itself uses. Passwords are optional. If
            you set one, our account provider (Supabase) stores it only in hashed form: it can&apos;t be read
            back, including by us, and we never see or log it. You can always sign in with Google or a
            one-time emailed code instead.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Changes to this policy</h2>
          <p className="mt-2">
            If what we collect or how we use it changes — for example when we start sending alert
            emails, or change how we count visits — we&apos;ll update this page and change the &ldquo;last updated&rdquo;
            date at the top.
          </p>
        </section>

        <section>
          <h2 className="section-title text-foreground">Contact us</h2>
          <p className="mt-2">
            For any question about this policy, or to exercise any of the rights above, contact us at{" "}
            <a href="mailto:privacy@tolatrade.com" className="text-accent hover:underline">
              privacy@tolatrade.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
