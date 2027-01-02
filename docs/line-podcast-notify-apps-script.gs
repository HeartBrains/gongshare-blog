/**
 * Gongshare Podcast -> LINE Group Real-Time Notifier (Google Apps Script)
 *
 * วิธีติดตั้งในชีต Gongshare_Podcast_Master:
 * 1. เปิด Google Sheet: Gongshare_Podcast_Master
 * 2. เมนู Extensions -> Apps Script -> วางโค้ดนี้ลงไป
 * 3. เมนู Project Settings -> Script Properties -> เพิ่ม 2 ค่า:
 *      WORKER_WEBHOOK_URL    = https://gongshare.asoulo.com/api/line/notify-podcast
 *      LINE_WEBHOOK_SECRET   = <ค่าเดียวกับที่ตั้งใน Cloudflare Worker Secret>
 * 4. กดสร้าง Trigger (นาฬิกาซ้ายมือ):
 *      - Function: onPodcastSheetChange (Event: On change) หรือรัน notifyNewPodcastRows() แบบ Time-driven ทุก 5-15 นาที
 *
 * ข้อดี: ทำงานได้ทันทีแม้ชีต Gongshare_Podcast_Master จะตั้งเป็น Private!
 * Worker จะเช็ก KV กันส่งซ้ำให้อัตโนมัติ (1 ตอนส่งเข้ากลุ่ม LINE แค่ครั้งเดียว)
 */

function notifyNewPodcastRows() {
  const props = PropertiesService.getScriptProperties();
  const webhookUrl = props.getProperty('WORKER_WEBHOOK_URL') || 'https://gongshare.asoulo.com/api/line/notify-podcast';
  const secret = props.getProperty('LINE_WEBHOOK_SECRET');
  if (!secret) {
    throw new Error('กรุณาตั้งค่า Script Property: LINE_WEBHOOK_SECRET ก่อนใช้งาน');
  }

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Podcast_Episodes');
  if (!sheet) throw new Error('ไม่พบแท็บ Podcast_Episodes');

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return;

  const headers = values[0].map(function (h) { return String(h || '').trim(); });
  const notifiedPropKey = 'NOTIFIED_EPISODE_IDS_JSON';
  const localNotified = JSON.parse(props.getProperty(notifiedPropKey) || '[]');
  const seen = {};
  localNotified.forEach(function (id) { seen[id] = true; });

  const isFirstInit = localNotified.length === 0;
  const rowsToSend = [];

  for (var i = 1; i < values.length; i++) {
    var row = {};
    for (var c = 0; c < headers.length; c++) {
      row[headers[c]] = String(values[i][c] == null ? '' : values[i][c]).trim();
    }

    var webReady = (row.Web_Ready || '').toLowerCase() === 'yes';
    var status = (row.Status || '').toLowerCase();
    var visible = webReady && (status === 'ready for blog' || status === 'published');
    if (!visible || !row.Episode_ID || !row.Title_TH) continue;

    if (isFirstInit) {
      seen[row.Episode_ID] = true;
    } else if (!seen[row.Episode_ID]) {
      rowsToSend.push(row);
    }
  }

  if (isFirstInit) {
    props.setProperty(notifiedPropKey, JSON.stringify(Object.keys(seen)));
    Logger.log('Initialized baseline with ' + Object.keys(seen).length + ' existing episodes (no spam sent).');
    return;
  }

  rowsToSend.forEach(function (episode) {
    var res = UrlFetchApp.fetch(webhookUrl, {
      method: 'post',
      contentType: 'application/json',
      headers: {
        'X-Webhook-Secret': secret,
      },
      payload: JSON.stringify({ episode: episode }),
      muteHttpExceptions: true,
    });

    var code = res.getResponseCode();
    Logger.log(episode.Episode_ID + ' -> HTTP ' + code + ': ' + res.getContentText());
    if (code >= 200 && code < 300) {
      seen[episode.Episode_ID] = true;
    }
  });

  props.setProperty(notifiedPropKey, JSON.stringify(Object.keys(seen)));
}

function onPodcastSheetChange() {
  notifyNewPodcastRows();
}

/**
 * ฟังก์ชันสำหรับทดสอบส่งตอนล่าสุด (แถวสุดท้ายที่พร้อมเผยแพร่) เข้ากลุ่ม LINE ทันที
 */
function testSendLatestEpisodeToLine() {
  const props = PropertiesService.getScriptProperties();
  const webhookUrl = props.getProperty('WORKER_WEBHOOK_URL') || 'https://gongshare.asoulo.com/api/line/notify-podcast';
  const secret = props.getProperty('LINE_WEBHOOK_SECRET');
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Podcast_Episodes');
  const values = sheet.getDataRange().getValues();
  const headers = values[0].map(function (h) { return String(h || '').trim(); });

  for (var i = values.length - 1; i >= 1; i--) {
    var row = {};
    for (var c = 0; c < headers.length; c++) {
      row[headers[c]] = String(values[i][c] == null ? '' : values[i][c]).trim();
    }
    if (row.Episode_ID && row.Title_TH) {
      var res = UrlFetchApp.fetch(webhookUrl, {
        method: 'post',
        contentType: 'application/json',
        headers: { 'X-Webhook-Secret': secret },
        payload: JSON.stringify({ episode: row, force: true }),
        muteHttpExceptions: true,
      });
      Logger.log('TEST SEND ' + row.Episode_ID + ' -> HTTP ' + res.getResponseCode() + ': ' + res.getContentText());
      return;
    }
  }
}
