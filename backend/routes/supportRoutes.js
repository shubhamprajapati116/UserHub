const express = require("express");
const router = express.Router();
const {
  getSystemStatus,
  createSupportTicket,
  getUserTickets,
} = require("../controllers/supportController");

const verifyToken = require("../middleware/verifyToken");

router.get("/support/status", getSystemStatus);
router.post("/support/ticket", verifyToken, createSupportTicket);

router.get("/support/my-tickets", verifyToken, getUserTickets);
module.exports = router;
