const SPREADSHEET_ID = '10FyjuiEN2A0xlcNmXBLAOeISaQQVpHI4IxdcKsaOuBc';

function doPost(e) {
  const fields = e && e.parameter ? e.parameter : {};
  if (fields.website) {
    return response_({ ok: true });
  }

  const name = requiredField_(fields.name, 120);
  const email = requiredField_(fields.email, 254);
  const service = requiredField_(fields.service, 160);
  const message = requiredField_(fields.message, 5000);
  const company = optionalField_(fields.company, 160);
  const phone = optionalField_(fields.phone, 80);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A valid email address is required.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);

    let sheet = spreadsheet.getSheetByName('Enquiries');
    if (!sheet) {
      sheet = spreadsheet.insertSheet('Enquiries');
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Submitted at', 'Name', 'Company', 'Email', 'Phone', 'Service', 'Message']);
    }
    sheet.insertRowBefore(2);
    sheet.getRange(2, 1, 1, 7).setValues([[
      new Date(),
      safeCell_(name),
      safeCell_(company),
      safeCell_(email),
      safeCell_(phone),
      safeCell_(service),
      safeCell_(message)
    ]]);
  } finally {
    lock.releaseLock();
  }

  return response_({ ok: true });
}

function requiredField_(value, maxLength) {
  const result = String(value || '').trim();
  if (!result || result.length > maxLength) {
    throw new Error('A required field is missing or too long.');
  }
  return result;
}

function optionalField_(value, maxLength) {
  const result = String(value || '').trim();
  if (result.length > maxLength) {
    throw new Error('An optional field is too long.');
  }
  return result;
}

function safeCell_(value) {
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function response_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
