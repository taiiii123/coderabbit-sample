const db = require('./database');
const utils = require('./utils');

// 未使用の変数（CodeRabbitが検出）
const DEBUG_MODE = true;
const MAX_RETRIES = 3;

/**
 * ユーザーを取得する
 * 問題点: エラーハンドリングなし
 */
async function getUser(id) {
  const connection = await db.getConnection();
  const [rows] = await connection.execute(
    'SELECT * FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
}

/**
 * ユーザーを検索する
 * 問題点: SQLインジェクションの脆弱性
 */
async function searchUsers(name) {
  const connection = await db.getConnection();
  // 危険: ユーザー入力を直接SQLに埋め込んでいる
  const query = `SELECT * FROM users WHERE name LIKE '%${name}%'`;
  const [rows] = await connection.execute(query);
  return rows;
}

/**
 * ユーザーを作成する
 * 問題点: バリデーション不足、パスワードの平文保存
 */
async function createUser(userData) {
  const connection = await db.getConnection();
  
  // パスワードを平文で保存（セキュリティ問題）
  const [result] = await connection.execute(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [userData.name, userData.email, userData.password]
  );
  
  return { id: result.insertId, ...userData };
}

/**
 * ユーザーを削除する
 * 問題点: 存在確認なし、トランザクションなし
 */
async function deleteUser(id) {
  const connection = await db.getConnection();
  await connection.execute('DELETE FROM users WHERE id = ?', [id]);
  // 関連データの削除も必要だが未実装
}

/**
 * すべてのユーザーを取得
 * 問題点: ページネーションなし（大量データで問題）
 */
async function getAllUsers() {
  const connection = await db.getConnection();
  const [rows] = await connection.execute('SELECT * FROM users');
  return rows;
}

// console.logによるデバッグ（本番では不適切）
console.log('UserService loaded');

module.exports = {
  getUser,
  searchUsers,
  createUser,
  deleteUser,
  getAllUsers
};
