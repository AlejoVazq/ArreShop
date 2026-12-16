import { Banknote, Landmark, ScanLine, Wallet } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { Badge, Card, Field, Input, PageHeader, Select, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { cvuAvailableFor, cvuProviderInfo } from "@/lib/payments/cvu";
import { savePaymentsAction } from "../settings-actions";

export const metadata = { title: "Medios de pago" };

export default async function PaymentsPage() {
  const { store: s } = await requireStore();
  const cvu = cvuProviderInfo();
  const cvuOk = cvuAvailableFor(s);
  return (
    <>
      <PageHeader title="Medios de pago" description="Elegí cómo te pagan tus clientes. Nosotros no cobramos comisión por ninguna venta." />
      <ActionForm action={savePaymentsAction} className="flex flex-col gap-6">
        <Card>
          <Section icon={<Landmark className="h-5 w-5" />} title="Transferencia bancaria" badge={<Badge tone="ok">Recomendado · sin costo</Badge>}>
            <p className="text-[14.5px] text-tinta-2">
              Usá la cuenta que quieras: tu banco, Mercado Pago, Ualá, Brubank, Naranja X… Recibir transferencias no tiene costo y la plata llega al instante,
              sin retenciones. Cada pedido lleva un código (por ejemplo K7QM-4XPA) que el cliente pone en el concepto de la transferencia, así identificás el pago de un vistazo.
            </p>
            <Toggle name="transferEnabled" defaultChecked={s.transferEnabled} label="Aceptar transferencias" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Alias" htmlFor="transferAlias">
                <Input id="transferAlias" name="transferAlias" defaultValue={s.transferAlias ?? ""} placeholder="mi.local.mp" />
              </Field>
              <Field label="CBU o CVU" htmlFor="transferCbu">
                <Input id="transferCbu" name="transferCbu" defaultValue={s.transferCbu ?? ""} inputMode="numeric" placeholder="22 números" className="tabular" />
              </Field>
              <Field label="Titular de la cuenta" htmlFor="transferHolder">
                <Input id="transferHolder" name="transferHolder" defaultValue={s.transferHolder ?? ""} />
              </Field>
              <Field label="Banco o billetera" htmlFor="transferBank">
                <Input id="transferBank" name="transferBank" defaultValue={s.transferBank ?? ""} placeholder="Ej: Mercado Pago" />
              </Field>
              <Field label="Descuento por pagar con transferencia" htmlFor="transferDiscount" hint="Opcional. Un 5% o 10% motiva a pagar así.">
                <div className="relative">
                  <Input id="transferDiscount" name="transferDiscount" defaultValue={s.transferDiscount || ""} inputMode="numeric" placeholder="0" className="pr-8" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-tinta-2">%</span>
                </div>
              </Field>
            </div>
          </Section>
        </Card>

        <Card>
          <Section icon={<ScanLine className="h-5 w-5" />} title="CVU único por pedido" badge={cvu.simulated ? <Badge tone="warn">Modo demostración</Badge> : <Badge tone="ok">{cvu.name}</Badge>}>
            <p className="text-[14.5px] text-tinta-2">
              Cada pedido recibe su propio CVU. Cuando el cliente transfiere, el pago se confirma solo y el pedido pasa a “Pagado” sin que tengas que revisar nada.
            </p>
            {cvu.simulated ? (
              <p className="rounded-[4px] bg-warn-soft px-3.5 py-3 text-[14px] text-warn">
                {cvuOk
                  ? "Funciona en modo demostración: el CVU es de prueba y la acreditación se simula desde la página del pedido. Para cobrar de verdad la plataforma tiene que conectar un proveedor de CVU."
                  : "Próximamente: se activa cuando la plataforma conecte un proveedor de CVU. Mientras tanto usá transferencia al alias, que tampoco tiene costo."}
              </p>
            ) : null}
            <Toggle name="cvuEnabled" defaultChecked={s.cvuEnabled} label="Ofrecer CVU único por pedido" />
          </Section>
        </Card>

        <Card>
          <Section icon={<Banknote className="h-5 w-5" />} title="Efectivo o pago en el local">
            <Toggle name="cashEnabled" defaultChecked={s.cashEnabled} label="Aceptar pago en efectivo al retirar o recibir" />
          </Section>
        </Card>

        <Card>
          <Section icon={<Wallet className="h-5 w-5" />} title="Mercado Pago (tarjetas)">
            <p className="text-[14.5px] text-tinta-2">
              Para cobrar con tarjeta de crédito o débito. Ojo: Mercado Pago cobra su propia comisión y puede demorar la acreditación según el plazo que elijas en tu cuenta. Nosotros no sumamos nada.
            </p>
            <Toggle name="mpEnabled" defaultChecked={s.mpEnabled} label="Aceptar Mercado Pago" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Access Token" htmlFor="mpAccessToken" hint={<>Lo sacás en Mercado Pago → Tu negocio → Configuración → Credenciales.</>}>
                <Input id="mpAccessToken" name="mpAccessToken" type="password" defaultValue="" placeholder={s.mpAccessToken ? "Guardado ✓ · pegá uno nuevo para reemplazarlo" : "APP_USR-…"} autoComplete="off" />
              </Field>
              <Field label="Public Key (opcional)" htmlFor="mpPublicKey">
                <Input id="mpPublicKey" name="mpPublicKey" defaultValue={s.mpPublicKey ?? ""} autoComplete="off" />
              </Field>
              <Field label="Anunciar cuotas sin interés" htmlFor="installments" hint="Solo muestra “3 cuotas sin interés de $X” en los productos. Las cuotas se activan en tu cuenta de Mercado Pago: elegí acá lo mismo que tengas ahí.">
                <Select id="installments" name="installments" defaultValue={String(s.installments)}>
                  <option value="0">No mostrar</option>
                  {[2, 3, 6, 9, 12].map((n) => <option key={n} value={n}>{n} cuotas</option>)}
                </Select>
              </Field>
            </div>
          </Section>
        </Card>

        <div className="flex justify-end">
          <SubmitButton size="lg">Guardar medios de pago</SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}

function Section({ icon, title, badge, children }: { icon: React.ReactNode; title: string; badge?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-[4px] bg-plano text-tinta">{icon}</span>
        <h2 className="text-[17px] font-bold">{title}</h2>
        {badge}
      </div>
      {children}
    </div>
  );
}
