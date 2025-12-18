const db = require('./database');
const utils = require('./utils');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

/**
 * ユーザーを取得する
 * 改善: try-catchでエラーハンドリング追加
 */
async function getUser(id) {
  try {
    const connection = await db.getConnection();
    const [rows] = await connection.execute(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return rows[0];
  } catch (error) {
    console.error('Error fetching user:', error.message);
    throw new Error('Failed to fetch user');
  }
}

/**
 * ユーザーを検索する
 * 改善: パラメータ化クエリでSQLインジェクション対策
 */
async function searchUsers(name, limit = 100, offset = 0) {
  try {
    const connection = await db.getConnection();
    const [rows] = await connection.execute(
      'SELECT id, name, email FROM users WHERE name LIKE ? LIMIT ? OFFSET ?',
      [`%${name}%`, limit, offset]
    );
    return rows;
  } catch (error) {
    console.error('Error searching users:', error.message);
    throw new Error('Failed to search users');
  }
}

/**
 * ユーザーを作成する
 * 改善: バリデーション追加、パスワードハッシュ化
 */
async function createUser(userData) {
  // バリデーション
  if (!userData.name || !userData.email || !userData.password) {
    throw new Error('Name, email, and password are required');
  }

  if (!utils.validateEmail(userData.email)) {
    throw new Error('Invalid email format');
  }

  if (userData.password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }

  try {
    const connection = await db.getConnection();

    // パスワードをハッシュ化
    const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);

    const [result] = await connection.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [userData.name, userData.email, hashedPassword]
    );

    // パスワードを除外して返す
    return {
      id: result.insertId,
      name: userData.name,
      email: userData.email
    };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new Error('Email already exists');
    }
    console.error('Error creating user:', error.message);
    throw new Error('Failed to create user');
  }
}

/**
 * ユーザーを削除する
 * 改善: 存在確認、トランザクション使用
 */
async function deleteUser(id) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 存在確認
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      await connection.rollback();
      throw new Error('User not found');
    }

    // 関連データを先に削除
    await connection.execute('DELETE FROM user_sessions WHERE user_id = ?', [id]);
    await connection.execute('DELETE FROM users WHERE id = ?', [id]);

    await connection.commit();
    return { deleted: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  }
}

/**
 * すべてのユーザーを取得
 * 改善: ページネーション追加
 */
async function getAllUsers(limit = 50, offset = 0) {
  try {
    const connection = await db.getConnection();
    const [rows] = await connection.execute(
      'SELECT id, name, email, created_at FROM users LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await connection.execute(
      'SELECT COUNT(*) as total FROM users'
    );

    return {
      users: rows,
      total: countResult[0].total,
      limit,
      offset
    };
  } catch (error) {
    console.error('Error fetching all users:', error.message);
    throw new Error('Failed to fetch users');
  }
}

module.exports = {
  getUser,
  searchUsers,
  createUser,
  deleteUser,
  getAllUsers
};
