import connection from "../config/connectDB";
import jwt from 'jsonwebtoken'
import md5 from "md5";
import e from "express";
import 'dotenv/config';

let timeNow = Date.now();

const randomString = (length) => {
    var result = '';
    var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() *
            charactersLength));
    }
    return result;
}


const randomNumber = (min, max) => {
    return String(Math.floor(Math.random() * (max - min + 1)) + min);
}

const isNumber = (params) => {
    let pattern = /^[0-9]*\d$/;
    return pattern.test(params);
}

const ipAddress = (req) => {
    let ip = '';
    if (req.headers['x-forwarded-for']) {
        ip = req.headers['x-forwarded-for'].split(",")[0];
    } else if (req.connection && req.connection.remoteAddress) {
        ip = req.connection.remoteAddress;
    } else {
        ip = req.ip;
    }
    return ip;
}

const timeCreate = () => {
    const d = new Date();
    const time = d.getTime();
    return time;
}

const loginPage = async(req, res) => {
    return res.render("account/login.ejs");
}

const registerPage = async(req, res) => {
    return res.render("account/register.ejs");
}

const forgotPage = async(req, res) => {
    return res.render("account/forgot.ejs"); 
}

const login = async(req, res) => {
    let { username, pwd } = req.body;

    if (!username || !pwd) {
        return res.status(200).json({
            message: 'Please enter phone number and password',
            status: false
        });
    }

    try {
        const [rows] = await connection.query('SELECT * FROM users WHERE (phone = ? OR email = ?) AND password = ? ', [username, username, md5(pwd)]);
        if (rows.length == 1) {
            if (rows[0].status == 1) {
                const { password, money, ip, veri, ip_address, status, time, ...others } = rows[0];
                const accessToken = jwt.sign({
                    user: {...others },
                    timeNow: Date.now()
                }, process.env.JWT_ACCESS_TOKEN || 'wingo_club_default_jwt_secret', { expiresIn: "30d" });
                const authHash = md5(accessToken);
                await connection.execute('UPDATE `users` SET `token` = ? WHERE `id` = ? ', [authHash, rows[0].id]);
                const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
                const cookieFlags = isHttps
                    ? 'Path=/; Max-Age=2592000; SameSite=None; Secure; Partitioned'
                    : 'Path=/; Max-Age=2592000; SameSite=Lax';
                res.append('Set-Cookie', `token=${encodeURIComponent(accessToken)}; ${cookieFlags}`);
                res.append('Set-Cookie', `auth=${encodeURIComponent(authHash)}; ${cookieFlags}`);
                return res.status(200).json({
                    message: 'Login Success',
                    status: true,
                    token: accessToken,
                    value: authHash
                }); 
            } else {
                return res.status(200).json({
                    message: 'Account is locked',
                    status: false
                });
            }
        } else {
            return res.status(200).json({
                message: 'Incorrect phone number or password',
                status: false
            });
        }
    } catch (error) {
        if (error) console.log(error);
        return res.status(200).json({
            message: 'Login failed. Please try again.',
            status: false
        });
    }

}

const register = async(req, res) => {
    let { username, pwd, invitecode } = req.body;
    username = (username || '').trim();
    pwd = (pwd || '').trim();
    invitecode = (invitecode || '').trim();
    let id_user = randomNumber(10000, 99999);
    let otp2 = randomNumber(100000, 999999);
    let name_user = "Member" + randomNumber(10000, 99999);
    let code = randomString(5) + randomNumber(10000, 99999);
    let ip = ipAddress(req);
    let time = timeCreate();

    if (!username || !pwd) {
        return res.status(200).json({
            message: 'Please enter mobile number and password',
            status: false
        });
    }

    if (username.length < 9 || username.length > 10 || !isNumber(username)) {
        return res.status(200).json({
            message: 'Please enter a valid 10-digit mobile number',
            status: false
        });
    }

    if (pwd.length < 4) {
        return res.status(200).json({
            message: 'Password must be at least 4 characters',
            status: false
        });
    }

    try {
        const [check_u] = await connection.query('SELECT * FROM users WHERE phone = ?', [username]);

        if (check_u.length >= 1) {
            return res.status(200).json({
                message: 'This number is already registered! Please login.',
                status: false
            });
        }

        let appliedInvite = '';
        let ctv = '';
        if (invitecode) {
            const [check_i] = await connection.query('SELECT * FROM users WHERE code = ? ', [invitecode]);
            if (check_i.length == 1) {
                appliedInvite = invitecode;
                ctv = check_i[0].level == 2 ? check_i[0].phone : check_i[0].ctv;
            }
        }

        const sql = "INSERT INTO users SET id_user = ?,phone = ?,name_user = ?,password = ?,money = ?,code = ?,invite = ?,ctv = ?,veri = ?,otp = ?,ip_address = ?,status = ?,time = ?";
        await connection.execute(sql, [id_user, username, name_user, md5(pwd), 0, code, appliedInvite, ctv, 1, otp2, ip, 1, time]);
        try {
            await connection.execute('INSERT INTO point_list SET phone = ?', [username]);
        } catch (e) {}

        const [newRows] = await connection.query('SELECT * FROM users WHERE phone = ?', [username]);
        const userRecord = newRows[0];

        if (userRecord) {
            const { password, money, ip: _ip, veri, ip_address, status, time: _t, ...others } = userRecord;
            const accessToken = jwt.sign({
                user: {...others },
                timeNow: Date.now()
            }, process.env.JWT_ACCESS_TOKEN || 'wingo_club_default_jwt_secret', { expiresIn: "30d" });
            const authHash = md5(accessToken);
            await connection.execute('UPDATE `users` SET `token` = ? WHERE `id` = ? ', [authHash, userRecord.id]);
            const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').includes('https');
            const cookieFlags = isHttps
                ? 'Path=/; Max-Age=2592000; SameSite=None; Secure; Partitioned'
                : 'Path=/; Max-Age=2592000; SameSite=Lax';
            res.append('Set-Cookie', `token=${encodeURIComponent(accessToken)}; ${cookieFlags}`);
            res.append('Set-Cookie', `auth=${encodeURIComponent(authHash)}; ${cookieFlags}`);
            return res.status(200).json({
                message: 'Registration successful!',
                status: true,
                token: accessToken,
                value: authHash
            });
        }

        return res.status(200).json({
            message: 'Registration successful!',
            status: true
        });
    } catch (error) {
        if (error) console.log(error);
        return res.status(200).json({
            message: 'Registration failed. Please try again.',
            status: false
        });
    }

}

