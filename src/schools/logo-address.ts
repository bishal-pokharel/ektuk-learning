// Where the browser finds a school's logo. Every new picture has a new version, so it has a new
// address too. That is why browsers can keep a logo for a year and still show a new one at once.
export function logoAddress(schoolId: string, version: string | null) {
  return version ? `/logos/${schoolId}/${version}` : null;
}