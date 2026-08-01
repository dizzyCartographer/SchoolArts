// Mirrors db/migrations/20260801000000_initial_schema.sql

export type PersonRole =
  | "PRINCIPAL"
  | "PTA_PRESIDENT"
  | "TREASURER"
  | "COCHAIR"
  | "TEACHER"
  | "UAC_ADMIN"
  | "ARTIST_CONTACT"
  | "OTHER";

export type ProgramType =
  | "PERFORMANCE"
  | "WORKSHOP_RESIDENCY"
  | "WRITER_RESIDENCY"
  | "ADAPTIVE_WORKSHOP";

export type BookingStatus =
  | "IDEA"
  | "SHORTLISTED"
  | "INQUIRY_SENT"
  | "DATE_HELD"
  | "GRANT_APPLIED"
  | "AWARDED"
  | "CONTRACT_OUT"
  | "SUBMITTED_TO_UAC"
  | "EXECUTED"
  | "SCHEDULED"
  | "COMPLETED"
  | "PAID"
  | "CANCELLED";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type SeasonEventKind =
  | "TRAINING"
  | "EXPO"
  | "PERFORMANCE"
  | "MEETING"
  | "DEADLINE"
  | "OTHER";

export const PERSON_ROLES: { value: PersonRole; label: string }[] = [
  { value: "PRINCIPAL", label: "Principal" },
  { value: "PTA_PRESIDENT", label: "PTA President" },
  { value: "TREASURER", label: "Treasurer" },
  { value: "COCHAIR", label: "Cultural Arts Co-chair" },
  { value: "TEACHER", label: "Teacher" },
  { value: "UAC_ADMIN", label: "UAC Admin" },
  { value: "ARTIST_CONTACT", label: "Artist Contact" },
  { value: "OTHER", label: "Other" },
];

export const PROGRAM_TYPES: { value: ProgramType; label: string }[] = [
  { value: "PERFORMANCE", label: "Performance" },
  { value: "WORKSHOP_RESIDENCY", label: "Workshop / Residency" },
  { value: "WRITER_RESIDENCY", label: "Writer Residency" },
  { value: "ADAPTIVE_WORKSHOP", label: "Adaptive Workshop" },
];

export const BOOKING_STATUSES: { value: BookingStatus; label: string }[] = [
  { value: "IDEA", label: "Idea" },
  { value: "SHORTLISTED", label: "Shortlisted" },
  { value: "INQUIRY_SENT", label: "Inquiry Sent" },
  { value: "DATE_HELD", label: "Date Held" },
  { value: "GRANT_APPLIED", label: "Grant Applied" },
  { value: "AWARDED", label: "Grant Awarded" },
  { value: "CONTRACT_OUT", label: "Contract Out for Signatures" },
  { value: "SUBMITTED_TO_UAC", label: "Submitted to UAC" },
  { value: "EXECUTED", label: "Contract Executed" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "COMPLETED", label: "Completed" },
  { value: "PAID", label: "Paid / Closed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export const EVENT_KINDS: { value: SeasonEventKind; label: string }[] = [
  { value: "TRAINING", label: "Training" },
  { value: "EXPO", label: "Expo" },
  { value: "PERFORMANCE", label: "Performance" },
  { value: "MEETING", label: "Meeting" },
  { value: "DEADLINE", label: "Deadline" },
  { value: "OTHER", label: "Other" },
];

export interface Person {
  id: string;
  name: string;
  role: PersonRole;
  email: string | null;
  phone: string | null;
  organization: string | null;
  notes: string | null;
}

export interface Program {
  id: string;
  artist_id: string;
  title: string;
  program_type: ProgramType;
  grade_levels: string | null;
  price_notes: string | null;
  tech_needs: string | null;
  directory_url: string | null;
  notes: string | null;
}

export interface Artist {
  id: string;
  name: string;
  contact_id: string | null;
  disciplines: string | null;
  notes: string | null;
  programs?: Program[];
  contact?: Person | null;
}

export interface Booking {
  id: string;
  program_id: string | null;
  title: string;
  status: BookingStatus;
  event_date: string | null;
  event_time: string | null;
  location: string | null;
  fee: number | null;
  grant_amount: number | null;
  grant_notes: string | null;
  contract_due_date: string | null;
  notes: string | null;
  program?: (Program & { artist?: Artist | null }) | null;
}

export interface ChecklistItem {
  text: string;
  done: boolean;
}

export interface TaskComponents {
  links?: { label: string; url: string }[];
  checklist?: ChecklistItem[];
  email?: { to?: string; cc?: string; subject?: string; body?: string };
  contact_ids?: string[];
}

export interface Task {
  id: string;
  title: string;
  details: string | null;
  due_date: string | null;
  status: TaskStatus;
  completed_at: string | null;
  assignee: string | null;
  booking_id: string | null;
  season_event_id: string | null;
  components: TaskComponents;
  booking?: { id: string; title: string } | null;
  season_event?: { id: string; title: string } | null;
}

export interface SeasonEvent {
  id: string;
  title: string;
  kind: SeasonEventKind;
  starts_at: string | null;
  ends_at: string | null;
  location: string | null;
  url: string | null;
  details: string | null;
}

export interface Settings {
  id: boolean;
  school_year: string;
  budget: number | null;
  blackout_notes: string | null;
  preferences: Record<string, unknown>;
}

export interface AppMember {
  user_id: string;
  email: string;
}
