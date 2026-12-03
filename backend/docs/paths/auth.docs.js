// backend/docs/paths/auth.docs.js

module.exports = {
  "/check-email": {
    post: {
      tags: ["Auth"],
      summary: "Check email availability",
      description:
        "Checks whether an email address is already registered or available for a new account during registration.",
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
                  example: "user@example.com",
                  description: "Email address to check availability for",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Email is available for registration",
          content: {
            "application/json": {
              example: {
                available: true,
                message: "Email is available",
              },
            },
          },
        },
        400: {
          description: "Email is missing or empty",
          content: {
            "application/json": {
              example: {
                field: "email",
                available: false,
                message: "Email is required",
              },
            },
          },
        },
        409: {
          description: "Email is already registered",
          content: {
            "application/json": {
              example: {
                field: "email",
                available: false,
                message:
                  "Email is already registered. Please log in or use another email.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                available: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/register": {
    post: {
      tags: ["Auth"],
      summary: "Register a new user",
      description:
        "Registers a new user account with optional profile photo upload (`multipart/form-data`), validates email deliverability, hashes password, and sends an email verification link (valid for 72 hours). Rate-limited by `registerLimiter` (max 15 accounts per hour per IP in production; 100 in development).",
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              $ref: "#/components/schemas/RegisterInput",
            },
          },
        },
      },
      responses: {
        201: {
          description:
            "Registration successful. Verification email dispatched to user inbox.",
          content: {
            "application/json": {
              example: {
                message:
                  "Registration successful. Please check your email to verify your account.",
              },
            },
          },
        },
        400: {
          description:
            "Validation error, email deliverability check failed, or file upload limit exceeded",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                validationError: {
                  summary: "Joi schema validation error",
                  value: {
                    field: "password",
                    message: "Password must be at least 8 characters",
                  },
                },
                multerError: {
                  summary: "File size exceeds 5MB or invalid type",
                  value: {
                    field: "profilephoto",
                    message:
                      "File size exceeds the 5MB limit. Please upload a smaller image.",
                  },
                },
                validateEmailDeliverability: {
                  summary: "Email deliverability check failed",
                  value: {
                    field: "email",
                    message:
                      "Email deliverability check failed. Please provide a valid email address.",
                    code: "disposable",
                    suggestion: "rahul@gmail.com",
                  },
                },
              },
            },
          },
        },
        409: {
          description: "Email already registered",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              example: {
                field: "email",
                message: "Email already exists",
              },
            },
          },
        },
        429: {
          description:
            "Too many accounts created from this IP (registerLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Too many accounts created from this network. Please try again after 1 hour.",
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

  "/login": {
    post: {
      tags: ["Auth"],
      summary: "Login with email and password",
      description:
        "Authenticates user credentials using Joi validation, checks account state (lockout, suspended, banned, pending invite, verified), and verifies password. If `deviceId` matches a trusted device, creates a session and returns a 7-day JWT token. Otherwise, generates a 6-digit OTP (valid for 5 minutes) and sends it via email. Rate-limited by `authLimiter` (max 5 failed attempts per 15 minutes per IP + email).",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/LoginInput",
            },
          },
        },
      },
      responses: {
        200: {
          description: "Login successful or OTP verification required",
          content: {
            "application/json": {
              examples: {
                trustedDeviceLogin: {
                  summary: "Trusted device (Direct JWT Login)",
                  value: {
                    message: "Login Successfully",
                    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                    role: "user",
                    user: {
                      _id: "665f1b2c3d4e5f6a7b8c9d0e",
                      name: "Rahul Sharma",
                      email: "user@example.com",
                      role: "user",
                      status: "active",
                      isVerified: true,
                    },
                  },
                },
                newDeviceOtpRequired: {
                  summary: "Unrecognized device (OTP Required)",
                  value: {
                    requireOtp: true,
                    message:
                      "Unrecognized device detected. A 6-digit OTP has been sent to your email.",
                    email: "user@example.com",
                  },
                },
                firstLoginOtpRequired: {
                  summary: "First login without trusted device (OTP Required)",
                  value: {
                    requireOtp: true,
                    message:
                      "A 6-digit verification code has been sent to your email.",
                    email: "user@example.com",
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Joi validation error, Invalid Email, or Wrong Password",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                validationError: {
                  summary: "Joi schema validation error",
                  value: {
                    field: "email",
                    message: '"email" must be a valid email',
                  },
                },
                invalidEmail: {
                  summary: "Email not registered",
                  value: {
                    field: "email",
                    message: "Invalid Email",
                  },
                },
                wrongPassword: {
                  summary: "Wrong password (attempts remaining)",
                  value: {
                    field: "password",
                    message:
                      "Invalid password. You have 4 attempt(s) left before account lockout.",
                    remainingAttempts: 4,
                  },
                },
              },
            },
          },
        },
        403: {
          description:
            "Account locked, suspended, banned, pending invite, or unverified email",
          content: {
            "application/json": {
              examples: {
                accountLockedExisting: {
                  summary: "Account temporarily locked",
                  value: {
                    field: "email",
                    message:
                      "Account is temporarily locked due to multiple failed login attempts. Please try again in 15 minute(s).",
                    isLocked: true,
                    remainingMinutes: 15,
                  },
                },
                accountLockedAfterMaxAttempts: {
                  summary: "Account locked on 5th failed password attempt",
                  value: {
                    field: "password",
                    message:
                      "Too many failed login attempts. Your account has been locked for 15 minutes for security.",
                    isLocked: true,
                    remainingMinutes: 15,
                  },
                },
                suspended: {
                  summary: "Account suspended",
                  value: {
                    field: "email",
                    isSuspended: true,
                    message:
                      "Your account has been suspended by administration. Contact support.",
                  },
                },
                banned: {
                  summary: "Account permanently banned",
                  value: {
                    field: "email",
                    isBanned: true,
                    message:
                      "Your account has been permanently banned by administration.",
                  },
                },
                pendingInvite: {
                  summary: "Account invitation pending",
                  value: {
                    field: "email",
                    isPendingInvite: true,
                    email: "user@example.com",
                    message:
                      "Your account invitation is pending. Please check your email inbox to accept the invitation and set your password.",
                  },
                },
                unverified: {
                  summary: "Email not verified",
                  value: {
                    field: "email",
                    isUnverified: true,
                    email: "user@example.com",
                    message:
                      "Please verify your email address before logging in.",
                  },
                },
              },
            },
          },
        },
        429: {
          description: "Too many failed login attempts (authLimiter)",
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

  "/verify-login-otp": {
    post: {
      tags: ["Auth"],
      summary: "Verify 6-digit login OTP and complete sign-in",
      description:
        "Verifies the 6-digit OTP sent to the user's email when signing in from an unrecognized device. On success, optionally saves `deviceId` as a trusted device, creates a session, sends welcome/security alert notification, and returns a 7-day JWT token. Rate-limited by `authLimiter`.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["email", "otp"],
              properties: {
                email: {
                  type: "string",
                  format: "email",
                  example: "user@example.com",
                },
                otp: {
                  type: "string",
                  example: "482910",
                },
                deviceId: {
                  type: "string",
                  description: "Optional device identifier to mark as trusted",
                  example: "dev_abc123",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Device verified and login successful",
          content: {
            "application/json": {
              example: {
                message: "Device verified and Login successful!",
                token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                role: "user",
                user: {
                  _id: "665f1b2c3d4e5f6a7b8c9d0e",
                  name: "Rahul Sharma",
                  email: "user@example.com",
                  role: "user",
                  status: "active",
                  isVerified: true,
                },
              },
            },
          },
        },
        400: {
          description: "Missing fields, invalid OTP, or expired OTP",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              examples: {
                missingFields: {
                  summary: "Email or OTP missing",
                  value: {
                    message: "Email and OTP are required",
                  },
                },
                invalidOtp: {
                  summary: "Wrong OTP entered",
                  value: {
                    message: "Invalid OTP. Please check and try again.",
                  },
                },
                expiredOtp: {
                  summary: "OTP expired (older than 5 minutes)",
                  value: {
                    message: "OTP has expired. Please request a new one.",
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
        429: {
          description: "Too many failed verification attempts (authLimiter)",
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

  "/resend-login-otp": {
    post: {
      tags: ["Auth"],
      summary: "Resend 6-digit login OTP email",
      description:
        "Generates and emails a fresh 6-digit login OTP (valid for 5 minutes). Enforces both a 60-second per-user resend cooldown and `emailLimiter` (max 5 requests per hour per IP + email).",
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
                  example: "user@example.com",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "New OTP sent successfully",
          content: {
            "application/json": {
              example: {
                message: "A new OTP has been sent to your email.",
              },
            },
          },
        },
        400: {
          description: "Email is missing or empty",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/ErrorResponse",
              },
              example: {
                field: "email",
                message: "Email is required",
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
          description:
            "Resend cooldown active (60s) or email rate limit reached",
          content: {
            "application/json": {
              examples: {
                cooldownActive: {
                  summary: "60-second per-user cooldown active",
                  value: {
                    message: "Please wait 45s before requesting a new OTP.",
                    remainingSeconds: 45,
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

  "/forgot-password": {
    post: {
      tags: ["Auth"],
      summary: "Send password reset link to email",
      description:
        "Sends a 15-minute password reset link to the user's email if the email is registered and verified. Rate-limited by `emailLimiter` (max 5 requests per hour per IP + email).",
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
                  example: "user@example.com",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Password reset link sent successfully",
          content: {
            "application/json": {
              example: {
                message: "Password reset link sent to your email",
              },
            },
          },
        },
        400: {
          description: "Email not found or account invite pending",
          content: {
            "application/json": {
              examples: {
                emailNotFound: {
                  summary: "Email not found",
                  value: {
                    message: "Email not found",
                  },
                },
                userInvitePending: {
                  summary: "User invite pending activation",
                  value: {
                    isPendingInvite: true,
                    message:
                      "This account was invited by an administrator and has not been activated yet. Please check your email for the invitation link, or contact your administrator to resend it.",
                  },
                },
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
          description: "Internal server error or email delivery failure",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Unable to send password reset email at this moment. Please try again later.",
              },
            },
          },
        },
      },
    },
  },

  "/verify-reset-token/{token}": {
    get: {
      tags: ["Auth"],
      summary: "Verify password reset token",
      description:
        "Verifies the validity and expiration of a password reset token. Tokens expire after 15 minutes. Returns whether the token is valid so the frontend can allow the user to proceed with password reset.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Password reset token to verify",
          schema: {
            type: "string",
            example: "abc123def456ghi789jkl012mno345pq",
          },
        },
      ],
      responses: {
        200: {
          description: "Token is valid and user can proceed to reset password",
          content: {
            "application/json": {
              example: {
                valid: true,
                message: "Token is valid",
              },
            },
          },
        },
        400: {
          description: "Invalid or expired token",
          content: {
            "application/json": {
              example: {
                valid: false,
                message: "Invalid or expired password reset link",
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

  "/reset-password/{token}": {
    post: {
      tags: ["Auth"],
      summary: "Reset password using reset token",
      description:
        "Resets the user's password using a valid reset token. Hashes new password, clears the reset token, sends an in-app security notification, and invalidates the token. Rate-limited by `authLimiter`.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Password reset token from email link",
          schema: {
            type: "string",
            example: "abc123def456ghi789jkl012mno345pq",
          },
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["password"],
              properties: {
                password: {
                  type: "string",
                  minLength: 8,
                  example: "NewSecurePassword123!",
                  description: "New password (at least 8 characters)",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Password reset successfully",
          content: {
            "application/json": {
              example: {
                message: "Password reset successfully",
              },
            },
          },
        },
        400: {
          description: "Invalid or expired reset token",
          content: {
            "application/json": {
              example: {
                message: "Invalid or expired token",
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
                field: "password",
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/resend-verification": {
    post: {
      tags: ["Auth"],
      summary: "Resend email verification link",
      description:
        "Resends a fresh 72-hour email verification link to the user's email address or pending updated email. Provide either `email` or `token` in the request body. Enforces a 60-second cooldown per user and hourly `emailLimiter` (max 5 requests per hour per IP + email).",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                email: {
                  type: "string",
                  format: "email",
                  example: "user@example.com",
                  description: "User's registered or pending email address",
                },
                token: {
                  type: "string",
                  example: "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
                  description: "Optional previous verification token",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Fresh verification link sent successfully",
          content: {
            "application/json": {
              examples: {
                registeredEmail: {
                  summary: "Fresh link sent to registered email",
                  value: {
                    success: true,
                    message:
                      "A fresh verification link has been sent to user@example.com. Please check your inbox and spam folder.",
                  },
                },
                pendingEmail: {
                  summary: "Fresh link sent to new pending email",
                  value: {
                    success: true,
                    message:
                      "A fresh verification link has been sent to your new email (newemail@example.com).",
                  },
                },
                genericNotice: {
                  summary: "User not found (generic security notice)",
                  value: {
                    success: true,
                    message:
                      "If an account exists, a fresh verification link has been sent.",
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Account is already verified",
          content: {
            "application/json": {
              example: {
                isAlreadyVerified: true,
                message:
                  "This account is already verified. You can log in directly.",
              },
            },
          },
        },
        429: {
          description:
            "Cooldown active (60s) or hourly email rate limit reached",
          content: {
            "application/json": {
              examples: {
                cooldownActive: {
                  summary: "60-second per-user cooldown active",
                  value: {
                    message:
                      "Please wait 60s before requesting another verification link.",
                    waitSeconds: 60,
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

  "/verify-email/{token}": {
    get: {
      tags: ["Auth"],
      summary: "Verify user email address or confirm email change",
      description:
        "Verifies the email verification token sent after registration or when an administrator updates the user's email address. Tokens are valid for 72 hours. For new registrations, sets `isVerified = true` and `status = 'active'`. For pending email changes, updates the primary email, invalidates all other active user sessions, and sends confirmation emails to both old and new addresses.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Email verification token received in email link",
          schema: {
            type: "string",
            example: "4a8c9b2e1f3d5a7b8c9d0e1f2a3b4c5d",
          },
        },
      ],
      responses: {
        200: {
          description: "Email verified successfully",
          content: {
            "application/json": {
              examples: {
                registrationVerification: {
                  summary: "New account email verified",
                  value: {
                    message: "Email verified successfully!",
                  },
                },
                pendingEmailUpdate: {
                  summary: "Pending email address change verified and updated",
                  value: {
                    message:
                      "Your email address has been successfully verified and updated to newemail@example.com!",
                  },
                },
              },
            },
          },
        },
        400: {
          description: "Invalid verification link",
          content: {
            "application/json": {
              example: {
                message: "Invalid verification link. Please request a new one.",
              },
            },
          },
        },
        410: {
          description: "Verification link has expired (valid for 72 hours)",
          content: {
            "application/json": {
              example: {
                message:
                  "This verification link has expired (valid for 72 hours).",
                isExpired: true,
                hasPendingEmail: false,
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

  "/invite/{token}": {
    get: {
      tags: ["Auth"],
      summary: "Get invitation details by token",
      description:
        "Validates an admin-issued invitation token and returns invited user information (name, email, inviter name, and expiration time). Invitation links are valid for 7 days.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Invitation token from email invitation link",
          schema: {
            type: "string",
            example: "inv_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
          },
        },
      ],
      responses: {
        200: {
          description: "Invitation details retrieved successfully",
          content: {
            "application/json": {
              example: {
                valid: true,
                name: "Rahul Sharma",
                email: "rahul@example.com",
                invitedByName: "Administrator",
                expiresAt: "2026-11-30T10:00:00.000Z",
              },
            },
          },
        },
        400: {
          description: "No invitation token provided",
          content: {
            "application/json": {
              example: {
                message: "No invitation token provided.",
              },
            },
          },
        },
        404: {
          description: "Invalid or already accepted invitation link",
          content: {
            "application/json": {
              example: {
                valid: false,
                message:
                  "Invalid or already used invitation link. If you already set your password, you can sign in directly.",
              },
            },
          },
        },
        410: {
          description: "Invitation link has expired (valid for 7 days)",
          content: {
            "application/json": {
              example: {
                valid: false,
                isExpired: true,
                message:
                  "This invitation link has expired (valid for 7 days). Please contact your administrator for a fresh invitation.",
                expiresAt: "2026-11-20T10:00:00.000Z",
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

  "/api/invite/{token}": {
    get: {
      tags: ["Auth"],
      summary: "Get invitation details by token (API alias)",
      description:
        "API alias of `/invite/{token}`. Validates an admin-issued invitation token and returns invited user information.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Invitation token from email invitation link",
          schema: {
            type: "string",
            example: "inv_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
          },
        },
      ],
      responses: {
        200: {
          description: "Invitation details retrieved successfully",
          content: {
            "application/json": {
              example: {
                valid: true,
                name: "Rahul Sharma",
                email: "rahul@example.com",
                invitedByName: "Administrator",
                expiresAt: "2026-11-30T10:00:00.000Z",
              },
            },
          },
        },
        400: {
          description: "No invitation token provided",
          content: {
            "application/json": {
              example: {
                message: "No invitation token provided.",
              },
            },
          },
        },
        404: {
          description: "Invalid or already accepted invitation link",
          content: {
            "application/json": {
              example: {
                valid: false,
                message:
                  "Invalid or already used invitation link. If you already set your password, you can sign in directly.",
              },
            },
          },
        },
        410: {
          description: "Invitation link has expired (valid for 7 days)",
          content: {
            "application/json": {
              example: {
                valid: false,
                isExpired: true,
                message:
                  "This invitation link has expired (valid for 7 days). Please contact your administrator for a fresh invitation.",
                expiresAt: "2026-11-20T10:00:00.000Z",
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

  "/invite/{token}/accept": {
    post: {
      tags: ["Auth"],
      summary: "Accept invitation and set account password",
      description:
        "Accepts an admin invitation by providing a password. Sets account password, marks `isVerified = true`, `inviteStatus = 'accepted'`, `status = 'active'`, sends welcome email to user, and sends notification to the inviter admin. Rate-limited by `authLimiter`.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Invitation token from email link",
          schema: {
            type: "string",
            example: "inv_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
          },
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["password"],
              properties: {
                password: {
                  type: "string",
                  minLength: 8,
                  example: "SecurePass123!",
                  description: "New account password (min 8 characters)",
                },
                confirmPassword: {
                  type: "string",
                  minLength: 8,
                  example: "SecurePass123!",
                  description: "Must match password",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Invitation accepted and account activated successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message:
                  "Your invitation has been accepted and password set! You can now sign in.",
              },
            },
          },
        },
        400: {
          description:
            "Missing token, invalid request body, or password validation failure",
          content: {
            "application/json": {
              examples: {
                validationError: {
                  summary: "Password too short or missing",
                  value: {
                    field: "password",
                    message: "Password must be at least 8 characters",
                  },
                },
                passwordMismatch: {
                  summary: "Passwords do not match",
                  value: {
                    field: "confirmPassword",
                    message: "Passwords do not match",
                  },
                },
                missingToken: {
                  summary: "No invitation token provided",
                  value: {
                    message: "No invitation token provided.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Invalid or already accepted invitation link",
          content: {
            "application/json": {
              example: {
                message:
                  "Invalid or already used invitation link. If you already activated your account, you can sign in directly.",
              },
            },
          },
        },
        410: {
          description: "Invitation link has expired (valid for 7 days)",
          content: {
            "application/json": {
              example: {
                isExpired: true,
                message:
                  "This invitation link has expired. Please contact your administrator to receive a fresh invitation.",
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

  "/api/invite/{token}/accept": {
    post: {
      tags: ["Auth"],
      summary: "Accept invitation and set account password (API alias)",
      description:
        "API alias of `/invite/{token}/accept`. Accepts an admin invitation by providing a password.",
      parameters: [
        {
          name: "token",
          in: "path",
          required: true,
          description: "Invitation token from email link",
          schema: {
            type: "string",
            example: "inv_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
          },
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["password"],
              properties: {
                password: {
                  type: "string",
                  minLength: 8,
                  example: "SecurePass123!",
                  description: "New account password (min 8 characters)",
                },
                confirmPassword: {
                  type: "string",
                  minLength: 8,
                  example: "SecurePass123!",
                  description: "Must match password",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Invitation accepted and account activated successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message:
                  "Your invitation has been accepted and password set! You can now sign in.",
              },
            },
          },
        },
        400: {
          description:
            "Missing token, invalid request body, or password validation failure",
          content: {
            "application/json": {
              examples: {
                validationError: {
                  summary: "Password too short or missing",
                  value: {
                    field: "password",
                    message: "Password must be at least 8 characters",
                  },
                },
                passwordMismatch: {
                  summary: "Passwords do not match",
                  value: {
                    field: "confirmPassword",
                    message: "Passwords do not match",
                  },
                },
                missingToken: {
                  summary: "No invitation token provided",
                  value: {
                    message: "No invitation token provided.",
                  },
                },
              },
            },
          },
        },
        404: {
          description: "Invalid or already accepted invitation link",
          content: {
            "application/json": {
              example: {
                message:
                  "Invalid or already used invitation link. If you already activated your account, you can sign in directly.",
              },
            },
          },
        },
        410: {
          description: "Invitation link has expired (valid for 7 days)",
          content: {
            "application/json": {
              example: {
                isExpired: true,
                message:
                  "This invitation link has expired. Please contact your administrator to receive a fresh invitation.",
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
};


// ab muje ye  bataao ki ksis ek api ke sabhi response likhne chahiye ya  nahi , ya fir kya kisi ek api ke ek status code ke bhi sabhi respose sabhi ilkhne chahiye , aur muje ye batao ki humne  kuch response me schema likha hai aur kuch me nai likha hai to uska kya? kya schema likhna jaruri hai response me.?