const verifyCode = async(req, res) => {
    let phone = req.body.phone;
    let now = new Date().getTime();
    let timeEnd = (+new Date) + 1000 * (60 * 2 + 0) + 500;
    let otp = randomNumber(100000, 999999);

    if (phone.length < 9 || phone.length > 10 || !isNumber(phone)) {
        return res.status(200).json({
            message: 'phone error',
            status: false
        });
    }

    const [rows] = await connection.query('SELECT * FROM users WHERE `phone` = ?', [phone]);
    if (rows.length == 0) {
        await connection.execute("INSERT INTO users SET phone = ?, otp = ?, veri = 0, time_otp = ? ", [phone, otp, timeEnd]);
        return res.status(200).json({
            message: 'OTP sent successfully',
            status: true,
            timeStamp: timeNow,
            timeEnd: timeEnd,
        });
    } else {
        let user = rows[0];
        if ((user.time_otp || 0) - now <= 0) {
            await connection.execute("UPDATE users SET otp = ?, time_otp = ? WHERE phone = ? ", [otp, timeEnd, phone]);
            return res.status(200).json({
                message: 'OTP sent successfully',
                status: true,
                timeStamp: timeNow,
                timeEnd: timeEnd,
            });
        } else {
            return res.status(200).json({
                message: 'Please wait before requesting another OTP',
                status: false,
                timeStamp: timeNow,
            });
        }
    }
    
} 

const verifyCodePass = async(req, res) => {
    let phone = req.body.phone;
    let now = new Date().getTime();
    let timeEnd = (+new Date) + 1000 * (60 * 2 + 0) + 500;
    let otp = randomNumber(100000, 999999);

    if (phone.length < 9 || phone.length > 10 || !isNumber(phone)) {
        return res.status(200).json({
            message: 'phone error',
            status: false
        });
    }

    const [rows] = await connection.query('SELECT * FROM users WHERE `phone` = ? AND veri = 1', [phone]);
    if (rows.length == 0) {
        return res.status(200).json({
            message: 'Account does not exist',
            status: false,
            timeStamp: timeNow,
        });
    } else {
        let user = rows[0];
        if ((user.time_otp || 0) - now <= 0) {
            await connection.execute("UPDATE users SET otp = ?, time_otp = ? WHERE phone = ? ", [otp, timeEnd, phone]);
            return res.status(200).json({
                message: 'OTP sent successfully',
                status: true,
                timeStamp: timeNow,
                timeEnd: timeEnd,
            });
        } else {
            return res.status(200).json({
                message: 'Please wait before requesting another OTP',
                status: false,
                timeStamp: timeNow,
            });
        }
    }
    
}

const forGotPassword = async(req, res) => {
    let username = req.body.username;
    let otp = req.body.otp;
    let pwd = req.body.pwd;
    let now = new Date().getTime();
    let timeEnd = (+new Date) + 1000 * (60 * 2 + 0) + 500; 
    let otp2 = randomNumber(100000, 999999);

    if (username.length < 9 || username.length > 10 || !isNumber(username)) {
        return res.status(200).json({
            message: 'Please enter a valid 10-digit phone number',
            status: false
        });
    }

    const [rows] = await connection.query('SELECT * FROM users WHERE `phone` = ? AND veri = 1', [username]);
    if (rows.length == 0) {
        return res.status(200).json({
            message: 'Account does not exist',
            status: false,
            timeStamp: timeNow,
        });
    } else {
        let user = rows[0];
        if (user.time_otp - now > 0) {
            if (user.otp == otp) {
                await connection.execute("UPDATE users SET password = ?, otp = ?, time_otp = ? WHERE phone = ? ", [md5(pwd), otp2, timeEnd, username]);
                return res.status(200).json({
                    message: 'Password changed successfully',
                    status: true,
                    timeStamp: timeNow,
                    timeEnd: timeEnd,
                });
            } else {
                return res.status(200).json({
                    message: 'Incorrect OTP code',
                    status: false,
                    timeStamp: timeNow,
                });
            }
        } else {
            return res.status(200).json({
                message: 'OTP code has expired',
                status: false,
                timeStamp: timeNow,
            });
        }
    }
    
}




export default {
    login,
    register,
    loginPage,
    registerPage,
    forgotPage,
    verifyCode,
    verifyCodePass,
    forGotPassword
}