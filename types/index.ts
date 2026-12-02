export type Designation = "student" | "teacher";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | "EXPIRED";
export type NoteStatus = "published" | "private" | "deleted";

export interface User {
  _id: string;
  name: string;
  email: string;
  designation: Designation;
  college: string;
  department: string;
  course?: string;
  academicYear?: string;
  admissionYear?: number;
  position?: string;
  teachingExperience?: number;
  profileImage?: string;
  bio?: string;
  isEmailVerified: boolean;
  role: "user" | "admin";
  chocolateBalance: number;
  totalEarnings: number;
  createdAt: string;
  updatedAt: string;
}

/** Public creator shape (no email or private balances). */
export interface CreatorSummary {
  _id: string;
  name: string;
  designation: Designation;
  department?: string;
  college?: string;
  course?: string;
  academicYear?: string;
  position?: string;
  teachingExperience?: number;
  profileImage?: string;
  bio?: string;
  chocolateBalance?: number;
  createdAt?: string;
}

export interface Note {
  _id: string;
  title: string;
  description: string;
  subject: string;
  department: string;
  course: string;
  academicYear: string;
  semester?: number;
  fileUrl: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  fileSize: number;
  uploadedBy: CreatorSummary | string;
  creatorName: string;
  creatorDesignation: Designation;
  downloadCount: number;
  chocolateCount: number;
  ratingAverage: number;
  ratingCount: number;
  status: NoteStatus;
  previewable?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  supporterId: CreatorSummary | string;
  creatorId: CreatorSummary | string;
  noteId: string;
  supporterName: string;
  creatorName: string;
  noteTitle: string;
  chocolateQuantity: number;
  unitPrice: number;
  amount: number;
  currency: string;
  message: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  payeeVpa: string;
  isSimulated: boolean;
  failureReason?: string;
  expiresAt: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface OtpChallenge {
  email: string;
  expiresInSeconds: number;
  resendAvailableAt?: string;
  devMode: boolean;
  devOtp?: string;
}

export interface DashboardStats {
  totalNotes: number;
  totalDownloads: number;
  chocolatesReceived: number;
  totalEarnings: number;
  successfulSupports: number;
  uniqueSupporters: number;
  chocolatesSent: number;
  amountSent: number;
  supportsSent: number;
}

export interface ActivityItem {
  id: string;
  type: "upload" | "support_received" | "support_sent" | "payment_failed" | "review_received";
  title: string;
  description: string;
  date: string;
  link?: string;
  amount?: number;
  chocolates?: number;
}

export interface MonthlyEarning {
  month: string;
  label: string;
  amount: number;
  chocolates: number;
  supports: number;
}

export interface RecentSupporter {
  _id: string;
  transactionId?: string;
  supporterName: string;
  supporterId?: CreatorSummary | string;
  supporter?: CreatorSummary | string;
  noteTitle: string;
  noteId: string;
  chocolateQuantity: number;
  amount?: number;
  message?: string;
  completedAt?: string;
}

export interface EarningsData {
  totals: {
    chocolatesReceived: number;
    totalEarnings: number;
    successfulSupports: number;
    uniqueSupporters: number;
  };
  monthly: MonthlyEarning[];
  recentSupporters: RecentSupporter[];
  simulated: boolean;
}

export interface FilterOptions {
  departments: string[];
  subjects: string[];
  courses: string[];
  academicYears: string[];
  fileTypes: string[];
}

export interface CommunityStats {
  members: number;
  students: number;
  teachers: number;
  notes: number;
  downloads: number;
  chocolates: number;
  departments: number;
}

export interface NoteQuery {
  page?: number;
  limit?: number;
  q?: string;
  subject?: string;
  department?: string;
  course?: string;
  academicYear?: string;
  semester?: number | string;
  fileType?: string;
  uploaderType?: "all" | Designation;
  sort?: "newest" | "oldest" | "downloads" | "supported" | "rating";
}

export interface Review {
  _id: string;
  noteId: string;
  userId: CreatorSummary | string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
  distribution: Record<"1" | "2" | "3" | "4" | "5", number>;
}

export interface ReviewList {
  reviews: Review[];
  summary: ReviewSummary;
  myReview: Review | null;
}
