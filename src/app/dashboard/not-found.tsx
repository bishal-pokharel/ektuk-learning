import { NotFoundMessage } from "@/components/not-found-message";

// The dashboard frame, with <main>, is already around it.
export default function NotFound() {
  return <NotFoundMessage home="/dashboard" />;
}