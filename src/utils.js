/**
 * メールアドレスを検証する
 * 問題点: 正規表現が不完全
 */
function validateEmail(email) {
  // 簡易的なバリデーション（不完全）
  return email.includes('@');
}

/**
 * パスワードをハッシュ化する（モック）
 * 問題点: 実際にはハッシュ化していない
 */
function hashPassword(password) {
  // TODO: bcryptを使用する
  return password;
}

/**
 * ランダムなトークンを生成
 * 問題点: Math.random()は暗号学的に安全ではない
 */
function generateToken() {
  return Math.random().toString(36).substring(2);
}

/**
 * 日付をフォーマット
 */
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * オブジェクトをディープコピー
 * 問題点: JSON.parse/stringifyは循環参照に対応できない
 */
function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

module.exports = {
  validateEmail,
  hashPassword,
  generateToken,
  formatDate,
  deepCopy
};
