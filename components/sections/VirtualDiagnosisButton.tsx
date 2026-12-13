"use client";

import { Video } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import { Button } from "@/components/ui/Button";

export const VIRTUAL_DIAGNOSIS_EVENT = "nmm:diagnostico-virtual";
/** Con la agenda conectada: abre el calendario de citas por Meet (`MeetBooking`) */
export const MEET_BOOKING_EVENT = "nmm:agendar-meet";

/**
 * Con la agenda conectada abre el calendario para elegir día y hora. Sin conectar lleva al
 * formulario de la orden con el diagnóstico por videollamada ya elegido.
 */
export function VirtualDiagnosisButton({ variant = "primary", label = "Agendar diagnóstico virtual" }: { variant?: "primary" | "brass"; label?: string }) {
  const { meet } = useCatalog();
  return (
    <Button
      variant={variant}
      onClick={() => {
        if (meet) {
          window.dispatchEvent(new CustomEvent(MEET_BOOKING_EVENT));
          return;
        }
        window.dispatchEvent(new CustomEvent(VIRTUAL_DIAGNOSIS_EVENT));
        document.getElementById("solicitud")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      <Video className="size-4" /> {label}
    </Button>
  );
}
