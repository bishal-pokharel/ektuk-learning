import { NotFoundMessage } from "@/components/not-found-message";

// For a story or exercise that doesn't exist. The public frame is already around it.
export default function NotFound() {
  return (
    <main>
      <NotFoundMessage />
    </main>
  );
}