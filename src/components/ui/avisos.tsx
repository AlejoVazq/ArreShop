"use client";
import { createContext, useEffect, useRef, type ReactNode } from "react";
import { Toaster, toast } from "sonner";

/** Adentro de <Avisos>, lo que se guarda bien se cuenta con un aviso flotante. */
export const AvisosCtx = createContext(false);

export function Avisos({ children }: { children: ReactNode }) {
  return (
    <AvisosCtx.Provider value={true}>
      {children}
      <Toaster
        position="bottom-center"
        offset={28}
        mobileOffset={{ bottom: "calc(80px + env(safe-area-inset-bottom))", left: 16, right: 16 }}
        toastOptions={{
          duration: 4000,
          style: { background: "#151515", color: "#fff", border: 0, borderRadius: 12, fontFamily: "inherit", fontSize: 15.5, fontWeight: 600, padding: "14px 18px" },
        }}
      />
    </AvisosCtx.Provider>
  );
}

/** Formulario de un botón (cambiar un estado, ocultar, borrar): hace lo suyo y avisa. */
export function FormAviso({ action, aviso, className, children }: { action: (fd: FormData) => Promise<void | { error?: string }>; aviso: string; className?: string; children: ReactNode }) {
  return (
    <form
      className={className}
      action={async (fd) => {
        const r = await action(fd);
        if (r && r.error) toast.error(r.error);
        else toast.success(aviso);
      }}
    >
      {children}
    </form>
  );
}

/** Aviso al llegar a una página después de guardar en otra. */
export function AvisoAlLlegar({ children }: { children: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    toast.success(children);
    const u = new URL(location.href);
    u.searchParams.delete("guardado");
    history.replaceState(history.state, "", u);
  }, [children]);
  return null;
}
