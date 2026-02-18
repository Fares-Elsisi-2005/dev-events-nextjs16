import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: 'online' | 'offline' | 'hybrid';
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

/** Converts a title into a URL-friendly slug (e.g. "Hello World!" → "hello-world") */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')   // strip non-word chars except spaces and hyphens
    .replace(/[\s_]+/g, '-')    // collapse whitespace / underscores into a single hyphen
    .replace(/^-+|-+$/g, '');   // trim leading/trailing hyphens
}

/**
 * Normalises a date string to ISO 8601 date format (YYYY-MM-DD).
 * Throws if the value cannot be parsed as a valid date.
 */
function normalizeDate(raw: string): string {
  const parsed = new Date(raw);
  if (isNaN(parsed.getTime())) {
    throw new Error(`Invalid date: "${raw}". Provide a parseable date string.`);
  }
  return parsed.toISOString().split('T')[0]; // e.g. "2025-08-20"
}

/**
 * Normalises time to 24-hour HH:MM format.
 * Accepts "9:00 AM", "9:00AM", "14:30", etc.
 * Throws if the format cannot be parsed.
 */
function normalizeTime(raw: string): string {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) {
    throw new Error(
      `Invalid time: "${raw}". Expected formats: "HH:MM", "H:MM AM", or "H:MM PM".`
    );
  }

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  if (hours > 23 || minutes > 59) {
    throw new Error(`Time out of range: "${raw}".`);
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

const EventSchema = new Schema<IEvent>(
  {
    title:       { type: String, required: true,  trim: true },
    // slug is auto-generated in the pre-save hook; unique index enforced below
    slug:        { type: String, unique: true,    trim: true },
    description: { type: String, required: true,  trim: true },
    overview:    { type: String, required: true,  trim: true },
    image:       { type: String, required: true,  trim: true },
    venue:       { type: String, required: true,  trim: true },
    location:    { type: String, required: true,  trim: true },
    date:        { type: String, required: true },
    time:        { type: String, required: true },
    mode: {
      type:     String,
      required: true,
      enum:     { values: ['online', 'offline', 'hybrid'], message: 'mode must be online, offline, or hybrid' },
    },
    audience:  { type: String,   required: true, trim: true },
    agenda:    { type: [String], required: true },
    organizer: { type: String,   required: true, trim: true },
    tags:      { type: [String], required: true },
  },
  { timestamps: true }
);

EventSchema.pre('save', function (next) {
  // Regenerate the slug only when the title is new or has changed
  if (this.isModified('title')) {
    this.slug = generateSlug(this.title);
  }

  // Always normalise date and time so stored values are in a consistent format
  try {
    this.date = normalizeDate(this.date);
    this.time = normalizeTime(this.time);
  } catch (err) {
    return next(err instanceof Error ? err : new Error(String(err)));
  }

  next();
});

// Guard against model re-registration during Next.js hot-reloads
const Event: Model<IEvent> =
  (mongoose.models.Event as Model<IEvent>) ??
  mongoose.model<IEvent>('Event', EventSchema);

export default Event;
