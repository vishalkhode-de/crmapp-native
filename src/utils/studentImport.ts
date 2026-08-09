import {
  isNonEmpty,
  isPositiveInteger,
  isValidDateString,
  isValidEmail,
  isValidIndianPhone,
} from '@/utils/validation';

export interface ParsedStudentRow {
  line: number;
  name: string;
  age: number;
  phone: string;
  guardian: string;
  guardianPhone: string;
  email: string;
  joinedDate: string;
}

export interface StudentImportError {
  line: number;
  raw: string;
  reason: string;
}

export interface StudentImportResult {
  valid: ParsedStudentRow[];
  errors: StudentImportError[];
}

const TEMPLATE_HEADER = 'Name, Age, Phone, Guardian, Guardian Phone, Email (optional), Joined Date (optional, YYYY-MM-DD)';

export const STUDENT_IMPORT_TEMPLATE =
  `${TEMPLATE_HEADER}\n` +
  'Rahul Sharma, 14, 9876543210, Priya Sharma, 9876500000, , \n' +
  'Ananya Iyer, 11, 9123456780, Kabir Iyer, 9123400000, ananya@example.com, 2025-06-01\n';

function splitFields(line: string): string[] {
  const delimiter = line.includes('\t') ? '\t' : ',';
  return line.split(delimiter).map((f) => f.trim());
}

/**
 * Parses pasted rows (tab-separated from a spreadsheet copy, or comma-separated)
 * into validated student records. Nothing is silently dropped or silently
 * imported — every line ends up in either `valid` or `errors`.
 */
export function parseStudentImportText(text: string): StudentImportResult {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const valid: ParsedStudentRow[] = [];
  const errors: StudentImportError[] = [];

  lines.forEach((raw, idx) => {
    const lineNumber = idx + 1;
    const fields = splitFields(raw);

    if (lineNumber === 1 && fields[0]?.toLowerCase() === 'name') {
      return; // header row, silently skipped
    }

    const [name, age, phone, guardian, guardianPhone, email = '', joinedDate = ''] = fields;

    if (fields.length < 5) {
      errors.push({ line: lineNumber, raw, reason: 'Expected at least 5 columns: Name, Age, Phone, Guardian, Guardian Phone.' });
      return;
    }
    if (!isNonEmpty(name)) {
      errors.push({ line: lineNumber, raw, reason: 'Missing name.' });
      return;
    }
    if (!isPositiveInteger(age) || Number(age) > 100) {
      errors.push({ line: lineNumber, raw, reason: `Invalid age "${age}".` });
      return;
    }
    if (!isValidIndianPhone(phone)) {
      errors.push({ line: lineNumber, raw, reason: `Invalid phone "${phone}".` });
      return;
    }
    if (!isNonEmpty(guardian)) {
      errors.push({ line: lineNumber, raw, reason: 'Missing guardian name.' });
      return;
    }
    if (!isValidIndianPhone(guardianPhone)) {
      errors.push({ line: lineNumber, raw, reason: `Invalid guardian phone "${guardianPhone}".` });
      return;
    }
    if (email && !isValidEmail(email)) {
      errors.push({ line: lineNumber, raw, reason: `Invalid email "${email}".` });
      return;
    }
    if (joinedDate && !isValidDateString(joinedDate)) {
      errors.push({ line: lineNumber, raw, reason: `Invalid joined date "${joinedDate}", expected YYYY-MM-DD.` });
      return;
    }

    valid.push({
      line: lineNumber,
      name: name.trim(),
      age: Number(age),
      phone: phone.trim(),
      guardian: guardian.trim(),
      guardianPhone: guardianPhone.trim(),
      email: email.trim(),
      joinedDate: joinedDate.trim() || new Date().toISOString().slice(0, 10),
    });
  });

  return { valid, errors };
}
