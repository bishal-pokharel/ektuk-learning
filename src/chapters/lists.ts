// The choices in the lesson form. A fixed list, because "Maths", "maths" and "Mathematics"
// would become three different subjects on the school page.
export const SUBJECTS = [
  "Nepali",
  "English",
  "Mathematics",
  "Science",
  "Social Studies",
  "Health and Physical Education",
  "Creative Arts",
  "Computer Science",
  "Optional Mathematics",
  "Economics",
  "Accountancy",
  "Local Subject",
  "Other",
];

// For EkTuk Stories.
export const THEMES = [
  "Courage",
  "Culture",
  "Festivals",
  "Life stories",
  "Nature",
  "Places",
  "Science",
];

export const GRADES = Array.from({ length: 10 }, (_, i) => i + 1); // 1 to 10
export const MAX_LINKS = 10;