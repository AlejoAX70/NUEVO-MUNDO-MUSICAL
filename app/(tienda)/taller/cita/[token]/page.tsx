import type { Metadata } from "next";
import { BookingView } from "./BookingView";

export const metadata: Metadata = { title: "Tu cita con el taller", robots: { index: false } };

export default async function BookingPage({ params }: { params: Promise<{ token: string }> }) {
  return <BookingView token={(await params).token} />;
}
