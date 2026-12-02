/** Suggestions for form fields. Users may type their own values too. */
export const DEPARTMENTS = [
  "Computer Science",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Information Technology",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Commerce",
  "Business Administration",
  "Economics",
  "English",
  "Biotechnology",
];

export const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year", "Postgraduate"];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export const SUPPORTED_EXTENSIONS = ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "txt", "jpg", "jpeg", "png"];
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export const CHOCOLATE_UNIT_PRICE = 10;
export const CHOCOLATE_PRESETS = [
  { chocolates: 1, amount: 10 },
  { chocolates: 2, amount: 20 },
  { chocolates: 3, amount: 30 },
  { chocolates: 5, amount: 50 },
  { chocolates: 10, amount: 100 },
];
export const CHOCOLATE_MAX = 100;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "downloads", label: "Most downloaded" },
  { value: "supported", label: "Most supported" },
  { value: "rating", label: "Top rated" },
  { value: "oldest", label: "Oldest first" },
] as const;
