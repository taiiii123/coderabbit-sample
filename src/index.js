const express = require('express');
const userService = require('./userService');
const db = require('./database');

const app = express();
app.use(express.json());

// ユーザー取得
app.get('/users/:id', async (req, res) => {
  const user = await userService.getUser(req.params.id);
  res.json(user);
});

// ユーザー検索
app.get('/users', async (req, res) => {
  const users = await userService.searchUsers(req.query.name);
  res.json(users);
});

// ユーザー作成
app.post('/users', async (req, res) => {
  const result = await userService.createUser(req.body);
  res.json(result);
});

// ユーザー削除
app.delete('/users/:id', async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.json({ success: true });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
