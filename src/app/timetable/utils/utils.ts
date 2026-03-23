/* eslint-disable @typescript-eslint/no-explicit-any */
export const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

export const formatTimeOnly = (timeString: string) => {
  if (!timeString) return "there is no time yet";

  // Extract time part from ISO string (e.g., "1970-01-01T09:00:00.000Z" -> "09:00")
  const timePart = timeString.substring(11, 16); // Gets "HH:MM"
  const [hours, minutes] = timePart.split(":").map(Number);

  // Convert 24-hour to 12-hour format
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;

  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
};

export const getWeeklySessionsBySubject = (timetableData: any[]) => {
  const subjectCounts: { [key: string]: number } = {};
  timetableData.forEach((entry) => {
    const subjectName = entry.subject.label;
    subjectCounts[subjectName] = (subjectCounts[subjectName] || 0) + 1;
  });
  return subjectCounts;
};

export const getWeeklySessionsByTeacher = (timetableData: any[]) => {
  const teacherCounts: { [key: string]: number } = {};
  timetableData.forEach((entry) => {
    const teacherName = entry.employee.label;
    teacherCounts[teacherName] = (teacherCounts[teacherName] || 0) + 1;
  });
  return teacherCounts;
};
