const {
  MESSAGE_TONE_VALUES,
  SERVICE_TYPE_VALUES,
} = require("../utils/constants");

const DEFAULT_TEMPLATES = {
  "Formal Urdu/English":
    "Assalamu Alaikum Dr. {doctorName},\nMera naam [Your Name] hai. Main Lahore mein dental clinics ke liye professional websites banata hoon.\n{clinicName} ka kaam dekha - {area} mein aapki clinic ke liye ek {serviceType} offer karna chahta hoon jo naye patients attract kare.\nKya 5 minute ki call ho sakti hai? Main ek free sample bhi bhej sakta hoon.\nShukriya.",
  Friendly:
    "Salam Dr. {doctorName}!\n{clinicName} Google pe dekhi - mashallah bahut acha kaam hai {area} mein!\nMain dental clinics ke liye {serviceType} banata hoon Lahore mein. Aapke liye ek free demo site bana sakta hoon - dekhein aur decide karein, koi pressure nahi.\nBatayein interested hain?",
  "Short & Direct":
    "Salam Dr. {doctorName},\n{clinicName} ke liye {serviceType} offer kar raha hoon - {area} area specifically.\nMobile-friendly\nOnline appointments\nGoogle ranking\nSample chahiye toh bata dein.",
  "Follow-up":
    "Salam Dr. {doctorName},\nPichli baar {serviceType} ke baare mein baat hui thi {clinicName} ke liye.\nBas ek baar free demo dekhna ho toh - 5 minute ka kaam hai.\nSuitable time batayein.",
};

function replacePlaceholders(template, values) {
  return template.replace(/\{\{?(\w+)\}?\}/g, (_, token) => {
    return values[token] ?? "";
  });
}

function validateMessageInput({
  clinicName,
  doctorName,
  area,
  serviceType,
  tone,
}) {
  if (!clinicName || !doctorName || !area || !serviceType || !tone) {
    return "All message fields are required.";
  }

  if (!MESSAGE_TONE_VALUES.includes(tone)) {
    return "Invalid message tone.";
  }

  if (!SERVICE_TYPE_VALUES.includes(serviceType)) {
    return "Invalid service type.";
  }

  return null;
}

function renderMessage({
  clinicName,
  doctorName,
  area,
  serviceType,
  tone,
  templateContent,
}) {
  const validationError = validateMessageInput({
    clinicName,
    doctorName,
    area,
    serviceType,
    tone,
  });

  if (validationError) {
    throw new Error(validationError);
  }

  const baseTemplate = templateContent || DEFAULT_TEMPLATES[tone];

  return replacePlaceholders(baseTemplate, {
    clinicName,
    doctorName,
    area,
    serviceType,
  });
}

module.exports = {
  DEFAULT_TEMPLATES,
  renderMessage,
  replacePlaceholders,
  validateMessageInput,
};

