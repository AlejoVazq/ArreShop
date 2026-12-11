import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="text-[24px] font-bold tracking-[-0.015em]">No encontramos esta página</h1>
      <p className="mt-2 text-t-ink-2">Puede que el producto ya no esté publicado o que el link tenga un error.</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center font-semibold underline underline-offset-4">Volver al inicio</Link>
    </div>
  );
}
