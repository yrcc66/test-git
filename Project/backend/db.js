const sql = require('mssql');

const config = {
    user: 'sa', // 你的数据库用户名
    password: '123456', // 你的数据库密码
    server: 'localhost',
    database: 'ProjectMgmtDB',
    options: {
        encrypt: false, 
        trustServerCertificate: true
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to SQL Server');
        return pool;
    })
    .catch(err => console.log('Database Connection Failed! ', err));

module.exports = { sql, poolPromise };