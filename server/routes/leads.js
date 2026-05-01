const express = require("express");
const { Op } = require("sequelize");
const { stringify } = require("csv-stringify/sync");

const authMiddleware = require("../middleware/auth");
const { Lead, sequelize } = require("../models");
const { logActivity } = require("../services/activityService");
const {
  AREA_VALUES,
  SOURCE_VALUES,
  STATUS_VALUES,
} = require("../utils/constants");
const {
  buildLeadDedupeKey,
  prepareLeadPayload,
  sanitizeOptional,
} = require("../utils/leadUtils");

const router = express.Router();

router.use(authMiddleware);

function buildLeadWhereClause(query) {
  const where = {};

  if (query.status && STATUS_VALUES.includes(query.status)) {
    where.status = query.status;
  }

  if (query.area && AREA_VALUES.includes(query.area)) {
    where.area = query.area;
  }

  if (query.source && SOURCE_VALUES.includes(query.source)) {
    where.source = query.source;
  }

  if (query.search) {
    const searchTerm = `%${query.search.trim()}%`;
    where[Op.or] = [
      { clinic_name: { [Op.iLike]: searchTerm } },
      { doctor_name: { [Op.iLike]: searchTerm } },
      { phone: { [Op.iLike]: searchTerm } },
      { address: { [Op.iLike]: searchTerm } },
      sequelize.where(sequelize.cast(sequelize.col("area"), "text"), {
        [Op.iLike]: searchTerm,
      }),
    ];
  }

  return where;
}

