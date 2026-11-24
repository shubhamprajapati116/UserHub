// backend/docs/component.js

module.exports = {
  LoginInput: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: {
        type: "string",
        format: "email",
        example: "user@example.com",
      },
      password: {
        type: "string",
        example: "Password123!",
      },
      deviceId: {
        type: "string",
        description: "Optional trusted device ID",
        example: "dev_abc123",
      },
    },
  },

  ErrorResponse: {
    type: "object",
    properties: {
      field: {
        type: "string",
        example: "email",
      },
      message: {
        type: "string",
        example: "Invalid Email",
      },
    },
  },
  RegisterInput: {
    type: "object",
    required: ["name", "email", "password", "dob", "gender"],
    properties: {
      name: {
        type: "string",
        minLength: 3,
        maxLength: 50,
        example: "Rahul Sharma",
      },
      email: {
        type: "string",
        format: "email",
        example: "rahul@example.com",
      },
      password: {
        type: "string",
        minLength: 8,
        example: "Password123!",
      },
      dob: {
        type: "string",
        format: "date",
        example: "1998-05-15",
      },
      gender: {
        type: "string",
        enum: ["male", "female", "other"],
        example: "male",
      },
      profilephoto: {
        type: "string",
        format: "binary",
        description: "Optional profile image file",
      },
    },
  },
};
