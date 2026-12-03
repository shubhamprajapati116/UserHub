// backend/docs/paths/admin.docs.js

const { response } = require("express");
const { required } = require("joi");

const newLocal = "";
module.exports = {
  "/api/admin/users/validate-email": {
    post: {
      tags: ["Admin"],
      summary: "Validate email before inviting a user",
      description:
        "Checks if an email address is valid, deliverable (DNS MX check), non-disposable, and not already registered or pending invitation before an admin sends an invite. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["email"],
              properties: {
                email: {
                  type: "string",
                  format: "email",
                  example: "newuser@example.com",
                  description:
                    "Email address to validate before sending an invitation",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description:
            "Email validation completed (valid email, already registered, pending invite, or undeliverable domain)",
          content: {
            "application/json": {
              examples: {
                validEmail: {
                  summary: "Email is valid and available to invite",
                  value: {
                    valid: true,
                    code: "OK",
                    reason: "Email domain can receive mail.",
                    suggestion: null,
                    exists: false,
                    isPendingInvite: false,
                  },
                },
                inviteAlreadyPending: {
                  summary: "Invitation already pending for this email",
                  value: {
                    valid: false,
                    code: "ALREADY_EXISTS",
                    reason:
                      "An invitation is already pending for this email address.",
                    suggestion: null,
                    exists: true,
                    isPendingInvite: true,
                  },
                },
                alreadyRegistered: {
                  summary: "Email already registered to an existing user",
                  value: {
                    valid: false,
                    code: "ALREADY_EXISTS",
                    reason: "This email address is already registered.",
                    suggestion: null,
                    exists: true,
                    isPendingInvite: false,
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Email address is missing or empty",
          content: {
            "application/json": {
              example: {
                valid: false,
                code: "EMPTY",
                reason: "Email address is required",
                suggestion: null,
              },
            },
          },
        },
        401: {
          description:
            "Missing, invalid, expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                tokenRequired: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided.",
                  },
                },
                expiredOrRevokedSession: {
                  summary: "Session expired or revoked by admin",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Access denied (non-admin user, suspended account, or banned account)",
          content: {
            "application/json": {
              examples: {
                adminOnly: {
                  summary: "User is not an administrator",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
                suspendedAccount: {
                  summary: "Account has been suspended",
                  value: {
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                bannedAccount: {
                  summary: "Account has been permanently banned",
                  value: {
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Authenticated admin user not found in database",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                valid: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users": {
    get: {
      tags: ["Admin"],
      summary: "Get paginated list of users with filters and stats",
      description:
        "Returns a paginated list of users (excluding the logged-in admin) with search, filtering, sorting, online status, active session counts, and system-wide user statistics. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "page",
          in: "query",
          required: false,
          schema: {
            type: "integer",
            default: 1,
            example: 1,
          },
          description: "Page number for pagination",
        },
        {
          name: "limit",
          in: "query",
          required: false,
          schema: {
            type: "integer",
            default: 5,
            example: 5,
          },
          description: "Number of users per page",
        },
        {
          name: "search",
          in: "query",
          required: false,
          schema: { type: "string", example: "rahul" },
          description: "Search by name, email, or phone",
        },
        {
          name: "role",
          in: "query",
          required: false,
          schema: { type: "string", enum: ["user", "admin"] },
          description: "Filter by user role",
        },
        {
          name: "status",
          in: "query",
          required: false,
          schema: { type: "string", enum: ["active", "suspended", "banned"] },
          description: "Filter by account status",
        },
        {
          name: "verification",
          in: "query",
          required: false,
          schema: {
            type: "string",
            enum: ["verified", "unverified", "pending_invite"],
          },
          description: "Filter by verification or invite status",
        },
        {
          name: "gender",
          in: "query",
          required: false,
          schema: { type: "string", enum: ["male", "female", "other"] },
          description: "Filter by gender",
        },
        {
          name: "country",
          in: "query",
          required: false,
          schema: { type: "string", example: "India" },
          description: "Filter by country",
        },
        {
          name: "timeframe",
          in: "query",
          required: false,
          schema: {
            type: "string",
            enum: [
              "today",
              "this_week",
              "this_month",
              "last_3_months",
              "this_year",
            ],
          },
          description: "Filter by registration timeframe",
        },
        {
          name: "sortBy",
          in: "query",
          required: false,
          schema: {
            type: "string",
            default: "createdAt",
            example: "createdAt",
          },
          description: "Field to sort by",
        },
        {
          name: "sortOrder",
          in: "query",
          required: false,
          schema: { type: "string", enum: ["asc", "desc"], default: "desc" },
          description: "Sort direction",
        },
      ],
      responses: {
        200: {
          description:
            "Paginated list of users and system-wide user statistics returned successfully",
          content: {
            "application/json": {
              example: {
                totalCount: 15,
                totalInList: 15,
                users: [
                  {
                    _id: "665f1b2c3d4e5f6a7b8c9d0e",
                    name: "Rahul Sharma",
                    email: "rahul@example.com",
                    role: "user",
                    status: "active",
                    isVerified: true,
                    inviteStatus: "accepted",
                    accountSource: "self_registered",
                    phone: "9876543210",
                    country: "India",
                    state: "Gujarat",
                    city: "Ahmedabad",
                    gender: "male",
                    dob: "1998-05-15T00:00:00.000Z",
                    profilephoto: "photo-1716543210.jpg",
                    createdAt: "2026-03-20T10:15:30.000Z",
                    lastLogin: "2026-03-24T08:30:00.000Z",
                    isOnline: true,
                    activeSessionCount: 2,
                  },
                ],
                currentPage: 1,
                totalPages: 3,
                totalUsers: 19,
                systemTotalUsers: 19,
                currentUserId: "665f1a001122334455667788",
                stats: {
                  totalUsers: 19,
                  verifiedUsersCount: 14,
                  adminUsersCount: 2,
                  todayUsersCount: 1,
                  maleUsersCount: 10,
                  femaleUsersCount: 8,
                  activeUsersCount: 14,
                  unverifiedUsersCount: 1,
                  securityVerifiedCount: 15,
                  suspendedUsersCount: 3,
                  bannedUsersCount: 2,
                  pendingInvitesCount: 4,
                  otherUsersCount: 1,
                },
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                noToken: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided",
                  },
                },
                invalidFormat: {
                  summary: "Invalid Bearer token format",
                  value: {
                    message: "Access Denied: Invalid token format.",
                  },
                },
                sessionExpired: {
                  summary: "Session expired or revoked",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              examples: {
                usersuspended: {
                  summary: "Account is suspended",
                  value: {
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                userbanned: {
                  summary: "Account is permanently banned",
                  value: {
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
                adminOnly: {
                  summary: "Caller does not have admin privileges",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Admin user record not found in database",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error while fetching users",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
    post: {
      tags: ["Admin"],
      summary: "Invite and create a new user account",
      description:
        "Creates a new user account with `inviteStatus = 'pending'` and `accountSource = 'admin_invited'`, uploads an optional profile photo (`multipart/form-data`), validates email deliverability, and sends a 7-day invitation email link so the user can set their own password. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: ["name", "email", "dob", "gender"],
              properties: {
                name: {
                  type: "string",
                  minLength: 3,
                  maxLength: 50,
                  example: "Rahul Sharma",
                  description:
                    "Full name of the invited user (3–50 characters)",
                },
                email: {
                  type: "string",
                  format: "email",
                  example: "rahul@example.com",
                  description: "Email address to send the invitation to",
                },
                dob: {
                  type: "string",
                  format: "date",
                  example: "1998-05-15",
                  description: "Date of birth (YYYY-MM-DD)",
                },
                gender: {
                  type: "string",
                  enum: ["male", "female", "other"],
                  example: "male",
                  description: "User gender",
                },
                profilephoto: {
                  type: "string",
                  format: "binary",
                  description:
                    "Optional profile image (JPG, JPEG, PNG, WEBP, max 5MB)",
                },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: "User invited and created successfully",
          content: {
            "application/json": {
              examples: {
                inviteSent: {
                  summary: "User created and invitation email sent",
                  value: {
                    success: true,
                    message:
                      "Invitation sent successfully to rahul@example.com! The user has 7 days to accept and set their password.",
                    deliveryStatus: "sent",
                    inviteStatus: "pending",
                    expiresAt: "2026-11-30T10:00:00.000Z",
                    suggestion: null,
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      name: "Rahul Sharma",
                      email: "rahul@example.com",
                      role: "user",
                      status: "active",
                      isVerified: false,
                      inviteStatus: "pending",
                      inviteDeliveryStatus: "sent",
                      inviteTokenExpire: "2026-11-30T10:00:00.000Z",
                      invitedAt: "2026-11-23T10:00:00.000Z",
                    },
                  },
                },
                inviteDeliveryFailed: {
                  summary: "User created but email delivery failed",
                  value: {
                    success: true,
                    message:
                      "User created, but email delivery failed (SMTP timeout). You can retry sending from the user directory.",
                    deliveryStatus: "failed",
                    inviteStatus: "pending",
                    expiresAt: "2026-11-30T10:00:00.000Z",
                    suggestion: null,
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      name: "Rahul Sharma",
                      email: "rahul@example.com",
                      role: "user",
                      status: "active",
                      isVerified: false,
                      inviteStatus: "pending",
                      inviteDeliveryStatus: "failed",
                      inviteTokenExpire: "2026-11-30T10:00:00.000Z",
                      invitedAt: "2026-11-23T10:00:00.000Z",
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description:
            "Joi validation error, email deliverability failure, or file upload error",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                validationError: {
                  summary: "Joi validation error",
                  value: {
                    field: "name",
                    message: "Full name must be at least 3 characters",
                  },
                },
                undeliverableEmail: {
                  summary: "Disposable or undeliverable email domain",
                  value: {
                    field: "email",
                    message:
                      "Temporary / disposable email addresses are not allowed. Please use a permanent email.",
                    code: "DISPOSABLE",
                    suggestion: null,
                  },
                },
                fileUploadError: {
                  summary: "File size exceeds 5MB or invalid image format",
                  value: {
                    field: "profilephoto",
                    message:
                      "File size exceeds the 5MB limit. Please upload a smaller image.",
                  },
                },
              },
            },
          },
        },
        401: {
          description:
            "Missing, invalid, expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Access denied. Admin only.",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        409: {
          description: "Email already registered or invitation already pending",
          content: {
            "application/json": {
              examples: {
                inviteAlreadyPending: {
                  summary: "Invitation already pending for this email",
                  value: {
                    field: "email",
                    isPendingInvite: true,
                    message:
                      "An invitation is already pending for rahul@example.com. You can resend the invite or cancel it from the directory.",
                  },
                },
                alreadyRegistered: {
                  summary: "Email already registered",
                  value: {
                    field: "email",
                    message: "This email address is already registered.",
                  },
                },
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/bulk-delete": {
    post: {
      tags: ["Admin"],
      summary: "Bulk delete multiple users",
      description:
        "Deletes multiple users by their IDs in a single operation, removes their uploaded profile photos, and cleans up their active sessions and notifications. Automatically excludes the currently logged-in administrator's own ID. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["userIds"],
              properties: {
                userIds: {
                  type: "array",
                  items: {
                    type: "string",
                  },
                  example: [
                    "665f1b2c3d4e5f6a7b8c9d0e",
                    "665f1b2c3d4e5f6a7b8c9d0f",
                  ],
                  description: "Array of user IDs to delete",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Selected users deleted successfully",
          content: {
            "application/json": {
              example: {
                message: "2 user(s) deleted successfully",
                deletedCount: 2,
              },
            },
          },
        },
        400: {
          description: "No user IDs provided or empty array",
          content: {
            "application/json": {
              example: {
                message: "No user IDs provided",
              },
            },
          },
        },
        401: {
          description:
            "Missing, invalid, expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Access denied. Admin only.",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}/revoke-session": {
    post: {
      tags: ["Admin"],
      summary: "Revoke all active sessions for a user",
      description:
        "Terminates all active login sessions for the specified user, clears their pending login OTP and trusted devices, creates an in-app security alert notification, and sends a security alert email to the user. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "Target user's MongoDB ObjectId",
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
        },
      ],
      responses: {
        200: {
          description: "User sessions revoked successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message:
                  "User sessions revoked (2 session(s) closed). Security alert email sent to user@example.com.",
                terminatedCount: 2,
              },
            },
          },
        },
        400: {
          description: "User invitation is still pending",
          content: {
            "application/json": {
              example: {
                message:
                  "This account has not accepted their invitation yet and has no active sessions.",
              },
            },
          },
        },
        401: {
          description:
            "Missing, invalid, expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Access denied. Admin only.",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "Target user not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}/resend-pending-email": {
    post: {
      tags: ["Admin"],
      summary: "Resend pending email change verification link",
      description:
        "Generates a fresh 72-hour verification token and resends the confirmation link to the user's `pendingEmail` address. Enforces a 60-second cooldown and `emailLimiter` (max 5 requests per hour). Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "Target user's MongoDB ObjectId",
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
        },
      ],
      responses: {
        200: {
          description: "Verification link resent to pending email address",
          content: {
            "application/json": {
              example: {
                message:
                  "A new verification link has been sent to newemail@example.com. It will expire in 72 hours.",
              },
            },
          },
        },
        400: {
          description: "No pending email change found for this user",
          content: {
            "application/json": {
              example: {
                message:
                  "No pending email change found for this user. Email is already up to date.",
              },
            },
          },
        },
        401: {
          description:
            "Missing, invalid, expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Access denied. Admin only.",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "Target user not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        429: {
          description:
            "60-second resend cooldown active or hourly emailLimiter exceeded",
          content: {
            "application/json": {
              examples: {
                cooldownActive: {
                  summary: "60-second per-user cooldown active",
                  value: {
                    message:
                      "Please wait 45s before requesting a new verification link.",
                  },
                },
                rateLimited: {
                  summary: "Hourly emailLimiter exceeded",
                  value: {
                    success: false,
                    message:
                      "Too many email requests. Please wait 1 hour before requesting another email.",
                  },
                },
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}/resend-invite": {
    post: {
      tags: ["Admin"],
      summary: "Resend invitation email to a pending user",
      description:
        "Generates a fresh 7-day invitation token and resends the setup email to a user whose `inviteStatus` is still `'pending'`. Enforces a 60-second cooldown and `emailLimiter` (max 5 requests per hour). Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "Target user's MongoDB ObjectId",
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
        },
      ],
      responses: {
        200: {
          description: "Invitation email resent (or delivery status reported)",
          content: {
            "application/json": {
              examples: {
                inviteResent: {
                  summary: "Fresh invitation sent successfully",
                  value: {
                    success: true,
                    message:
                      "Fresh invitation sent to rahul@example.com! Valid for 7 days.",
                    deliveryStatus: "sent",
                    expiresAt: "2026-11-30T10:00:00.000Z",
                  },
                },
                deliveryFailed: {
                  summary: "Email delivery failed",
                  value: {
                    success: true,
                    message:
                      "Email delivery failed (SMTP error). Check that the address is correct.",
                    deliveryStatus: "failed",
                    expiresAt: "2026-11-30T10:00:00.000Z",
                  },
                },
              },
            },
          },
        },
        400: {
          description:
            "User has already accepted their invitation or was self-registered",
          content: {
            "application/json": {
              example: {
                message:
                  "This account has already accepted their invitation or was self-registered.",
              },
            },
          },
        },
        401: {
          description:
            "Missing, invalid, expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Access denied. Admin only.",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "Target user not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        429: {
          description:
            "60-second resend cooldown active or hourly emailLimiter exceeded",
          content: {
            "application/json": {
              examples: {
                cooldownActive: {
                  summary: "60-second per-user cooldown active",
                  value: {
                    message:
                      "Please wait 45s before sending another invitation.",
                  },
                },
                rateLimited: {
                  summary: "Hourly emailLimiter exceeded",
                  value: {
                    success: false,
                    message:
                      "Too many email requests. Please wait 1 hour before requesting another email.",
                  },
                },
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}": {
    get: {
      tags: ["Admin"],
      summary: "Get single user profile details by ID",
      description:
        "Fetches full profile details of a specific user by their MongoDB ObjectId (`id`) excluding `password`, `resetPasswordToken`, and `resetPasswordExpire`. Automatically resolves `lastLogin` from the user's latest session if not already stored on the user document. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Target user's MongoDB ObjectId",
        },
      ],
      responses: {
        200: {
          description: "User profile details retrieved successfully",
          content: {
            "application/json": {
              example: {
                _id: "665f1b2c3d4e5f6a7b8c9d0e",
                name: "Rahul Sharma",
                email: "rahul@example.com",
                pendingEmail: null,
                role: "user",
                status: "active",
                statusReason: "",
                isVerified: true,
                inviteStatus: "accepted",
                accountSource: "self_registered",
                phone: "9876543210",
                bio: "Full-stack developer",
                country: "India",
                state: "Gujarat",
                city: "Ahmedabad",
                gender: "male",
                dob: "1998-05-15T00:00:00.000Z",
                profilephoto: "photo-1716543210.jpg",
                createdAt: "2026-03-20T10:15:30.000Z",
                lastLogin: "2026-03-24T08:30:00.000Z",
                lastDeviceInfo: {
                  ip: "192.168.1.10",
                  browser: "Chrome 125.0",
                  os: "Windows 10",
                  deviceType: "Desktop",
                  lastLoginAt: "2026-03-24T08:30:00.000Z",
                },
                trustedDevices: [],
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                noToken: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided",
                  },
                },
                invalidFormat: {
                  summary: "Invalid Bearer token format",
                  value: {
                    message: "Access Denied: Invalid token format.",
                  },
                },
                sessionExpired: {
                  summary: "Session expired or revoked",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              examples: {
                usersuspended: {
                  summary: "Account is suspended",
                  value: {
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                userbanned: {
                  summary: "Account is permanently banned",
                  value: {
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
                adminOnly: {
                  summary: "Caller does not have admin privileges",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Target user (or admin account) not found in database",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error while fetching user details",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
    put: {
      tags: ["Admin"],
      summary: "Update user profile details by ID",
      description:
        "Updates a specific user's profile fields, role, and optional profile photo (`multipart/form-data`). Supports removing an existing photo (`removePhoto: true`). If email is changed for a pending invite user, validates email deliverability and sends a new invitation; if changed for an active user, stores `pendingEmail` and sends a verification link to the new address plus a security notice to the old email. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Target user's MongoDB ObjectId",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: ["name", "email", "dob", "gender"],
              properties: {
                name: {
                  type: "string",
                  minLength: 3,
                  maxLength: 50,
                  example: "Rahul Sharma",
                  description: "User full name (3–50 characters)",
                },
                email: {
                  type: "string",
                  format: "email",
                  example: "rahul@example.com",
                  description: "User email address",
                },
                dob: {
                  type: "string",
                  format: "date",
                  example: "1998-05-15",
                  description: "Date of birth",
                },
                gender: {
                  type: "string",
                  enum: ["male", "female", "other"],
                  example: "male",
                  description: "User gender",
                },
                phone: {
                  type: "string",
                  pattern: "^[6-9][0-9]{9}$",
                  example: "9876543210",
                  description: "Optional 10-digit Indian mobile number",
                },
                bio: {
                  type: "string",
                  maxLength: 500,
                  example: "Full-stack developer",
                  description: "Optional short biography (max 500 chars)",
                },
                country: {
                  type: "string",
                  maxLength: 100,
                  example: "India",
                },
                state: {
                  type: "string",
                  maxLength: 100,
                  example: "Gujarat",
                },
                city: {
                  type: "string",
                  maxLength: 100,
                  example: "Ahmedabad",
                },
                role: {
                  type: "string",
                  enum: ["user", "admin"],
                  example: "user",
                  description: "Optional role update ('user' or 'admin')",
                },
                profilephoto: {
                  type: "string",
                  format: "binary",
                  description: "Optional replacement profile image file",
                },
                removePhoto: {
                  type: "boolean",
                  example: false,
                  description:
                    "Set to true to delete the user's current profile photo",
                },
                profileBanner: {
                  type: "string",
                  example: "banner_5",
                  description: "Optional profile banner identifier",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "User updated successfully",
          content: {
            "application/json": {
              examples: {
                userUpdated: {
                  summary: "Profile updated without email change",
                  value: {
                    message: "User Updated Successfully",
                    isEmailChanging: false,
                    pendingEmail: null,
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      name: "Rahul Sharma",
                      email: "rahul@example.com",
                      role: "user",
                      status: "active",
                      gender: "male",
                      dob: "1998-05-15T00:00:00.000Z",
                    },
                  },
                },
                emailChangePending: {
                  summary: "Profile updated with pending email verification",
                  value: {
                    message:
                      "User details updated! A verification link has been sent to newmail@example.com. The current email (rahul@example.com) remains active until confirmed.",
                    isEmailChanging: true,
                    pendingEmail: "newmail@example.com",
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      name: "Rahul Sharma",
                      email: "rahul@example.com",
                      pendingEmail: "newmail@example.com",
                      role: "user",
                      status: "active",
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Joi validation error or undeliverable email domain",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              example: {
                field: "phone",
                message: "Please enter a valid 10-digit mobile number",
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "Target user not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        409: {
          description: "Email or phone number already belongs to another user",
          content: {
            "application/json": {
              examples: {
                duplicateEmail: {
                  summary: "Email already in use",
                  value: {
                    field: "email",
                    message:
                      "Email is already registered or pending with another account",
                  },
                },
                duplicatePhone: {
                  summary: "Phone number already exists",
                  value: {
                    field: "phone",
                    message: "Phone number already exists",
                  },
                },
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
    delete: {
      tags: ["Admin"],
      summary: "Delete a user by ID",
      description:
        "Permanently deletes a user account by their MongoDB ObjectId (`id`), removes their uploaded profile photo from disk, and cleans up all associated active sessions and notifications. Prevents an admin from deleting their own account. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Target user's MongoDB ObjectId to delete",
        },
      ],
      responses: {
        200: {
          description: "User deleted successfully",
          content: {
            "application/json": {
              example: {
                message: "user deleted successfully",
              },
            },
          },
        },
        400: {
          description: "Admin attempted to delete their own account",
          content: {
            "application/json": {
              example: {
                message:
                  "You cannot delete your own administrator account from the user directory.",
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "Target user not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/analytics/user-growth": {
    get: {
      tags: ["Admin"],
      summary: "Get user registration growth analytics and timeline data",
      description:
        "Returns user registration counts grouped by day (`7d`, `30d`, `90d`) or by month (`6m`, `1y`, `12m`), along with current period registrations, previous period registrations, percentage growth rate (`growthRate`), and total system users. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "timeframe",
          in: "query",
          required: false,
          schema: {
            type: "string",
            enum: ["7d", "30d", "90d", "6m", "1y", "12m"],
            default: "30d",
            example: "30d",
          },
          description:
            "Time range for analytics (`7d`, `30d`, `90d` grouped daily; `6m`, `1y`, `12m` grouped monthly)",
        },
      ],
      responses: {
        200: {
          description:
            "User growth analytics and timeline data retrieved successfully",
          content: {
            "application/json": {
              example: {
                timeframe: "30d",
                currentPeriodCount: 12,
                previousPeriodCount: 8,
                growthRate: 50,
                totalUsers: 45,
                previousUsersCount: 33,
                timeline: [
                  {
                    date: "2026-10-26",
                    label: "Oct 26",
                    count: 1,
                  },
                  {
                    date: "2026-10-27",
                    label: "Oct 27",
                    count: 0,
                  },
                  {
                    date: "2026-10-28",
                    label: "Oct 28",
                    count: 2,
                  },
                ],
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                noToken: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided",
                  },
                },
                invalidFormat: {
                  summary: "Invalid Bearer token format",
                  value: {
                    message: "Access Denied: Invalid token format.",
                  },
                },
                sessionExpired: {
                  summary: "Session expired or revoked",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              examples: {
                usersuspended: {
                  summary: "Account is suspended",
                  value: {
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                userbanned: {
                  summary: "Account is permanently banned",
                  value: {
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
                adminOnly: {
                  summary: "Caller does not have admin privileges",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Admin user record not found in database",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description:
            "Internal server error while computing user growth analytics",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/stats": {
    get: {
      tags: ["Admin"],
      summary: "Get system-wide user and account statistics",
      description:
        "Returns aggregate counts for all users in the system: total users, verified/unverified users, admin count, today's new registrations, gender breakdown (`maleUsersCount`, `femaleUsersCount`, `otherUsersCount`), account status counts (`activeUsersCount`, `suspendedUsersCount`, `bannedUsersCount`), security-verified users, and pending invitations. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Admin dashboard statistics retrieved successfully",
          content: {
            "application/json": {
              example: {
                totalUsers: 20,
                stats: {
                  totalUsers: 20,
                  verifiedUsersCount: 15,
                  adminUsersCount: 2,
                  todayUsersCount: 1,
                  maleUsersCount: 11,
                  femaleUsersCount: 8,
                  activeUsersCount: 15,
                  unverifiedUsersCount: 1,
                  securityVerifiedCount: 16,
                  suspendedUsersCount: 3,
                  bannedUsersCount: 2,
                  pendingInvitesCount: 4,
                  otherUsersCount: 1,
                },
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                noToken: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided",
                  },
                },
                invalidFormat: {
                  summary: "Invalid Bearer token format",
                  value: {
                    message: "Access Denied: Invalid token format.",
                  },
                },
                sessionExpired: {
                  summary: "Session expired or revoked",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              examples: {
                usersuspended: {
                  summary: "Account is suspended",
                  value: {
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                userbanned: {
                  summary: "Account is permanently banned",
                  value: {
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
                adminOnly: {
                  summary: "Caller does not have admin privileges",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Admin user record not found in database",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error while fetching admin statistics",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/admin/stats": {
    get: {
      tags: ["Admin"],
      summary: "Get system-wide user and account statistics (alias route)",
      description:
        "Alias endpoint for `GET /api/admin/stats`. Returns aggregate counts for all users in the system: total users, verified/unverified users, admin count, today's new registrations, gender breakdown, account status counts, security-verified users, and pending invitations. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Admin dashboard statistics retrieved successfully",
          content: {
            "application/json": {
              example: {
                totalUsers: 20,
                stats: {
                  totalUsers: 20,
                  verifiedUsersCount: 15,
                  adminUsersCount: 2,
                  todayUsersCount: 1,
                  maleUsersCount: 11,
                  femaleUsersCount: 8,
                  activeUsersCount: 15,
                  unverifiedUsersCount: 1,
                  securityVerifiedCount: 16,
                  suspendedUsersCount: 3,
                  bannedUsersCount: 2,
                  pendingInvitesCount: 4,
                  otherUsersCount: 1,
                },
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                noToken: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided",
                  },
                },
                invalidFormat: {
                  summary: "Invalid Bearer token format",
                  value: {
                    message: "Access Denied: Invalid token format.",
                  },
                },
                sessionExpired: {
                  summary: "Session expired or revoked",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              examples: {
                usersuspended: {
                  summary: "Account is suspended",
                  value: {
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                userbanned: {
                  summary: "Account is permanently banned",
                  value: {
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
                adminOnly: {
                  summary: "Caller does not have admin privileges",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Admin user record not found in database",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error while fetching admin statistics",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },
  "/api/admin/users/bulk-role": {
    put: {
      tags: ["Admin"],
      summary: "Bulk update user roles",
      description:
        "Updates the role ('admin' or 'user') for multiple selected users at once and notifies affected users. Automatically excludes the logged-in admin's own ID for safety. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["userIds", "role"],
              properties: {
                userIds: {
                  type: "array",
                  minItems: 1,
                  items: {
                    type: "string",
                  },
                  example: [
                    "665f1b2c3d4e5f6a7b8c9d0e",
                    "665f1b2c3d4e5f6a7b8c9d0f",
                  ],
                  description: "Array of user IDs whose role will be updated",
                },
                role: {
                  type: "string",
                  enum: ["admin", "user"],
                  example: "admin",
                  description: "New role to assign to all selected users",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Bulk role update completed successfully",
          content: {
            "application/json": {
              example: {
                message: "Role updated for 2 user(s)",
                modifiedCount: 2,
              },
            },
          },
        },
        400: {
          description: "No user IDs provided or invalid role specified",
          content: {
            "application/json": {
              examples: {
                missingUserIds: {
                  summary: "Empty or missing userIds array",
                  value: {
                    message: "No user IDs provided",
                  },
                },
                invalidRole: {
                  summary: "Invalid role value",
                  value: {
                    message: "Invalid role specified",
                  },
                },
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              examples: {
                noToken: {
                  summary: "No token provided",
                  value: {
                    message: "Access Denied: No token provided.",
                  },
                },
                invalidFormat: {
                  summary: "Invalid Bearer token format",
                  value: {
                    message: "Access Denied: Invalid token format.",
                  },
                },
                sessionExpired: {
                  summary: "Session expired or revoked",
                  value: {
                    message:
                      "Session expired or revoked by administrator. Please login again.",
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}/role": {
    put: {
      tags: ["Admin"],
      summary: "Promote a user to admin role",
      description:
        "Promotes an active, accepted user to the 'admin' role by ID and sends them a role update notification. Rejects pending invitations or users who are already admins. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Target user's MongoDB ObjectId",
        },
      ],
      responses: {
        200: {
          description: "User promoted to admin successfully",
          content: {
            "application/json": {
              example: {
                message: "User promoted to admin",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  name: "Rahul Sharma",
                  email: "rahul@example.com",
                  role: "admin",
                  status: "active",
                  isVerified: true,
                },
              },
            },
          },
        },
        400: {
          description: "User has pending invitation or is already an admin",
          content: {
            "application/json": {
              examples: {
                pendingInvite: {
                  summary: "Cannot promote pending invite user",
                  value: {
                    message:
                      "Cannot promote an invited user who has not accepted their invitation yet.",
                  },
                },
                alreadyAdmin: {
                  summary: "User is already an admin",
                  value: {
                    message: "User is already an admin",
                  },
                },
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}/pending-email": {
    delete: {
      tags: ["Admin"],
      summary: "Cancel a user's pending email change request",
      description:
        "Clears `pendingEmail`, `verificationToken`, and email-change OTP fields for a user whose email change has not yet been verified, keeping their existing verified email active. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Target user's MongoDB ObjectId",
        },
      ],
      responses: {
        200: {
          description: "Pending email change request cancelled successfully",
          content: {
            "application/json": {
              example: {
                message:
                  "Pending email change request to newmail@example.com has been cancelled.",
              },
            },
          },
        },
        400: {
          description: "No pending email change request exists for this user",
          content: {
            "application/json": {
              example: {
                message:
                  "No pending email change request found for this user.",
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/admin/users/{id}/invite": {
    delete: {
      tags: ["Admin"],
      summary: "Cancel and remove a pending user invitation",
      description:
        "Cancels a pending admin-invited user account, deletes any uploaded profile photo, and removes the unaccepted user document from the database. Rejects users who have already accepted their invitation. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Pending invited user's MongoDB ObjectId",
        },
      ],
      responses: {
        200: {
          description: "Pending invitation cancelled and user removed",
          content: {
            "application/json": {
              example: {
                success: true,
                message:
                  "Invitation for invited@example.com has been cancelled and removed.",
              },
            },
          },
        },
        400: {
          description: "User has already accepted and activated their account",
          content: {
            "application/json": {
              example: {
                message:
                  "Cannot cancel invitation: User has already accepted and activated their account.",
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Account is suspended/banned or caller is not an admin",
          content: {
            "application/json": {
              example: {
                message: "Access denied. Admin only.",
              },
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },
  
    "/api/admin/users/{id}/status": {
    patch: {
      tags: ["Admin"],
      summary: "Update a user's account status (active, suspended, or banned)",
      description:
        "Updates a user's account status to `active`, `suspended`, or `banned` along with an optional reason. When suspended or banned, revokes all active sessions for that user and creates a security alert notification. Prevents modifying own admin account, pending invites, or other admins. Requires Admin JWT token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f1b2c3d4e5f6a7b8c9d0e",
          },
          description: "Target user's MongoDB ObjectId",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["status"],
              properties: {
                status: {
                  type: "string",
                  enum: ["active", "suspended", "banned"],
                  example: "suspended",
                  description: "New account status for the user",
                },
                reason: {
                  type: "string",
                  example: "Violation of community guidelines",
                  description:
                    "Optional reason explaining the status update (defaults to empty string)",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "User account status updated successfully",
          content: {
            "application/json": {
              examples: {
                suspended: {
                  summary: "User suspended or banned",
                  value: {
                    success: true,
                    message: "User account has been suspended successfully.",
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      status: "suspended",
                      statusReason: "Violation of community guidelines",
                      statusUpdatedAt: "2026-11-24T10:45:00.000Z",
                    },
                  },
                },
                reactivated: {
                  summary: "User reactivated",
                  value: {
                    success: true,
                    message: "User account has been reactivated successfully.",
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      status: "active",
                      statusReason: "",
                      statusUpdatedAt: "2026-11-24T10:50:00.000Z",
                    },
                  },
                },
              },
            },
          },
        },
        400: {
          description:
            "Invalid status value, self-modification attempt, or pending invitation",
          content: {
            "application/json": {
              examples: {
                invalidStatus: {
                  summary: "Invalid status value",
                  value: {
                    message:
                      "Invalid status. Must be one of: active, suspended, banned",
                  },
                },
                selfAction: {
                  summary: "Admin tried to suspend or ban self",
                  value: {
                    message:
                      "Administrators cannot suspend or ban their own accounts.",
                  },
                },
                pendingInvite: {
                  summary: "User invitation is still pending",
                  value: {
                    message:
                      "Cannot change account status while invitation is pending. You can resend or cancel the invitation.",
                  },
                },
              },
            },
          },
        },
        401: {
          description:
            "Unauthorized — Missing, invalid, or expired token, revoked session, or unverified account",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description:
            "Forbidden — Cannot suspend/ban another admin, or caller is not an admin",
          content: {
            "application/json": {
              examples: {
                cannotSuspendAdmin: {
                  summary: "Target user is an administrator",
                  value: {
                    message:
                      "Cannot suspend or ban an administrator. Demote them to user first.",
                  },
                },
                adminOnly: {
                  summary: "Caller does not have admin privileges",
                  value: {
                    message: "Access denied. Admin only.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              example: {
                message: "User not found",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },
};
