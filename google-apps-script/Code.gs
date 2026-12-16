/**
 * A Bet Made on Beauty · submission receiver
 *
 * Lives inside the "A Bet Made on Beauty · Submissions" Google Sheet
 * (Extensions > Apps Script). The submission page posts here; each
 * submission becomes a row, and Ruby gets an email she can reply to.
 */

var SHEET_NAME = 'Submissions';
var HEADERS = [
  'Submitted', 'Status', 'Type', 'Name', 'Email', 'Link', 'Role',
  '01 What are you building?', '02 What makes it hard?', '03 What changes if you win?',
  'Nominated by', 'Nominator email', 'Notes'
];
var THANKS_URL = 'https://rubyweibingqiao.github.io/a-bet-made-on-beauty/thanks.html';
var STATUSES = ['New', 'Reached out', 'Call booked', 'Drafting', 'Published', 'Not now'];

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Spam trap: real people never see or fill this field.
  if (p['bot-field']) return reply_({ ok: true });

  var isNom = (p.submitting_for || '') !== 'Myself';
  var name = clean_(p.name), link = clean_(p.link), building = clean_(p.building);
  var email = clean_(p.email), nomEmail = clean_(p.nominator_email);
  if (!name || !link || !building || (!isNom && !email) || (isNom && !nomEmail)) {
    return reply_({ ok: false, error: 'missing' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = sheet_();
    sheet.appendRow([
      new Date(), 'New', isNom ? 'Nomination' : 'Self', name, email, link, clean_(p.role),
      building, clean_(p.hard), clean_(p.win),
      clean_(p.nominator_name), nomEmail, ''
    ]);
    var row = sheet.getLastRow();
    sheet.getRange(row, 2).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  } finally {
    lock.releaseLock();
  }

  try { notify_(isNom, name, email, link, p, nomEmail); } catch (err) { console.error(err); }

  // Visitors without JavaScript land on the thank-you page.
  if (p._redirect) {
    return HtmlService.createHtmlOutput(
      '<script>window.top.location.href=' + JSON.stringify(THANKS_URL) + '</script>' +
      '<p>Thank you. <a href="' + THANKS_URL + '" target="_top">Continue</a></p>');
  }
  return reply_({ ok: true });
}

function doGet() {
  return reply_({ ok: true, service: 'A Bet Made on Beauty submissions' });
}

function notify_(isNom, name, email, link, p, nomEmail) {
  var me = Session.getEffectiveUser().getEmail();
  var subject = 'A Bet Made on Beauty · ' + (isNom ? 'nomination: ' : 'submission: ') + name;
  var lines = [
    isNom ? 'New nomination' : 'New submission',
    '',
    'Name: ' + name,
    'Email: ' + (email || '(not given)'),
    'Link: ' + link,
    'Role: ' + (clean_(p.role) || '(not given)'),
    '',
    '01 What are you building?', clean_(p.building), '',
    '02 What makes it hard?', clean_(p.hard) || '(skipped)', '',
    '03 What changes if you win?', clean_(p.win) || '(skipped)'
  ];
  if (isNom) lines.push('', 'Nominated by: ' + (clean_(p.nominator_name) || '(no name)') + ' <' + nomEmail + '>');
  lines.push('', 'All submissions: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  var options = { name: 'A Bet Made on Beauty' };
  var replyTo = email || nomEmail;
  if (replyTo) options.replyTo = replyTo;
  MailApp.sendEmail(me, subject, lines.join('\n'), options);
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
  if (sheet.getName() !== SHEET_NAME) sheet.setName(SHEET_NAME);
  if (sheet.getRange(1, 1).getValue() !== HEADERS[0]) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  if (sheet.getFrozenRows() < 1) {
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold').setFontColor('#F4F1EC').setBackground('#B0132B');
    sheet.getRange('A:A').setNumberFormat('mmm d, yyyy h:mm am/pm');
    sheet.setColumnWidths(8, 3, 320);
    sheet.getRange('H:J').setWrap(true);
  }
  return sheet;
}

function clean_(v) {
  v = String(v || '').trim();
  // Keep spreadsheet formulas from running if someone types one.
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return v.slice(0, 5000);
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
