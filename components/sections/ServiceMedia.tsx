import Image from "next/image";
import { Camera, Play } from "lucide-react";
import type { WorkshopService } from "@/lib/workshop";

/**
 * Foto o video de un servicio del taller. El recuadro tiene tamaño fijo: con video se
 * reproduce ahí mismo, con foto se muestra la foto y sin ninguno queda el espacio reservado.
 */
export function ServiceMedia({ service }: { service: Pick<WorkshopService, "name" | "photo" | "video"> }) {
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-cream">
      {service.video ? (
        <video controls preload="none" playsInline poster={service.photo} className="absolute inset-0 size-full object-cover">
          <source src={service.video} />
        </video>
      ) : service.photo ? (
        <Image src={service.photo} alt={`${service.name} en el taller`} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-warmgray">
          <span className="flex items-center gap-2">
            <Camera className="size-5" aria-hidden />
            <Play className="size-5" aria-hidden />
          </span>
          <span className="text-xs">Foto y video del servicio</span>
        </div>
      )}
    </div>
  );
}
