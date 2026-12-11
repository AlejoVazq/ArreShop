import { notFound } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Badge, Button, Card, CardHeader, EmptyState, Field, Input, MoneyInput, PageHeader, Select, Table, Td, Textarea, Th, Toggle } from "@/components/ui";

export const metadata = { title: "Sistema visual" };

/** Catálogo interno del sistema visual. No existe en producción. */
export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="min-h-dvh bg-papel-2 text-tinta">
      <div className="plano-surface px-6 py-10 sm:px-10">
        <div className="recuadro max-w-xl p-7">
          <Logo />
          <h1 className="font-display mt-5 text-[44px] leading-[0.95]">Sistema visual del plano</h1>
          <p className="mt-3 max-w-[52ch] text-[17px] text-tinta-2">Cada componente base en sus estados. Página interna, no se publica.</p>
          <div className="mt-5 flex flex-wrap items-center gap-6">
            <span className="marcador marcador-planta text-[15px]">Vivero Las Rosas · abierto</span>
            <span className="zona inline-block px-3 py-1.5 text-sm">Zona de envío · $1.500</span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10">
        <PageHeader title="Pedidos" description="Encabezado de página del panel, con vuelta atrás y acciones." back={{ href: "/dev/ui", label: "Volver" }} actions={<><Button variant="secondary">Exportar</Button><Button>Nuevo pedido</Button></>} />

        <Card>
          <CardHeader title="Botones" description="Variantes, tamaños y deshabilitado." />
          <div className="grid gap-4 p-5">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Guardar cambios</Button>
              <Button variant="secondary">Ver tienda</Button>
              <Button variant="ghost">Cancelar</Button>
              <Button variant="danger">Borrar producto</Button>
              <Button variant="kraft">Oscuro</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Chico</Button>
              <Button size="md">Mediano</Button>
              <Button size="lg">Grande</Button>
              <Button disabled>Guardando…</Button>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Campos" />
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label="Nombre del local" htmlFor="f1" hint="Así lo ven tus clientes.">
              <Input id="f1" defaultValue="Vivero Las Rosas" />
            </Field>
            <Field label="Precio" htmlFor="f2">
              <MoneyInput id="f2" defaultValue="12.500" />
            </Field>
            <Field label="Email" htmlFor="f3" hint={<span className="text-bad">Falta la arroba. Revisá el email.</span>}>
              <Input id="f3" aria-invalid="true" defaultValue="rollup.gmail.com" />
            </Field>
            <Field label="Categoría" htmlFor="f4">
              <Select id="f4" defaultValue="plantas">
                <option value="plantas">Plantas</option>
                <option value="macetas">Macetas</option>
              </Select>
            </Field>
            <Field label="Deshabilitado" htmlFor="f5">
              <Input id="f5" disabled defaultValue="mitienda.ar/vivero" />
            </Field>
            <Field label="Descripción" htmlFor="f6">
              <Textarea id="f6" placeholder="Contá cómo cuidarla" />
            </Field>
            <Toggle name="t1" defaultChecked label="Retiro en el local" hint="Sin costo para el cliente." />
            <Toggle name="t2" label="Envío por zona" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Etiquetas de estado" description="Siempre con texto; el color acompaña." />
          <div className="flex flex-wrap gap-2 p-5">
            <Badge>Borrador</Badge>
            <Badge tone="ink">Nuevo</Badge>
            <Badge tone="ok">Pagado</Badge>
            <Badge tone="warn">Por armar</Badge>
            <Badge tone="bad">Sin stock</Badge>
            <Badge tone="kraft">Retiro</Badge>
          </div>
        </Card>

        <Card>
          <CardHeader title="Tabla" />
          <div className="p-5">
            <Table>
              <thead>
                <tr><Th>Pedido</Th><Th>Cliente</Th><Th>Estado</Th><Th numeric>Total</Th></tr>
              </thead>
              <tbody>
                <tr><Td>#1042</Td><Td>Marta G.</Td><Td><Badge tone="ok">Pagado</Badge></Td><Td numeric>$18.400</Td></tr>
                <tr><Td>#1041</Td><Td>Julián R.</Td><Td><Badge tone="warn">Por armar</Badge></Td><Td numeric>$7.250</Td></tr>
                <tr><Td>#1040</Td><Td>Sofía P.</Td><Td><Badge>Entregado</Badge></Td><Td numeric>$102.900</Td></tr>
              </tbody>
            </Table>
          </div>
        </Card>

        <Card>
          <EmptyState icon={<span className="font-display text-xl">0</span>} title="Todavía no hay pedidos" text="Cuando alguien compre en tu tienda, el pedido aparece acá y te avisamos por WhatsApp." action={<Button variant="secondary">Compartir mi tienda</Button>} />
        </Card>

        <div className="bg-tinta p-6"><Logo tone="light" /></div>
      </div>
    </main>
  );
}
