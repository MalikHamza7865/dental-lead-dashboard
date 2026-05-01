const express = require("express");

const authMiddleware = require("../middleware/auth");
const { MessageHistory, MessageTemplate } = require("../models");
const { logActivity } = require("../services/activityService");
const {
  DEFAULT_TEMPLATES,
  renderMessage,
} = require("../services/messageService");
const { MESSAGE_TONE_VALUES } = require("../utils/constants");

const router = express.Router();

router.use(authMiddleware);

router.get("/templates", async (_request, response) => {
  try {
    const savedTemplates = await MessageTemplate.findAll({
      order: [["createdAt", "DESC"]],
    });

    return response.json({
      defaults: DEFAULT_TEMPLATES,
      saved: savedTemplates,
    });
  } catch (error) {
    return response
      .status(500)
      .json({ message: "Unable to load message templates." });
  }
});

router.post("/templates", async (request, response) => {
  try {
    const { name, tone, content } = request.body;

    if (!name || !tone || !content) {
      return response
        .status(400)
        .json({ message: "Name, tone, and content are required." });
    }

    if (!MESSAGE_TONE_VALUES.includes(tone)) {
      return response.status(400).json({ message: "Invalid message tone." });
    }

    const template = await MessageTemplate.create({
      name: name.trim(),
      tone,
      content: content.trim(),
    });

    await logActivity({
      action: "template_saved",
      entityType: "message_template",
      entityId: template.id,
      description: `Saved message template ${template.name}.`,
    });

    return response.status(201).json(template);
  } catch (error) {
    return response
      .status(500)
      .json({ message: "Unable to save message template." });
  }
});

router.put("/templates/:id", async (request, response) => {
  try {
    const template = await MessageTemplate.findByPk(request.params.id);
    if (!template) {
      return response.status(404).json({ message: "Template not found." });
    }

    const { name, tone, content } = request.body;
    if (!name || !tone || !content) {
      return response
        .status(400)
        .json({ message: "Name, tone, and content are required." });
    }

    await template.update({
      name: name.trim(),
      tone,
      content: content.trim(),
    });

    return response.json(template);
  } catch (error) {
    return response
      .status(500)
      .json({ message: "Unable to update message template." });
  }
});

router.delete("/templates/:id", async (request, response) => {
  try {
    const template = await MessageTemplate.findByPk(request.params.id);
    if (!template) {
      return response.status(404).json({ message: "Template not found." });
    }

    await template.destroy();
    return response.status(204).send();
  } catch (error) {
    return response
      .status(500)
      .json({ message: "Unable to delete message template." });
  }
});

router.get("/history", async (request, response) => {
  try {
    const limit = Math.min(Number(request.query.limit || 20), 50);
    const history = await MessageHistory.findAll({
      limit,
      order: [["createdAt", "DESC"]],
    });

    return response.json(history);
  } catch (error) {
    return response
      .status(500)
      .json({ message: "Unable to load message history." });
  }
});

router.post("/generate", async (request, response) => {
  try {
    const {
      clinicName,
      doctorName,
      phone,
      area,
      serviceType,
      tone,
      templateContent,
    } = request.body;

    const message = renderMessage({
      clinicName,
      doctorName,
      area,
      serviceType,
      tone,
      templateContent,
    });

    const historyEntry = await MessageHistory.create({
      clinic_name: clinicName.trim(),
      doctor_name: doctorName.trim(),
      phone: phone?.trim() || null,
      area,
      service_type: serviceType,
      tone,
      message,
    });

    await logActivity({
      action: "message_generated",
      entityType: "message_history",
      entityId: historyEntry.id,
      description: `Generated ${tone} message for ${clinicName}.`,
    });

    return response.status(201).json({
      message,
      whatsappUrl: phone
        ? `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`
        : null,
      historyEntry,
    });
  } catch (error) {
    return response.status(400).json({ message: error.message });
  }
});

module.exports = router;
