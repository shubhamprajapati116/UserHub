const Notification = require("../models/notification");
const logger = require("../utils/logger");
const getSessionNotificationFilter = (
  userId,
  currentSessionId,
  currentDeviceId,
) => {
  const excludeClauses = [];
  if (currentSessionId) {
    excludeClauses.push({ "metadata.sourceSessionId": currentSessionId });
  }
  if (currentDeviceId) {
    excludeClauses.push({ "metadata.sourceDeviceId": currentDeviceId });
  }

  if (excludeClauses.length > 0) {
    return {
      userId,
      $or: [{ type: { $ne: "security_login" } }, { $nor: excludeClauses }],
    };
  }

  return { userId };
};

const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const currentSessionId = req.user.sessionId;
    const currentDeviceId = req.headers["x-device-id"];
    const filter = getSessionNotificationFilter(
      userId,
      currentSessionId,
      currentDeviceId,
    );

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await Notification.countDocuments({
      ...filter,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};  

const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { isRead: true },
      { new: true },
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    const unreadCount = await Notification.countDocuments({
      userId: req.user.id,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      notification,
      unreadCount,
    });
  } catch (error) {
   next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    const filter = getSessionNotificationFilter(
      req.user.id,
      req.user.sessionId,
      req.headers["x-device-id"],
    );
    await Notification.updateMany(
      { ...filter, isRead: false },
      { $set: { isRead: true } },
    );
    
    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      unreadCount: 0,
    });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = getSessionNotificationFilter(
      req.user.id,
      req.user.sessionId,
      req.headers["x-device-id"],
    );
    const deleted = await Notification.findOneAndDelete({
      _id: id,
      ...filter,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    const unreadCount = await Notification.countDocuments({
      ...filter,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      message: "Notification deleted",
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
};

const clearAllNotifications = async (req, res, next) => {
  try {
    const filter = getSessionNotificationFilter(
      req.user.id,
      req.user.sessionId,
      req.headers["x-device-id"],
    );
    await Notification.deleteMany(filter);

    return res.status(200).json({
      success: true,
      message: "All notifications cleared",
      unreadCount: 0,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
};
