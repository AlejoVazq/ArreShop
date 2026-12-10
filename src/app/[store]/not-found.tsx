import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <p className="text-[64px] font-bold leading-none text-black/15">404</p>
      <h1 className="mt-4 text-[22px] font-bold">No encontramos esta página</h1>
      <p className="mt-2 text-black/60">Puede que el producto ya no esté o que el link tenga un error.</p>
      <Link href="/" className="mt-6 inline-block font-semibold underline">Volver al inicio</Link>
    </div>
  );
}
