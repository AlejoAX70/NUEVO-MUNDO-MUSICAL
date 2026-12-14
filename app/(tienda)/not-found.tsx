import { InstrumentArt } from "@/components/art/InstrumentArt";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70dvh] flex-col items-center justify-center py-24 text-center">
      <InstrumentArt art="cuerdas" className="size-40 text-ink/40" />
      <h1 className="mt-6 text-5xl font-black">Esa nota no existe</h1>
      <p className="mt-3 text-lg text-ink-soft">La página que buscas se movió o nunca estuvo aquí.</p>
      <div className="mt-8">
        <Button href="/catalogo">Ver instrumentos</Button>
      </div>
    </Container>
  );
}
