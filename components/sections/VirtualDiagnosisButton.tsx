"use client";

import { Video } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const VIRTUAL_DIAGNOSIS_EVENT = "nmm:diagnostico-virtual";

/** Lleva al formulario de la orden con el diagnóstico por videollamada ya elegido. */
export function VirtualDiagnosisButton() {
  return (
    <Button
      variant="primary"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(VIRTUAL_DIAGNOSIS_EVENT));
        document.getElementById("solicitud")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      <Video className="size-4" /> Agendar diagnóstico virtual
    </Button>
  );
}
