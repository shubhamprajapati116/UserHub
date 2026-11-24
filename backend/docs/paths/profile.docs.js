// backend/docs/paths/profile.docs.js

module.exports = {
  "/profile": {
    get: {
      tags: ["Profile"],
      summary: "Get logged-in user profile",
      description:
        "Returns the authenticated user's full profile details (excluding password and reset tokens). Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "User profile retrieved successfully",
          content: {
            "application/json": {
              example: {
                _id: "665f1b2c3d4e5f6a7b8c9d0e",
                name: "Rahul Sharma",
                email: "user@example.com",
                dob: "1998-05-15T00:00:00.000Z",
                gender: "male",
                role: "user",
                status: "active",
                isVerified: true,
                phone: "9876543210",
                bio: "Full-stack developer",
                country: "India",
                state: "Gujarat",
                city: "Ahmedabad",
                profilephoto: "avatar-123456.jpg",
                profileBanner: "banner_5",
                experience: [],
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
          description: "Forbidden — Account is suspended or banned",
          content: {
            "application/json": {
              example: {
                message:
                  "Your account has been suspended by administration. Contact support.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

    put: {
      tags: ["Profile"],
      summary: "Update logged-in user's profile",
      description:
        "Updates the authenticated user's profile fields and optional profile photo (`multipart/form-data`). Supports removing photo (`removePhoto: true`). If only `profilephoto` is uploaded without `name` or `email`, delegates to photo-only update. Email changes cannot be performed directly here (use `/profile/request-email-change`). Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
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
                  description: "Full name (3–50 characters)",
                },
                email: {
                  type: "string",
                  format: "email",
                  example: "user@example.com",
                  description:
                    "Must match user's current email (email updates require Security Settings OTP flow)",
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
                  example: "Full-stack developer building MERN apps",
                },
                country: { type: "string", maxLength: 100, example: "India" },
                state: { type: "string", maxLength: 100, example: "Gujarat" },
                city: { type: "string", maxLength: 100, example: "Ahmedabad" },
                profileBanner: {
                  type: "string",
                  example: "banner_5",
                },
                profilephoto: {
                  type: "string",
                  format: "binary",
                  description: "Optional replacement profile image file",
                },
                removePhoto: {
                  type: "boolean",
                  example: false,
                  description: "Set true to delete current profile photo",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Profile updated successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                requireEmailOtp: false,
                message: "Profile Updated Successfully",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  name: "Rahul Sharma",
                  email: "user@example.com",
                  gender: "male",
                  dob: "1998-05-15T00:00:00.000Z",
                  phone: "9876543210",
                  bio: "Full-stack developer building MERN apps",
                  country: "India",
                  state: "Gujarat",
                  city: "Ahmedabad",
                },
              },
            },
          },
        },
        400: {
          description:
            "Joi validation error or direct email change rejected",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                validationError: {
                  summary: "Validation error",
                  value: {
                    field: "phone",
                    message: "Please enter a valid 10-digit mobile number",
                  },
                },
                emailChangeBlocked: {
                  summary: "Email changed without Security OTP flow",
                  value: {
                    field: "email",
                    message:
                      "Email address changes must be performed through Security Settings with password re-authentication.",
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
          description: "Forbidden — Account is suspended or banned",
          content: {
            "application/json": {
              example: {
                message:
                  "Your account has been suspended by administration. Contact support.",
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
        409: {
          description: "Phone number already belongs to another user",
          content: {
            "application/json": {
              example: {
                field: "phone",
                message: "Phone number already exists",
              },
            },
          },
        },
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/profile/photo": {
    put: {
      tags: ["Profile"],
      summary: "Update profile photo",
      description:
        "Uploads and replaces the authenticated user's profile image (`multipart/form-data`) and deletes the previous photo file from disk. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: ["profilephoto"],
              properties: {
                profilephoto: {
                  type: "string",
                  format: "binary",
                  description: "Image file (PNG, JPG, JPEG, WEBP — max 5MB)",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Profile photo updated successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Profile photo updated successfully",
                profilephoto: "avatar-1732445566.jpg",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  name: "Rahul Sharma",
                  email: "user@example.com",
                  profilephoto: "avatar-1732445566.jpg",
                },
              },
            },
          },
        },
        400: {
          description: "No image file provided or upload validation failed",
          content: {
            "application/json": {
              example: {
                field: "profilephoto",
                message: "Please select an image file to upload",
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
          description: "Forbidden — Account is suspended or banned",
          content: {
            "application/json": {
              example: {
                message:
                  "Your account has been suspended by administration. Contact support.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

    post: {
      tags: ["Profile"],
      summary: "Update profile photo (POST alias)",
      description:
        "POST alias of `PUT /profile/photo`. Uploads and replaces the authenticated user's profile image (`multipart/form-data`). Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: ["profilephoto"],
              properties: {
                profilephoto: {
                  type: "string",
                  format: "binary",
                  description: "Image file (PNG, JPG, JPEG, WEBP — max 5MB)",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Profile photo updated successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Profile photo updated successfully",
                profilephoto: "avatar-1732445566.jpg",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  name: "Rahul Sharma",
                  email: "user@example.com",
                  profilephoto: "avatar-1732445566.jpg",
                },
              },
            },
          },
        },
        400: {
          description: "No image file provided",
          content: {
            "application/json": {
              example: {
                field: "profilephoto",
                message: "Please select an image file to upload",
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/profile/banner": {
    put: {
      tags: ["Profile"],
      summary: "Update profile cover banner",
      description:
        "Updates the selected `profileBanner` preset identifier for the logged-in user. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["profileBanner"],
              properties: {
                profileBanner: {
                  type: "string",
                  example: "banner_5",
                  description: "Banner preset identifier",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Banner updated successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Banner updated successfully",
                profileBanner: "banner_5",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  profileBanner: "banner_5",
                },
              },
            },
          },
        },
        400: {
          description: "Banner identifier is required",
          content: {
            "application/json": {
              example: {
                message: "Banner identifier is required",
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/notification-preferences": {
    put: {
      tags: ["Profile"],
      summary: "Update notification preferences",
      description:
        "Updates user notification settings such as `securityLoginAlerts`. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                securityLoginAlerts: {
                  type: "boolean",
                  example: true,
                  description:
                    "Whether to receive email/in-app alerts for logins from new devices",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Notification preferences updated successfully",
          content: {
            "application/json": {
              example: {
                message: "Notification preferences updated successfully",
                notificationPreferences: {
                  securityLoginAlerts: true,
                },
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  notificationPreferences: {
                    securityLoginAlerts: true,
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Forbidden — Account is suspended or banned",
          content: {
            "application/json": {
              example: {
                message:
                  "Your account has been suspended by administration. Contact support.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/profile/experience": {
    post: {
      tags: ["Profile"],
      summary: "Add a work experience entry to profile",
      description:
        "Prepends a new work experience item to the logged-in user's `experience` array. Requires `title`, `company`, and `startDate`. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["title", "company", "startDate"],
              properties: {
                title: {
                  type: "string",
                  example: "Full Stack Developer",
                },
                company: {
                  type: "string",
                  example: "Acme Tech",
                },
                employmentType: {
                  type: "string",
                  default: "Full-time",
                  example: "Full-time",
                },
                location: {
                  type: "string",
                  example: "Ahmedabad, India",
                },
                startDate: {
                  type: "string",
                  format: "date",
                  example: "2024-01-15",
                },
                endDate: {
                  type: "string",
                  format: "date",
                  nullable: true,
                  example: "2026-03-01",
                  description: "Ignored / set to null when `isCurrent` is true",
                },
                isCurrent: {
                  type: "boolean",
                  example: false,
                },
                description: {
                  type: "string",
                  example: "Built REST APIs with Node.js and Express.",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Experience added successfully",
          content: {
            "application/json": {
              example: {
                message: "Experience added successfully",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  experience: [
                    {
                      _id: "665f2e1d3c4b5a6f7e8d9c01",
                      title: "Full Stack Developer",
                      company: "Acme Tech",
                      employmentType: "Full-time",
                      location: "Ahmedabad, India",
                      startDate: "2024-01-15T00:00:00.000Z",
                      isCurrent: false,
                    },
                  ],
                },
              },
            },
          },
        },
        400: {
          description: "Title, Company, or Start Date missing",
          content: {
            "application/json": {
              example: {
                message: "Title, Company, and Start Date are required",
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/profile/experience/{expId}": {
    put: {
      tags: ["Profile"],
      summary: "Update an existing experience entry",
      description:
        "Updates a specific experience subdocument (`expId`) belonging to the logged-in user. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "expId",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f2e1d3c4b5a6f7e8d9c01",
          },
          description: "Experience entry MongoDB ObjectId",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                title: { type: "string", example: "Senior Developer" },
                company: { type: "string", example: "Acme Tech" },
                employmentType: { type: "string", example: "Full-time" },
                location: { type: "string", example: "Remote" },
                startDate: {
                  type: "string",
                  format: "date",
                  example: "2024-01-15",
                },
                endDate: {
                  type: "string",
                  format: "date",
                  nullable: true,
                  example: null,
                },
                isCurrent: { type: "boolean", example: true },
                description: {
                  type: "string",
                  example: "Leading backend architecture.",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Experience updated successfully",
          content: {
            "application/json": {
              example: {
                message: "Experience updated successfully",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  experience: [],
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        404: {
          description: "User or experience entry not found",
          content: {
            "application/json": {
              examples: {
                userNotFound: {
                  summary: "User not found",
                  value: { message: "User not found" },
                },
                expNotFound: {
                  summary: "Experience entry not found",
                  value: { message: "Experience entry not found" },
                },
              },
            },
          },
        },
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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
      tags: ["Profile"],
      summary: "Delete an experience entry",
      description:
        "Removes a specific experience entry (`expId`) from the logged-in user's `experience` array. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "expId",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f2e1d3c4b5a6f7e8d9c01",
          },
          description: "Experience entry MongoDB ObjectId",
        },
      ],
      responses: {
        200: {
          description: "Experience deleted successfully",
          content: {
            "application/json": {
              example: {
                message: "Experience deleted successfully",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  experience: [],
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/profile/request-email-change": {
    post: {
      tags: ["Profile"],
      summary: "Request email address change (sends 6-digit OTP)",
      description:
        "Verifies the user's current password and ensures `newEmail` is unused, then sets `pendingEmail`, emails a 6-digit OTP (valid 10 minutes) to `newEmail`, generates a 24-hour emergency lock token, and sends a security notice to the old email. Requires JWT Bearer token. Rate-limited by `authLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["newEmail", "password"],
              properties: {
                newEmail: {
                  type: "string",
                  format: "email",
                  example: "newemail@example.com",
                  description: "New email address to switch to",
                },
                password: {
                  type: "string",
                  example: "Password123!",
                  description: "Current password for re-authentication",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Verification OTP sent to new email address",
          content: {
            "application/json": {
              example: {
                success: true,
                pendingEmail: "newemail@example.com",
                currentEmail: "user@example.com",
                message:
                  "A 6-digit verification code has been sent to your new email (newemail@example.com).",
              },
            },
          },
        },
        400: {
          description:
            "Invalid email, same as current email, missing password, or incorrect password",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                wrongPassword: {
                  summary: "Incorrect current password",
                  value: {
                    field: "password",
                    message: "Incorrect current password. Please try again.",
                  },
                },
                sameEmail: {
                  summary: "New email matches current email",
                  value: {
                    field: "newEmail",
                    message:
                      "New email address must be different from your current email.",
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        409: {
          description: "Email already in use by another account",
          content: {
            "application/json": {
              example: {
                field: "newEmail",
                message:
                  "This email address is already in use by another account.",
              },
            },
          },
        },
        429: {
          description: "Too many failed attempts (authLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many failed attempts for this account from your network. Please try again after 15 minutes.",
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

  "/profile/verify-email-otp": {
    post: {
      tags: ["Profile"],
      summary: "Verify 6-digit OTP to confirm email change",
      description:
        "Validates the 6-digit OTP sent to `pendingEmail`, promotes `pendingEmail` to primary `email`, clears OTP/lock fields, issues a fresh 7-day JWT token reflecting the new email, and sends confirmation emails to both addresses. Requires JWT Bearer token. Rate-limited by `authLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["otp"],
              properties: {
                otp: {
                  type: "string",
                  minLength: 6,
                  maxLength: 6,
                  example: "482910",
                  description: "6-digit OTP sent to new pending email",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Email updated and verified successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Email updated and verified successfully!",
                token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  name: "Rahul Sharma",
                  email: "newemail@example.com",
                  pendingEmail: null,
                  isVerified: true,
                },
              },
            },
          },
        },
        400: {
          description:
            "Invalid OTP, expired OTP, or no pending email change request",
          content: {
            "application/json": {
              examples: {
                invalidOtp: {
                  summary: "Wrong OTP entered",
                  value: {
                    field: "otp",
                    message:
                      "Invalid verification code. Please check and try again.",
                  },
                },
                expiredOtp: {
                  summary: "OTP expired",
                  value: {
                    field: "otp",
                    message:
                      "Verification code has expired. Please request a new code.",
                    isExpired: true,
                  },
                },
                noPendingRequest: {
                  summary: "No pending email change request",
                  value: {
                    message:
                      "No pending email change request found. Please submit the form again.",
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        409: {
          description: "Pending email was claimed by another account",
          content: {
            "application/json": {
              example: {
                message:
                  "This email address is already registered to another account.",
              },
            },
          },
        },
        429: {
          description: "Too many failed attempts (authLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many failed attempts for this account from your network. Please try again after 15 minutes.",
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

  "/profile/resend-email-otp": {
    post: {
      tags: ["Profile"],
      summary: "Resend OTP for pending self-initiated email change",
      description:
        "Generates and emails a fresh 6-digit verification code (valid 10 minutes) to the user's `pendingEmail`. Requires JWT Bearer token. Rate-limited by `emailLimiter`.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "New OTP sent to pending email",
          content: {
            "application/json": {
              example: {
                success: true,
                pendingEmail: "newemail@example.com",
                message:
                  "A new verification code has been sent to your new email (newemail@example.com).",
              },
            },
          },
        },
        400: {
          description: "No pending email change request found",
          content: {
            "application/json": {
              example: {
                message: "No pending email change request found.",
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        429: {
          description: "Too many email requests (emailLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many email requests. Please wait 1 hour before requesting another email.",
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

  "/profile/cancel-email-change": {
    delete: {
      tags: ["Profile"],
      summary: "Cancel pending email change request",
      description:
        "Clears `pendingEmail`, OTP, verification token, and emergency lock token for the logged-in user, keeping their current email unchanged. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Email change request cancelled successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Email change request cancelled successfully.",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  email: "user@example.com",
                  pendingEmail: null,
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/profile/resend-pending-verification": {
    post: {
      tags: ["Profile"],
      summary: "Resend verification link for pending email change",
      description:
        "Generates and sends a fresh 72-hour verification link to the logged-in user's `pendingEmail`. Enforces a 60-second resend cooldown and hourly `emailLimiter`. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Verification link sent to pending email",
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
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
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
        429: {
          description: "60-second cooldown active or hourly emailLimiter reached",
          content: {
            "application/json": {
              examples: {
                cooldownActive: {
                  summary: "60-second resend cooldown",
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

  "/change-password": {
    put: {
      tags: ["Profile"],
      summary: "Change password for logged-in user",
      description:
        "Validates `currentPassword` and `newPassword` (min 8 chars, must differ from current password), hashes the new password, invalidates all other device sessions (keeping the current session active), and creates a security update notification. Requires JWT Bearer token. Rate-limited by `authLimiter`.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["currentPassword", "newPassword"],
              properties: {
                currentPassword: {
                  type: "string",
                  example: "OldPassword123!",
                },
                newPassword: {
                  type: "string",
                  minLength: 8,
                  example: "NewSecurePass123!",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Password changed successfully",
          content: {
            "application/json": {
              example: {
                message: "Password changed successfully",
              },
            },
          },
        },
        400: {
          description:
            "Validation error, incorrect current password, or new password matches current password",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                incorrectCurrent: {
                  summary: "Current password is wrong",
                  value: {
                    field: "currentPassword",
                    message: "Current password is incorrect",
                  },
                },
                samePassword: {
                  summary: "New password same as current",
                  value: {
                    field: "newPassword",
                    message:
                      "New password must be different from current password",
                  },
                },
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        404: {
          description: "User not found",
          content: {
            "application/json": {
              example: {
                message: "user not found",
              },
            },
          },
        },
        429: {
          description: "Too many failed attempts (authLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many failed attempts for this account from your network. Please try again after 15 minutes.",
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

  "/account-delete": {
    delete: {
      tags: ["Profile"],
      summary: "Permanently delete logged-in user's account",
      description:
        "Deletes the logged-in user's account, profile photo from disk, active sessions, and notifications. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Account deleted successfully",
          content: {
            "application/json": {
              example: {
                message: "Account Deleted",
              },
            },
          },
        },
        401: {
          description: "Unauthorized",
          content: {
            "application/json": {
              example: {
                message: "Access Denied: No token provided.",
              },
            },
          },
        },
        403: {
          description: "Forbidden — Account is suspended or banned",
          content: {
            "application/json": {
              example: {
                message:
                  "Your account has been suspended by administration. Contact support.",
              },
            },
          },
        },
        429: {
          description: "Too many API requests (userApiLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many requests from your account. Please slow down.",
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

  "/api/security/emergency-lock/{token}": {
    get: {
      tags: ["Profile"],
      summary: "Emergency account lockdown via security link",
      description:
        "Public link from the old-email security notice. Verifies the 24-hour emergency lock token, revokes all active sessions, cancels pending email changes, scrambles the password, generates a 30-minute password reset token, emails a lockdown alert, and redirects (`302`) to the frontend password reset page (or `/login?emergencyError=expired` if invalid/expired). Rate-limited by `authLimiter`.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
          },
          description: "Raw 24-hour emergency lock token from email link",
        },
      ],
      responses: {
        302: {
          description:
            "Redirects to frontend reset-password page (`?emergency=true`) or login error page (`?emergencyError=expired`)",
        },
        400: {
          description: "Invalid emergency lock request",
        },
        429: {
          description: "Too many requests (authLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many failed attempts for this account from your network. Please try again after 15 minutes.",
              },
            },
          },
        },
        500: {
          description: "Internal server error during account lockdown",
        },
      },
    },
  },

  "/security/emergency-lock/{token}": {
    get: {
      tags: ["Profile"],
      summary: "Emergency account lockdown via security link (alias)",
      description:
        "Alias of `GET /api/security/emergency-lock/{token}`. Validates the emergency lock token, locks the account, revokes sessions, and redirects to password reset.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
          },
          description: "Raw 24-hour emergency lock token from email link",
        },
      ],
      responses: {
        302: {
          description:
            "Redirects to frontend reset-password page (`?emergency=true`) or login error page (`?emergencyError=expired`)",
        },
        400: {
          description: "Invalid emergency lock request",
        },
        429: {
          description: "Too many requests (authLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many failed attempts for this account from your network. Please try again after 15 minutes.",
              },
            },
          },
        },
        500: {
          description: "Internal server error during account lockdown",
        },
      },
    },
  },
};
