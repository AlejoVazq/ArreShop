"use client";
import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./index";

export function PasswordInput(p: Omit<ComponentProps<"input">, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Input {...p} type={shown ? "text" : "password"} className="pr-12" />
      <button type="button" onClick={() => setShown((v) => !v)} aria-pressed={shown} aria-label="Mostrar la contraseña" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-texto-2 hover:text-texto">
        {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  );
}
