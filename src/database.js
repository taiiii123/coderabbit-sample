const mysql = require('mysql2/promise');

// 問題点: ハードコードされた認証情報
const DB_HOST = 'localhost';
const DB_USER = 'root';
const DB_PASSWORD = 'password123';  // ハードコードされたパスワード
const DB_NAME = 'myapp';

let connection = null;

/**
 * データベース接続を取得
 * 問題点: コネクションプーリングなし、再接続ロジックなし
 */
async function getConnection() {
  if (!connection) {
    connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME
    });
  }
  return connection;
}

/**
 * 接続を閉じる
 * 問題点: エラーハンドリングなし
 */
async function closeConnection() {
  if (connection) {
    await connection.end();
    connection = null;
  }
}

/**
 * クエリを実行
 * 問題点: ログにクエリ全体を出力（機密情報漏洩の可能性）
 */
async function executeQuery(sql, params) {
  const conn = await getConnection();
  console.log('Executing query:', sql, params);  // 本番では危険
  return conn.execute(sql, params);
}

module.exports = {
  getConnection,
  closeConnection,
  executeQuery
};
