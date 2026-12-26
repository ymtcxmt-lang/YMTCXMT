import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center bg-[var(--surface)] px-4 py-24">
        <div className="max-w-lg rounded-2xl border border-[var(--border)] bg-white p-10 text-center shadow-sm">
          <div className="mb-3 font-mono text-sm font-bold tracking-widest text-[var(--blue-600)]">
            ERROR 404
          </div>
          <h1 className="m-0 mb-3 text-3xl font-extrabold tracking-tight text-[var(--navy-950)]">
            Page Not Found
          </h1>
          <p className="m-0 mb-7 text-sm leading-relaxed text-[var(--muted)]">
            The page you are looking for does not exist or has been moved. Return to our Products home page or Newsroom.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary">Products (Home)</Link>
            <Link href="/newsroom" className="btn btn-outline">Newsroom</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

