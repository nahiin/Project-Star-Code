const GRADE_OPTIONS = [
  { value: 'class-6', label: 'Class 6' },
  { value: 'class-7', label: 'Class 7' },
  { value: 'class-8', label: 'Class 8' },
  { value: 'class-9', label: 'Class 9' },
  { value: 'class-10', label: 'Class 10' },
];

const SUBJECT_OPTIONS = [
  { value: 'math', label: 'Math' },
  { value: 'science', label: 'Science' },
  { value: 'english', label: 'English' },
  { value: 'history', label: 'History' },
];

const TOPIC_OPTIONS = [
  { value: 'introduction', label: 'Introduction' },
  { value: 'basics', label: 'Basics' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'algebra', label: 'Algebra' },
];

function labelFor(options, value, fallback) {
  return options.find((o) => o.value === value)?.label || fallback;
}

export function buildUploadSuccessMessage(details = {}) {
  const grade = labelFor(GRADE_OPTIONS, details.gradeLevel, 'Class 6').toLowerCase();
  const subject = labelFor(SUBJECT_OPTIONS, details.subject, 'math').toLowerCase();
  const topic = labelFor(TOPIC_OPTIONS, details.topic, 'algebra').toLowerCase();
  return `Content uploaded for ${grade}, chapter ${subject}, topic ${topic}.`;
}
