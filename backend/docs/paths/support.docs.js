// backend/docs/paths/support.docs.js

module.exports = {
  "/support/status": {
    get: {
      tags: ["Support"],
      summary: "Check system & database health status",
      description:
        "Public endpoint to check operational status of the API server, MongoDB database, Auth 2FA engine, and Email service.",
      responses: {
        200: {
          description: "System health status retrieved successfully",
          content: {
            "application/json": {
              example: {
                status: "operational",
                systems: {
                  api: { status: "operational", latency: "14ms" },
                  database: {
                    status: "operational",
                    uptime: "99.98%",
                    connectionState: "connected",
                  },
                  auth2FA: {
                    status: "operational",
                    provider: "UserHub Identity Engine",
                  },
                  emailService: {
                    status: "operational",
                    protocol: "SMTP / TLS",
                  },
                },
                lastIncident: "None in the last 90 days",
                serverTime: "2026-11-16T11:30:00.000Z",
                updatedAt: "2026-11-16T11:30:00.000Z",
              },
            },
          },
        },
      },
    },
  },

  "/support/ticket": {
    post: {
      tags: ["Support"],
      summary: "Submit a new support ticket",
      description:
        "Creates a new support ticket for the authenticated user, generates a `TICK-XXXXXX` ticket ID, calculates `estimatedResponseTime` from priority, and creates an in-app confirmation notification. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["subject", "message"],
              properties: {
                category: {
                  type: "string",
                  enum: [
                    "Account & Security",
                    "Profile & Customization",
                    "Active Sessions & Devices",
                    "Bug Report",
                    "Feature Request",
                    "Other Inquiry",
                  ],
                  example: "Account & Security",
                  description:
                    "Optional ticket category (falls back to 'General Inquiry' if omitted or unrecognized)",
                },
                priority: {
                  type: "string",
                  enum: ["low", "normal", "high", "urgent"],
                  default: "normal",
                  example: "high",
                  description:
                    "Optional ticket priority (defaults to 'normal')",
                },
                subject: {
                  type: "string",
                  minLength: 3,
                  example: "Unable to receive login OTP email",
                  description: "Short ticket summary (minimum 3 characters)",
                },
                message: {
                  type: "string",
                  minLength: 10,
                  example:
                    "I tried signing in from Chrome on Windows 11, but did not receive the 6-digit OTP email.",
                  description:
                    "Detailed issue description (minimum 10 characters)",
                },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: "Support ticket created successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Support ticket #TICK-482910 created successfully.",
                ticket: {
                  _id: "665f3c2d4e5f6a7b8c9d0e11",
                  userId: "665f1b2c3d4e5f6a7b8c9d0e",
                  ticketId: "TICK-482910",
                  category: "Account & Security",
                  priority: "high",
                  subject: "Unable to receive login OTP email",
                  message:
                    "I tried signing in from Chrome on Windows 11, but did not receive the 6-digit OTP email.",
                  status: "open",
                  estimatedResponseTime: "Under 1 hour",
                  createdAt: "2026-11-24T10:30:00.000Z",
                },
              },
            },
          },
        },
        400: {
          description: "Subject or message validation failed",
          content: {
            "application/json": {
              examples: {
                shortSubject: {
                  summary: "Subject shorter than 3 characters",
                  value: {
                    message: "Subject must be at least 3 characters long.",
                  },
                },
                shortMessage: {
                  summary: "Message shorter than 10 characters",
                  value: {
                    message: "Message must be at least 10 characters long.",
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
          description: "User account not found",
          content: {
            "application/json": {
              example: {
                message: "User account not found.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                message:
                  "Failed to submit support ticket. Please try again later.",
              },
            },
          },
        },
      },
    },
  },

  "/support/my-tickets": {
    get: {
      tags: ["Support"],
      summary: "Get logged-in user's submitted support tickets",
      description:
        "Returns all support tickets submitted by the authenticated user sorted by newest first. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "User support tickets retrieved successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                count: 1,
                tickets: [
                  {
                    _id: "665f3c2d4e5f6a7b8c9d0e11",
                    userId: "665f1b2c3d4e5f6a7b8c9d0e",
                    ticketId: "TICK-482910",
                    category: "Account & Security",
                    priority: "high",
                    subject: "Unable to receive login OTP email",
                    message:
                      "I tried signing in from Chrome on Windows 11, but did not receive the 6-digit OTP email.",
                    status: "open",
                    estimatedResponseTime: "Under 1 hour",
                    createdAt: "2026-11-24T10:30:00.000Z",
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
          description: "User account not found",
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
                message: "Failed to fetch your support tickets.",
              },
            },
          },
        },
      },
    },
  },
};
