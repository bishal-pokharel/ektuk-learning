// 48271593 is easier to read as 4827 1593.
export function showCode(code: string) {
  const half = code.length / 2;
  return `${code.slice(0, half)} ${code.slice(half)}`;
}

// Students may write spaces, or Nepali numbers: ४८२७ १५९३ becomes 48271593.
export function cleanCode(typed: string) {
  return typed
    .replace(/[०-९]/g, (number) => String("०१२३४५६७८९".indexOf(number)))
    .replace(/\D/g, "");
}