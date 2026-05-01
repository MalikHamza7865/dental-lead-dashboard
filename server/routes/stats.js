const express = require("express");
const { Op } = require("sequelize");

const authMiddleware = require("../middleware/auth");
const {
  ActivityLog,
  Lead,
  sequelize,
} = require("../models");
const { getBusinessDateString, getBusinessWeekRange } = require("../utils/date");

const router = express.Router();

router.use(authMiddleware);

router.get("/", async (_request, response) => {
  try {
    const today = getBusinessDateString();
    const thisWeek = getBusinessWeekRange(0);
    const lastWeek = getBusinessWeekRange(-1);

    const [
      totalLeads,
      statusCounts,
      areaCounts,
      dueToday,
      overdue,
      convertedCount,
      createdThisWeek,
      createdLastWeek,
      recentActivity,
    ] = await Promise.all([
      Lead.count(),
      Lead.findAll({
        attributes: [
          "status",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        ],
        group: ["status"],
        raw: true,
      }),
      Lead.findAll({
        attributes: [
          "area",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        ],
        group: ["area"],
        raw: true,
      }),
      Lead.count({
        where: {
          follow_up_date: today,
          status: { [Op.ne]: "converted" },
        },
      }),
      Lead.count({
        where: {
          follow_up_date: { [Op.lt]: today },
          status: { [Op.ne]: "converted" },
        },
      }),
      Lead.count({
        where: { status: "converted" },
      }),
      Lead.count({
        where: {
          createdAt: { [Op.gte]: thisWeek.start, [Op.lt]: thisWeek.end },
        },
      }),
      Lead.count({
        where: {
          createdAt: { [Op.gte]: lastWeek.start, [Op.lt]: lastWeek.end },
        },
      }),
      ActivityLog.findAll({
        limit: 10,
        order: [["createdAt", "DESC"]],
      }),
    ]);

    const conversionRate = totalLeads
      ? Number(((convertedCount / totalLeads) * 100).toFixed(1))
      : 0;

    return response.json({
      totals: {
        leads: totalLeads,
        converted: convertedCount,
        dueToday,
        overdue,
        conversionRate,
      },
      leadVelocity: {
        thisWeek: createdThisWeek,
        lastWeek: createdLastWeek,
      },
      grouped: {
        byStatus: statusCounts,
        byArea: areaCounts,
      },
      recentActivity,
    });
  } catch (error) {
    return response.status(500).json({ message: "Unable to load stats." });
  }
});

module.exports = router;
