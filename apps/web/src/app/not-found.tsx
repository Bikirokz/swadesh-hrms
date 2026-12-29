export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <section className="rounded-xl border border-[#E1E6EE] bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-[#1B2430]">Page not found</h1>
        <p className="mt-2 text-sm text-[#5E6B7A]">
          The requested page does not exist.
        </p>
      </section>
    </main>
  );
}
