import type { Metadata } from "next";
import PreuploadWaitingPage from "@/components/PreuploadWaitingPage";

export const metadata: Metadata = {
  title: "Launching Soon | Kapstone Tours & Travels",
  description: "Kapstone Tours & Travels is opening soon with flights, visas, hotels, Umrah, and custom holiday planning."
};

export default function PreuploadPage() {
  return <PreuploadWaitingPage />;
}
