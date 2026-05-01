const { ActivityLog } = require("../models");

async function logActivity({
  action,
  entityType,
  entityId = null,
  description,
  metadata = null,
}) {
  try {
    return await ActivityLog.create({
      action,
      entity_type: entityType,
      entity_id: entityId,
      description,
      metadata,
    });
  } catch (error) {
    console.error("Activity logging failed:", error.message);
    return null;
  }
}

module.exports = {
  logActivity,
};

