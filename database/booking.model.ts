import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Basic but reliable RFC-5322-inspired email pattern */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type:     Schema.Types.ObjectId,
      ref:      'Event',
      required: true,
      // Index speeds up lookups like "all bookings for event X"
      index:    true,
    },
    email: {
      type:      String,
      required:  true,
      trim:      true,
      lowercase: true, // normalise to lowercase before storing
      validate: {
        validator: (value: string) => EMAIL_REGEX.test(value),
        message:   (props: { value: string }) => `"${props.value}" is not a valid email address.`,
      },
    },
  },
  { timestamps: true }
);

/**
 * Pre-save hook: confirm the referenced Event exists before persisting a booking.
 * This prevents orphaned bookings that point to non-existent events.
 */
BookingSchema.pre('save', async function (next) {
  // Only verify the reference when eventId is new or has changed
  if (!this.isModified('eventId')) return next();

  const exists = await mongoose.model('Event').exists({ _id: this.eventId });

  if (!exists) {
    return next(
      new Error(`Cannot create booking: Event with ID "${this.eventId}" does not exist.`)
    );
  }

  next();
});

// Guard against model re-registration during Next.js hot-reloads
const Booking: Model<IBooking> =
  (mongoose.models.Booking as Model<IBooking>) ??
  mongoose.model<IBooking>('Booking', BookingSchema);

export default Booking;
