const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const { sql, poolPromise } = require('./db');

const app = express();

// --- 1. 中间件配置 ---
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({
    secret: 'project_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 1天有效期
}));

// --- 2. 静态文件托管 (打包部署用) ---
// 运行 npm run build 后，将 frontend/dist 文件夹复制到 backend 目录下
app.use(express.static(path.join(__dirname, 'dist')));

// --- 3. 用户认证接口 ---

// 登录
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('u', sql.NVarChar, username)
            .input('p', sql.NVarChar, password)
            .query('SELECT id, username, role, name FROM Users WHERE username = @u AND password = @p');
        
        if (result.recordset.length > 0) {
            const user = result.recordset[0];
            req.session.user = user;
            res.json({ success: true, user });
        } else {
            res.status(401).json({ success: false, msg: '账号或密码错误' });
        }
    } catch (err) { res.status(500).send(err.message); }
});

// 注册 (默认 Member)
app.post('/api/register', async (req, res) => {
    const { username, password, name } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('u', sql.NVarChar, username)
            .input('p', sql.NVarChar, password)
            .input('n', sql.NVarChar, name)
            .query('INSERT INTO Users (username, password, name, role) VALUES (@u, @p, @n, \'Member\')');
        res.json({ success: true });
    } catch (err) { res.status(400).json({ success: false, msg: '用户名已存在' }); }
});

// --- 4. 人员管理接口 (Admin 权限) ---

app.get('/api/users', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT id, username, name, role, phone, email, gender FROM Users');
        res.json(result.recordset);
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/users', async (req, res) => {
    const { username, password, name, role, phone, gender, email } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('u', sql.NVarChar, username).input('p', sql.NVarChar, password || '123456')
            .input('n', sql.NVarChar, name).input('r', sql.NVarChar, role)
            .input('ph', sql.NVarChar, phone).input('g', sql.NVarChar, gender).input('e', sql.NVarChar, email)
            .query(`INSERT INTO Users (username, password, name, role, phone, gender, email) 
                    VALUES (@u, @p, @n, @r, @ph, @g, @e)`);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ success: false, msg: '账号已存在' }); }
});

app.put('/api/users/:id', async (req, res) => {
    const { name, role, phone, gender, email } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.Int, req.params.id).input('n', sql.NVarChar, name)
            .input('r', sql.NVarChar, role).input('ph', sql.NVarChar, phone)
            .input('g', sql.NVarChar, gender).input('e', sql.NVarChar, email)
            .query('UPDATE Users SET name=@n, role=@r, phone=@ph, gender=@g, email=@e WHERE id=@id');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request().input('id', sql.Int, req.params.id)
            .query('DELETE FROM Users WHERE id = @id AND username <> \'admin\'');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

// --- 5. 项目管理接口 ---

// 获取项目列表 (含角色过滤与进度计算)
app.get('/api/projects', async (req, res) => {
    const { userId, role } = req.query;
    try {
        const pool = await poolPromise;
        let query = `
            SELECT p.*, 
            (SELECT COUNT(*) FROM Tasks t WHERE t.project_id = p.id) as total,
            (SELECT COUNT(*) FROM Tasks t WHERE t.project_id = p.id AND t.is_completed = 1) as completed
            FROM Projects p`;

        // 普通成员只能看到自己参与或负责的项目
        if (role === 'Member') {
            query += ` WHERE p.id IN (SELECT project_id FROM ProjectMembers WHERE user_id = @uid) 
                       OR p.manager_id = @uid`;
        }

        const result = await pool.request()
            .input('uid', sql.Int, userId)
            .query(query);

        const projects = result.recordset.map(p => ({
            ...p,
            progress: p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0
        }));
        res.json(projects);
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/projects', async (req, res) => {
    const { name, description, manager_id } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request().input('n', sql.NVarChar, name).input('d', sql.NVarChar, description).input('m', sql.Int, manager_id)
            .query('INSERT INTO Projects (name, description, manager_id, status) VALUES (@n, @d, @m, \'未开启\')');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

app.put('/api/projects/:id', async (req, res) => {
    const { name, description, status, manager_id } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request().input('id', sql.Int, req.params.id).input('n', sql.NVarChar, name)
            .input('d', sql.NVarChar, description).input('s', sql.NVarChar, status).input('m', sql.Int, manager_id)
            .query('UPDATE Projects SET name=@n, description=@d, status=@s, manager_id=@m WHERE id=@id');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

app.delete('/api/projects/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request().input('id', sql.Int, req.params.id).query('DELETE FROM Projects WHERE id = @id');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

// --- 6. 任务管理接口 ---

app.get('/api/tasks/:projectId', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().input('pid', sql.Int, req.params.projectId)
            .query('SELECT * FROM Tasks WHERE project_id = @pid ORDER BY id DESC');
        res.json(result.recordset);
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/tasks', async (req, res) => {
    const { project_id, title } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request().input('pid', sql.Int, project_id).input('t', sql.NVarChar, title)
            .query('INSERT INTO Tasks (project_id, title, is_completed) VALUES (@pid, @t, 0)');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/tasks/toggle', async (req, res) => {
    const { id, is_completed } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request().input('id', sql.Int, id).input('s', sql.Bit, is_completed ? 1 : 0)
            .query('UPDATE Tasks SET is_completed = @s WHERE id = @id');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request().input('id', sql.Int, req.params.id).query('DELETE FROM Tasks WHERE id = @id');
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

// --- 7. 项目成员管理 ---

app.get('/api/project-members/:projectId', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().input('pid', sql.Int, req.params.projectId)
            .query('SELECT user_id FROM ProjectMembers WHERE project_id = @pid');
        res.json(result.recordset.map(r => r.user_id));
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/project-members', async (req, res) => {
    const { project_id, user_ids } = req.body;
    try {
        const pool = await poolPromise;
        const transaction = new sql.Transaction(pool);
        await transaction.begin();
        const request = new sql.Request(transaction);
        await request.input('pid', sql.Int, project_id).query('DELETE FROM ProjectMembers WHERE project_id = @pid');
        for (let uid of user_ids) {
            const insertReq = new sql.Request(transaction);
            await insertReq.input('pid', sql.Int, project_id).input('uid', sql.Int, uid)
                .query('INSERT INTO ProjectMembers (project_id, user_id) VALUES (@pid, @uid)');
        }
        await transaction.commit();
        res.json({ success: true });
    } catch (err) { res.status(500).send(err.message); }
});

// --- 8. 兜底路由 (SPA 刷新支持) ---
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// --- 9. 启动服务 ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});