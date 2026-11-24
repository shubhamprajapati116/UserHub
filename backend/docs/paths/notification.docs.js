// backend/docs/paths/notification.docs.js

module.exports = {
  "/api/notifications": {
    get: {
      tags: ["Notifications"],
      summary: "Get latest notifications and unread count",
      description:
        "Fetches up to 30 recent notifications for the logged-in user along with the unread notification count. Excludes `security_login` notifications triggered by the caller's own current session or `x-device-id`. Requires JWT Bearer token. Rate-limited by `notificationLimiter`.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "x-device-id",
          in: "header",
          required: false,
          schema: {
            type: "string",
            example: "dev_abc123",
          },
          description:
            "Optional device identifier used to exclude login alerts originating from the current device",
        },
      ],
      responses: {
        200: {
          description: "Notifications fetched successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                notifications: [
                  {
                    _id: "665f2a1b3c4d5e6f7a8b9c01",
                    userId: "665f1b2c3d4e5f6a7b8c9d0e",
                    type: "welcome",
                    title: "Welcome to UserHub!",
                    message:
                      "Your account is successfully set up. Explore your dashboard and complete your profile.",
                    isRead: false,
                    createdAt: "2026-11-24T09:00:00.000Z",
                  },
                ],
                unreadCount: 1,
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
        429: {
          description:
            "Notification sync rate limit reached (notificationLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Notification sync rate limit reached. Please slow down.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/notifications/{id}/read": {
    patch: {
      tags: ["Notifications"],
      summary: "Mark a single notification as read",
      description:
        "Marks a specific notification belonging to the logged-in user as read (`isRead: true`) and returns the updated notification and remaining unread count. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f2a1b3c4d5e6f7a8b9c01",
          },
          description: "Notification MongoDB ObjectId",
        },
      ],
      responses: {
        200: {
          description: "Notification marked as read",
          content: {
            "application/json": {
              example: {
                success: true,
                notification: {
                  _id: "665f2a1b3c4d5e6f7a8b9c01",
                  userId: "665f1b2c3d4e5f6a7b8c9d0e",
                  type: "welcome",
                  title: "Welcome to UserHub!",
                  message:
                    "Your account is successfully set up. Explore your dashboard and complete your profile.",
                  isRead: true,
                  createdAt: "2026-11-24T09:00:00.000Z",
                },
                unreadCount: 0,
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
          description: "Notification not found",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Notification not found",
              },
            },
          },
        },
        429: {
          description:
            "Notification sync rate limit reached (notificationLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Notification sync rate limit reached. Please slow down.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/notifications/read-all": {
    patch: {
      tags: ["Notifications"],
      summary: "Mark all visible notifications as read",
      description:
        "Marks all unread visible notifications for the logged-in user as read (`isRead: true`) and returns `unreadCount: 0`. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "x-device-id",
          in: "header",
          required: false,
          schema: {
            type: "string",
            example: "dev_abc123",
          },
          description: "Optional current device identifier",
        },
      ],
      responses: {
        200: {
          description: "All notifications marked as read",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "All notifications marked as read",
                unreadCount: 0,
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
        429: {
          description:
            "Notification sync rate limit reached (notificationLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Notification sync rate limit reached. Please slow down.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/notifications/clear-all": {
    delete: {
      tags: ["Notifications"],
      summary: "Delete all visible notifications",
      description:
        "Permanently deletes all visible notifications for the logged-in user and resets `unreadCount` to `0`. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "x-device-id",
          in: "header",
          required: false,
          schema: {
            type: "string",
            example: "dev_abc123",
          },
          description: "Optional current device identifier",
        },
      ],
      responses: {
        200: {
          description: "All notifications cleared successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "All notifications cleared",
                unreadCount: 0,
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
        429: {
          description:
            "Notification sync rate limit reached (notificationLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Notification sync rate limit reached. Please slow down.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },

  "/api/notifications/{id}": {
    delete: {
      tags: ["Notifications"],
      summary: "Delete a single notification by ID",
      description:
        "Deletes a specific notification belonging to the logged-in user by ID and returns the updated unread count. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "665f2a1b3c4d5e6f7a8b9c01",
          },
          description: "Notification MongoDB ObjectId",
        },
        {
          name: "x-device-id",
          in: "header",
          required: false,
          schema: {
            type: "string",
            example: "dev_abc123",
          },
          description: "Optional current device identifier",
        },
      ],
      responses: {
        200: {
          description: "Notification deleted successfully",
          content: {
            "application/json": {
              example: {
                success: true,
                message: "Notification deleted",
                unreadCount: 0,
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
          description: "Notification not found",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Notification not found",
              },
            },
          },
        },
        429: {
          description:
            "Notification sync rate limit reached (notificationLimiter)",
          content: {
            "application/json": {
              example: {
                success: false,
                message:
                  "Notification sync rate limit reached. Please slow down.",
              },
            },
          },
        },
        500: {
          description: "Internal server error",
          content: {
            "application/json": {
              example: {
                success: false,
                message: "Internal server error",
              },
            },
          },
        },
      },
    },
  },
};
