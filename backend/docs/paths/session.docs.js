// backend/docs/paths/session.docs.js

module.exports = {
  "/logout": {
    delete: {
      tags: ["Sessions"],
      summary: "Logout current active device session",
      description:
        "Deletes the current session identified by `sessionId` from the authenticated user's JWT token. Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Logged out successfully",
          content: {
            "application/json": {
              example: {
                message: "Logged out successfully",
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
                message: "Something went wrong",
              },
            },
          },
        },
      },
    },
  },

  "/sessions/logout-others": {
    delete: {
      tags: ["Sessions"],
      summary: "Logout and untrust all other active sessions",
      description:
        "Removes all active sessions for the logged-in user except the current session, and removes those device IDs from `trustedDevices`. Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "All other device sessions revoked successfully",
          content: {
            "application/json": {
              example: {
                message: "Other devices logged out and untrusted successfully",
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
                message: "Something went wrong",
              },
            },
          },
        },
      },
    },
  },

  "/sessions": {
    get: {
      tags: ["Sessions"],
      summary: "Get all active login sessions",
      description:
        "Returns a list of all active sessions for the authenticated user sorted by newest first, indicating which session is the current active device (`isCurrent`). Requires JWT Bearer token. Rate-limited by `userApiLimiter`.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Active sessions retrieved successfully",
          content: {
            "application/json": {
              example: [
                {
                  sessionId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
                  browser: "Chrome 125.0",
                  os: "Windows 11",
                  device: "Desktop",
                  ipAddress: "192.168.1.10",
                  createdAt: "2026-11-24T10:00:00.000Z",
                  isCurrent: true,
                },
                {
                  sessionId: "f9e8d7c6-b5a4-3210-fedc-ba0987654321",
                  browser: "Safari 17.0",
                  os: "iOS 17",
                  device: "Mobile",
                  ipAddress: "103.21.45.80",
                  createdAt: "2026-11-23T14:20:00.000Z",
                  isCurrent: false,
                },
              ],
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
                message: "Something went wrong",
              },
            },
          },
        },
      },
    },
  },

  "/sessions/{sessionId}": {
    delete: {
      tags: ["Sessions"],
      summary: "Revoke a specific session by sessionId",
      description:
        "Logs out and removes another active device session identified by `sessionId` and removes its `deviceId` from `trustedDevices`. Rejects attempts to revoke the currently active session (use `DELETE /logout` instead). Requires JWT Bearer token.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          name: "sessionId",
          in: "path",
          required: true,
          schema: {
            type: "string",
            example: "f9e8d7c6-b5a4-3210-fedc-ba0987654321",
          },
          description: "UUID of the session to revoke",
        },
      ],
      responses: {
        200: {
          description: "Session revoked successfully",
          content: {
            "application/json": {
              example: {
                message: "Session revoked successfully",
              },
            },
          },
        },
        400: {
          description: "Attempted to revoke current active session",
          content: {
            "application/json": {
              example: {
                message:
                  "Cannot revoke your current active device session from here. Use the main Logout button.",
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
          description: "Session not found",
          content: {
            "application/json": {
              example: {
                message: "Session not found",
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
                message: "Something went wrong",
              },
            },
          },
        },
      },
    },
  },
};
