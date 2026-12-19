// PT노트 창고 껍데기 (2026-12-19, 폰에서도 창고 고치기)
// Apps Script 편집기에는 이 파일만 둔다. 진짜 창고 코드는 GitHub의 _tools/attendance_apps_script.gs 에서 받아 돌린다.
// → 창고를 고칠 땐 attendance_apps_script.gs 만 고쳐서 main에 푸시하면 2분 안에 바뀐다. 다시 배포할 필요 없음.
// 안전장치: 받은 코드가 문법 오류면 안 쓰고, 마지막으로 잘 돌던 코드(스크립트 속성 SRCn)를 그대로 쓴다.
// 이 껍데기 자체를 고칠 때만 편집기에서 새 버전으로 배포한다.
const SRC_URL_ = 'https://raw.githubusercontent.com/gymtos-dodang/gymtos-dodang.github.io/main/_tools/attendance_apps_script.gs';
const SRC_TTL_ = 120;   // 초. 푸시 뒤 늦어도 이만큼 + GitHub 캐시(몇 분) 뒤에 바뀜
const SRC_EXPORTS_ = ['doGet', 'doPost', 'backupNow'];
var srcMod_ = null;

function srcCompile_(code) {
  return new Function(code + '\n;return {' + SRC_EXPORTS_.map(n => n + ': (typeof ' + n + " === 'function' ? " + n + ' : null)').join(', ') + '};')();
}
function srcSaved_() {
  const P = PropertiesService.getScriptProperties(), n = Number(P.getProperty('SRCN') || 0);
  let s = '';
  for (let i = 0; i < n; i++) s += P.getProperty('SRC' + i) || '';
  return s;
}
function srcSave_(code) {
  const P = PropertiesService.getScriptProperties(), old = Number(P.getProperty('SRCN') || 0), parts = {};
  let n = 0;
  for (let i = 0; i < code.length; i += 8000) parts['SRC' + (n++)] = code.slice(i, i + 8000);
  parts.SRCN = String(n);
  parts.SRCAT = new Date().toISOString();
  P.setProperties(parts);
  for (let i = n; i < old; i++) P.deleteProperty('SRC' + i);
}
function srcMod() {
  if (srcMod_) return srcMod_;
  const C = CacheService.getScriptCache();
  let code = C.get('src');
  if (code) { try { return (srcMod_ = srcCompile_(code)); } catch (e) { code = null; } }
  try {
    const r = UrlFetchApp.fetch(SRC_URL_ + '?t=' + Date.now(), { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) {
      const fresh = r.getContentText();
      const mod = srcCompile_(fresh);   // 문법 오류면 여기서 throw → 아래 저장본 사용
      if (fresh !== srcSaved_()) srcSave_(fresh);
      try { C.put('src', fresh, SRC_TTL_); } catch (e) {}
      return (srcMod_ = mod);
    }
  } catch (e) { console.warn('src fetch/compile: ' + e); }
  const saved = srcSaved_();
  if (!saved) throw new Error('창고 코드를 못 받았어요');
  try { C.put('src', saved, 60); } catch (e) {}
  return (srcMod_ = srcCompile_(saved));
}

function doGet(e) { return srcMod().doGet(e); }
function doPost(e) { return srcMod().doPost(e); }
function backupNow() { return srcMod().backupNow(); }

// 지금 GitHub 코드를 바로 받기(캐시 무시) — 편집기에서 ▷실행해도 됨
function srcReload() {
  CacheService.getScriptCache().remove('src');
  srcMod_ = null;
  srcMod();
  return PropertiesService.getScriptProperties().getProperty('SRCAT');
}

// 실행되지 않는 함수. 진짜 창고 코드가 쓰는 구글 서비스를 여기 적어 두어야 권한이 유지된다.
// 창고 코드에 새 서비스(GmailApp 등)를 쓰게 되면 여기에 한 줄 추가 → 편집기에서 저장·새 버전 배포·권한 검토(장동욱).
function srcScopes_() {
  SpreadsheetApp.getActiveSpreadsheet(); SpreadsheetApp.openById(''); SpreadsheetApp.create('');
  DriveApp.getRootFolder(); DriveApp.createFolder('');
  DocumentApp.openById('');
  UrlFetchApp.fetch(''); ScriptApp.getOAuthToken();
  Drive.Files.create({});
  LockService.getScriptLock(); CacheService.getScriptCache(); PropertiesService.getScriptProperties();
  Utilities.base64Decode('');
}
