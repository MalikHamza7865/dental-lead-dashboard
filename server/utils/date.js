const {
  BUSINESS_TIMEZONE,
  BUSINESS_UTC_OFFSET,
} = require("./constants");

function getDatePartsInTimeZone(date = new Date(), timeZone = BUSINESS_TIMEZONE) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  return formatter.formatToParts(date).reduce((accumulator, part) => {
    if (part.type !== "literal") {
      accumulator[part.type] = part.value;
    }
    return accumulator;
  }, {});
}

function buildBusinessDate(dateString) {
  return new Date(`${dateString}T00:00:00${BUSINESS_UTC_OFFSET}`);
}

function getBusinessDateString(dayOffset = 0) {
  const { year, month, day } = getDatePartsInTimeZone();
  const businessDate = buildBusinessDate(`${year}-${month}-${day}`);
  businessDate.setUTCDate(businessDate.getUTCDate() + dayOffset);
  return businessDate.toISOString().slice(0, 10);
}

function getBusinessWeekRange(weekOffset = 0) {
  const today = buildBusinessDate(getBusinessDateString());
  const weekDay = today.getUTCDay();
  const mondayShift = weekDay === 0 ? -6 : 1 - weekDay;
  today.setUTCDate(today.getUTCDate() + mondayShift + weekOffset * 7);

  const start = new Date(today);
  const end = new Date(today);
  end.setUTCDate(end.getUTCDate() + 7);

  return { start, end };
}

module.exports = {
  BUSINESS_TIMEZONE,
  buildBusinessDate,
  getBusinessDateString,
  getBusinessWeekRange,
};

