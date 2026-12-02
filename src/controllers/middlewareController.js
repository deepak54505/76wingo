import connection from '../config/connectDB';

const middlewareController = async(req, res, next) => {
    const auth = req.cookies.auth;
    if (!auth) return res.redirect("/login");
    try {
        const [rows] = await connection.execute('SELECT `token`, `status` FROM `users` WHERE `token` = ? AND `veri` = 1', [auth]);
        if (!rows || rows.length === 0) {
            return res.redirect("/login");
        }
        if (auth == rows[0].token && String(rows[0].status) === '1') {
            next();
        } else {
            return res.redirect("/login");
        }
    } catch (error) {
        return res.redirect("/login");
    }
}

export default middlewareController;