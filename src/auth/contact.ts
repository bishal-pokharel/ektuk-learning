// People type the same email or phone in different ways. This gives one way for all of them,
// so "Sita@Example.com " and "sita@example.com" are the same person.
// Use it when saving a user AND when logging in.
export function cleanContact(typed: string) {
  const text = typed.normalize("NFKC").trim().toLowerCase();
  if (text.includes("@")) return { email: text };

  // 984-123 4567 and +977 9841234567 both become 9841234567
  return { phone: text.replace(/[^\d]/g, "").replace(/^(00)?977(?=\d{10}$)/, "") };
}