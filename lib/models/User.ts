import { Schema, model, models } from 'mongoose'

const UserSchema = new Schema(
  {
    firstName: String,
    lastName: String,
    phoneNumber: String,
    // Keep role temporarily for backward compatibility with existing integrations.
    role: {
      type: String,
      enum: ['admin', 'editor', 'photographer', 'receptionist'],
    },
    roles: {
      type: [{
        type: String,
        enum: ['admin', 'editor', 'photographer', 'receptionist'],
      }],
      default: undefined,
    },
    email: { type: String },
    password: String,
  },
  { timestamps: true }
)

UserSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: { email: { $type: 'string' } }
  }
)

export const User = models.User || model('User', UserSchema)