router.get("/", async (request, response) => {
  try {
    const page = Number(request.query.page || 1);
    const limit = Math.min(Number(request.query.limit || 10), 100);
    const offset = (page - 1) * limit;
    const where = buildLeadWhereClause(request.query);

    const result = await Lead.findAndCountAll({
      where,
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    return response.json({
      items: result.rows,
      pagination: {
        page,
        limit,
        totalItems: result.count,
        totalPages: Math.ceil(result.count / limit) || 1,
      },
    });
  } catch (error) {
    return response.status(500).json({ message: "Unable to fetch leads." });
  }
});

router.get("/export/csv", async (request, response) => {
  try {
    const where = buildLeadWhereClause(request.query);
    const leads = await Lead.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    const csv = stringify(
      leads.map((lead) => ({
        id: lead.id,
        clinic_name: lead.clinic_name,
        doctor_name: lead.doctor_name,
        phone: lead.phone,
        whatsapp: lead.whatsapp,
        email: lead.email,
        address: lead.address,
        area: lead.area,
        source: lead.source,
        status: lead.status,
        notes: lead.notes,
        website_url: lead.website_url,
        follow_up_date: lead.follow_up_date,
        created_at: lead.createdAt,
        updated_at: lead.updatedAt,
      })),
      { header: true },
    );

    response.setHeader("Content-Type", "text/csv");
    response.setHeader(
      "Content-Disposition",
      'attachment; filename="dentleads-lahore.csv"',
    );

    return response.send(csv);
  } catch (error) {
    return response.status(500).json({ message: "Unable to export leads." });
  }
});

router.post("/", async (request, response) => {
  try {
    const payload = prepareLeadPayload(request.body, { defaultSource: "Manual" });

    if (!payload) {
      return response
        .status(400)
        .json({ message: "Clinic name is required for a lead." });
    }

    const lead = await Lead.create(payload);

    await logActivity({
      action: "created",
      entityType: "lead",
      entityId: lead.id,
      description: `Added lead ${lead.clinic_name}.`,
    });

    return response.status(201).json(lead);
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return response.status(409).json({ message: "Duplicate lead detected." });
    }

    return response.status(500).json({ message: "Unable to create lead." });
  }
});

router.post("/bulk", async (request, response) => {
  try {
    const rawItems = Array.isArray(request.body.items) ? request.body.items : null;

    if (!rawItems) {
      return response.status(400).json({ message: "items array is required." });
    }

    const preparedItems = rawItems
      .map((item) => prepareLeadPayload(item, { defaultSource: "Google Maps" }))
      .filter(Boolean);

    if (preparedItems.length === 0) {
      return response
        .status(400)
        .json({ message: "No valid leads were found in the import payload." });
    }

    const importResult = await sequelize.transaction(async (transaction) => {
      const createdRows = await Lead.bulkCreate(preparedItems, {
        ignoreDuplicates: true,
        transaction,
      });

      return {
        imported: createdRows.length,
        received: rawItems.length,
        skipped: rawItems.length - createdRows.length,
      };
    });

    await logActivity({
      action: "imported",
      entityType: "lead",
      description: `Imported ${importResult.imported} leads from Google Maps.`,
      metadata: importResult,
    });

    return response.status(201).json(importResult);
  } catch (error) {
    return response.status(500).json({ message: "Unable to import leads." });
  }
});

router.delete("/", async (request, response) => {
  try {
    const where = buildLeadWhereClause(request.query);
    const deletedCount = await Lead.destroy({ where });

    await logActivity({
      action: "bulk_deleted",
      entityType: "lead",
      description:
        deletedCount > 0
          ? `Deleted ${deletedCount} leads from the CRM.`
          : "Bulk delete requested but no leads matched.",
      metadata: {
        deletedCount,
        filters: request.query,
      },
    });

    return response.json({ deletedCount });
  } catch (error) {
    return response.status(500).json({ message: "Unable to delete leads." });
  }
});

router.put("/:id", async (request, response) => {
  try {
    const lead = await Lead.findByPk(request.params.id);

    if (!lead) {
      return response.status(404).json({ message: "Lead not found." });
    }

    const source = SOURCE_VALUES.includes(request.body.source)
      ? request.body.source
      : lead.source;
    const clinic_name = sanitizeOptional(request.body.clinic_name) || lead.clinic_name;
    const address = sanitizeOptional(request.body.address);

    const updates = {
      clinic_name,
      doctor_name: sanitizeOptional(request.body.doctor_name),
      phone: sanitizeOptional(request.body.phone),
      whatsapp: sanitizeOptional(request.body.whatsapp),
      email: sanitizeOptional(request.body.email),
      address,
      area: AREA_VALUES.includes(request.body.area) ? request.body.area : lead.area,
      source,
      status: STATUS_VALUES.includes(request.body.status)
        ? request.body.status
        : lead.status,
      notes: sanitizeOptional(request.body.notes),
      website_url: sanitizeOptional(request.body.website_url),
      follow_up_date: sanitizeOptional(request.body.follow_up_date),
      dedupe_key: buildLeadDedupeKey({ clinic_name, address, source }),
    };

    await lead.update(updates);

    await logActivity({
      action: "updated",
      entityType: "lead",
      entityId: lead.id,
      description: `Updated lead ${lead.clinic_name}.`,
    });

    return response.json(lead);
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return response.status(409).json({ message: "Duplicate lead detected." });
    }

    return response.status(500).json({ message: "Unable to update lead." });
  }
});

router.patch("/:id/status", async (request, response) => {
  try {
    const { status } = request.body;

    if (!STATUS_VALUES.includes(status)) {
      return response.status(400).json({ message: "Invalid lead status." });
    }

    const lead = await Lead.findByPk(request.params.id);
    if (!lead) {
      return response.status(404).json({ message: "Lead not found." });
    }

    await lead.update({ status });

    await logActivity({
      action: "status_changed",
      entityType: "lead",
      entityId: lead.id,
      description: `Moved ${lead.clinic_name} to ${status}.`,
      metadata: { status },
    });

    return response.json(lead);
  } catch (error) {
    return response.status(500).json({ message: "Unable to update status." });
  }
});

router.delete("/:id", async (request, response) => {
  try {
    const lead = await Lead.findByPk(request.params.id);
    if (!lead) {
      return response.status(404).json({ message: "Lead not found." });
    }

    await lead.destroy();

    await logActivity({
      action: "deleted",
      entityType: "lead",
      entityId: Number(request.params.id),
      description: `Deleted lead ${lead.clinic_name}.`,
    });

    return response.status(204).send();
  } catch (error) {
    return response.status(500).json({ message: "Unable to delete lead." });
  }
});

module.exports = router;
