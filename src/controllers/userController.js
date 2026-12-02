import connection from "../config/connectDB";
import jwt from 'jsonwebtoken'
import md5 from "md5";
import 'dotenv/config';

let timeNow = Date.now();

const randomNumber = (min, max) => {
    return String(Math.floor(Math.random() * (max - min + 1)) + min);
}
const verifyCode = async(req, res) => {
    let auth = req.cookies.auth;
    let now = new Date().getTime();
    let timeEnd = (+new Date) + 1000 * (60 * 2 + 0) + 500; 
    let otp = randomNumber(100000, 999999);

    const [rows] = await connection.query('SELECT * FROM users WHERE `token` = ? ', [auth]);
    if (!rows || rows.length === 0) {
        return res.status(200).json({
            message: 'Account does not exist',
            status: false,
            timeStamp: timeNow,
        });
    }
    let user = rows[0];
    if ((user.time_otp || 0) - now <= 0) {
        await connection.execute("UPDATE users SET otp = ?, time_otp = ? WHERE phone = ? ", [otp, timeEnd, user.phone]);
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

const userInfo = async(req, res) => {
    let auth = req.cookies.auth;

    if (!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    const [rows] = await connection.query('SELECT * FROM users WHERE `token` = ? ', [auth]);

    if (!rows || rows.length === 0) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    const [recharge] = await connection.query('SELECT * FROM recharge WHERE `phone` = ? AND status = 1', [rows[0].phone]);
    let totalRecharge = 0;
    recharge.forEach((data) => {
        totalRecharge += data.money;
    });
    const [withdraw] = await connection.query('SELECT * FROM withdraw WHERE `phone` = ? AND status = 1', [rows[0].phone]);
    let totalWithdraw = 0;
    withdraw.forEach((data) => {
        totalWithdraw += data.money;
    });

    const { id, password, ip, veri, ip_address, status, time, token, ...others } = rows[0];
    return res.status(200).json({
        message: 'Success',
        status: true,
        data: {
            code: others.code,
            id_user: others.id_user,
            name_user: others.name_user,
            phone_user: others.phone,
            money_user: others.money,
        },
        totalRecharge: totalRecharge,
        totalWithdraw: totalWithdraw,
        timeStamp: timeNow,
    });

}

const changeUser = async(req, res) => {
    let auth = req.cookies.auth;
    let name = req.body.name;
    let type = req.body.type;

    const [rows] = await connection.query('SELECT * FROM users WHERE `token` = ? ', [auth]);
    if(!rows || !type || !name) return res.status(200).json({
        message: 'Failed',
        status: false,
        timeStamp: timeNow,
    });;
    switch (type) {
        case 'editname':
            await connection.query('UPDATE users SET name_user = ? WHERE `token` = ? ', [name, auth]);
            return res.status(200).json({
                message: 'Sửa đổi tên đăng nhập thành công',
                status: true,
                timeStamp: timeNow,
            });
            break;
    
        default:
            return res.status(200).json({
                message: 'Failed',
                status: false,
                timeStamp: timeNow,
            });
            break;
    }

}

const changePassword = async(req, res) => {
    let auth = req.cookies.auth;
    let password = req.body.password;
    let newPassWord = req.body.newPassWord;
    // let otp = req.body.otp;

    if(!password || !newPassWord) return res.status(200).json({
        message: 'Failed',
        status: false,
        timeStamp: timeNow,
    });;
    const [rows] = await connection.query('SELECT * FROM users WHERE `token` = ? AND `password` = ? ', [auth, md5(password)]);
    if(rows.length == 0) return res.status(200).json({
        message: 'Mật khẩu không chính xác',
        status: false,
        timeStamp: timeNow,
    });;

    // let getTimeEnd = Number(rows[0].time_otp);
    // let tet = new Date(getTimeEnd).getTime();
    // var now = new Date().getTime();
    // var timeRest = tet - now;
    // if (timeRest <= 0) {
    //     return res.status(200).json({
    //         message: 'Mã OTP đã hết hiệu lực',
    //         status: false,
    //         timeStamp: timeNow,
    //     });
    // }

    // const [check_otp] = await connection.query('SELECT * FROM users WHERE `token` = ? AND `password` = ? AND otp = ? ', [auth, md5(password), otp]);
    // if(check_otp.length == 0) return res.status(200).json({
    //     message: 'Mã OTP không chính xác',
    //     status: false,
    //     timeStamp: timeNow,
    // });;
    
    await connection.query('UPDATE users SET otp = ?, password = ? WHERE `token` = ? ', [randomNumber(100000, 999999), md5(newPassWord), auth]);
    return res.status(200).json({
        message: 'Sửa đổi mật khẩu thành công',
        status: true,
        timeStamp: timeNow,
    });

}

const checkInHandling = async(req, res) => {
    let auth = req.cookies.auth;
    let data = req.body.data;

    if (!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    const [rows] = await connection.query('SELECT * FROM users WHERE `token` = ? ', [auth]);
    if (!rows || rows.length === 0) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    const user = rows[0];
    let [point_lists] = await connection.query('SELECT * FROM point_list WHERE `phone` = ? ', [user.phone]);
    if (!point_lists || point_lists.length === 0) {
        await connection.execute('INSERT INTO point_list SET phone = ?, level = 2', [user.phone]);
        [point_lists] = await connection.query('SELECT * FROM point_list WHERE `phone` = ? ', [user.phone]);
    }

    if (!data) {
        return res.status(200).json({
            message: 'Success',
            datas: point_lists,
            status: true,
            timeStamp: timeNow,
        });
    }

    const day = Number(data);
    const tierTargets = {
        1: 100,
        2: 500,
        3: 1000,
        4: 2000,
        5: 5000,
        6: 10000,
        7: 20000,
    };
    const defaultRewards = {
        1: 10,
        2: 20,
        3: 50,
        4: 100,
        5: 200,
        6: 500,
        7: 1000,
    };
    if (!tierTargets[day]) {
        return res.status(200).json({
            message: 'Invalid attendance day',
            status: false,
            timeStamp: timeNow,
        });
    }

    const [approvedRecharges] = await connection.query('SELECT SUM(`money`) as total FROM recharge WHERE `phone` = ? AND status = 1', [user.phone]);
    const totalRecharged = Number((approvedRecharges[0] && approvedRecharges[0].total) || 0);

    if (totalRecharged <= 0) {
        return res.status(200).json({
            message: 'Please recharge first',
            status: false,
            timeStamp: timeNow,
        });
    }

    const point_list = point_lists[0];
    const col = `total${day}`;
    const rewardVal = Number(point_list[col] !== undefined ? point_list[col] : defaultRewards[day]);

    if (rewardVal === 0) {
        return res.status(200).json({
            message: 'You have already claimed this reward',
            status: false,
            timeStamp: timeNow,
        });
    }

    const requiredRecharge = tierTargets[day];
    if (totalRecharged < requiredRecharge) {
        return res.status(200).json({
            message: 'Please recharge first',
            status: false,
            timeStamp: timeNow,
        });
    }

    await connection.query('UPDATE users SET money = money + ? WHERE phone = ? ', [rewardVal, user.phone]);
    await connection.query(`UPDATE point_list SET ${col} = ? WHERE phone = ? `, [0, user.phone]);
    return res.status(200).json({
        message: `Claimed ₹${rewardVal}.00 INR successfully`,
        status: true,
        timeStamp: timeNow,
    });
}

function formateT(params) {
    let result = (params < 10) ? "0" + params : params;
    return result;
}

function timerJoin(params = '') {
    let date = '';
    if (params) {
      date = new Date(Number(params));
    } else {
      date = Date.now();
      date = new Date(Number(date));
    }
    let years = formateT(date.getFullYear());
    let months = formateT(date.getMonth() + 1);
    let days = formateT(date.getDate());
    let weeks = formateT(date.getDay());
  
    let hours = formateT(date.getHours());
    let minutes = formateT(date.getMinutes());
    let seconds = formateT(date.getSeconds());
    // return years + '-' + months + '-' + days + ' ' + hours + '-' + minutes + '-' + seconds;
    return years + " - " + months + " - " + days;
  }

const promotion = async(req, res) => {
    let auth = req.cookies.auth;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        }) 
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite`, `roses_f`, `roses_f1`, `roses_today` FROM users WHERE `token` = ? ', [auth]);
    const [level] = await connection.query('SELECT * FROM level');
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    let userInfo = user[0];
    // cấp dưới trực tiếp all
    const [f1s] = await connection.query('SELECT `phone`, `code`,`invite`, `time` FROM users WHERE `invite` = ? ', [userInfo.code]);

    // cấp dưới trực tiếp hôm nay 
    let f1_today = 0;
    for (let i = 0; i < f1s.length; i++) {
        const f1_time = f1s[i].time; // Mã giới thiệu f1
        let check = (timerJoin(f1_time) == timerJoin()) ? true : false;
        if(check) {
            f1_today += 1;
        }
    }

    // tất cả cấp dưới hôm nay 
    let f_all_today = 0;
    for (let i = 0; i < f1s.length; i++) {
        const f1_code = f1s[i].code; // Mã giới thiệu f1
        const f1_time = f1s[i].time; // time f1
        let check_f1 = (timerJoin(f1_time) == timerJoin()) ? true : false;
        if(check_f1) f_all_today += 1;
        // tổng f1 mời đc hôm nay
        const [f2s] = await connection.query('SELECT `phone`, `code`,`invite`, `time` FROM users WHERE `invite` = ? ', [f1_code]);
        for (let i = 0; i < f2s.length; i++) {
            const f2_code = f2s[i].code; // Mã giới thiệu f2
            const f2_time = f2s[i].time; // time f2
            let check_f2 = (timerJoin(f2_time) == timerJoin()) ? true : false;
            if(check_f2) f_all_today += 1;
            // tổng f2 mời đc hôm nay
            const [f3s] = await connection.query('SELECT `phone`, `code`,`invite`, `time` FROM users WHERE `invite` = ? ', [f2_code]);
            for (let i = 0; i < f3s.length; i++) {
                const f3_code = f3s[i].code; // Mã giới thiệu f3
                const f3_time = f3s[i].time; // time f3
                let check_f3 = (timerJoin(f3_time) == timerJoin()) ? true : false;
                if(check_f3) f_all_today += 1;
                const [f4s] = await connection.query('SELECT `phone`, `code`,`invite`, `time` FROM users WHERE `invite` = ? ', [f3_code]);
                // tổng f3 mời đc hôm nay
                for (let i = 0; i < f4s.length; i++) {
                    const f4_code = f4s[i].code; // Mã giới thiệu f4
                    const f4_time = f4s[i].time; // time f4
                    let check_f4 = (timerJoin(f4_time) == timerJoin()) ? true : false;
                    if(check_f4) f_all_today += 1;
                    // tổng f3 mời đc hôm nay
                }
            }
        }
    }
    
    // Tổng số f2
    let f2 = 0;
    for (let i = 0; i < f1s.length; i++) {
        const f1_code = f1s[i].code; // Mã giới thiệu f1
        const [f2s] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `invite` = ? ', [f1_code]);
        f2 += f2s.length;
    }
    
    // Tổng số f3
    let f3 = 0;
    for (let i = 0; i < f1s.length; i++) {
        const f1_code = f1s[i].code; // Mã giới thiệu f1
        const [f2s] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `invite` = ? ', [f1_code]);
        for (let i = 0; i < f2s.length; i++) {
            const f2_code = f2s[i].code;
            const [f3s] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `invite` = ? ', [f2_code]);
            if(f3s.length > 0) f3 += f3s.length;
        }
    }
    
    // Tổng số f4
    let f4 = 0;
    for (let i = 0; i < f1s.length; i++) {
        const f1_code = f1s[i].code; // Mã giới thiệu f1
        const [f2s] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `invite` = ? ', [f1_code]);
        for (let i = 0; i < f2s.length; i++) {
            const f2_code = f2s[i].code;
            const [f3s] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `invite` = ? ', [f2_code]);
            for (let i = 0; i < f3s.length; i++) {
                const f3_code = f3s[i].code;
                const [f4s] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `invite` = ? ', [f3_code]);
                if(f4s.length > 0) f4 += f4s.length;
            }
        }
    }
    
    return res.status(200).json({
        message: 'Nhận thành công',
        level: level,
        info: user,
        status: true,
        invite: {
            f1: f1s.length,
            total_f: f1s.length + f2 + f3 + f4,
            f1_today: f1_today,
            f_all_today: f_all_today,
            roses_f1: userInfo.roses_f1,
            roses_f: userInfo.roses_f,
            roses_all: userInfo.roses_f + userInfo.roses_f1,
            roses_today: userInfo.roses_today,
        },
        timeStamp: timeNow,
    });

}

const myTeam = async(req, res) => {
    let auth = req.cookies.auth;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    const [level] = await connection.query('SELECT * FROM level');
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    return res.status(200).json({
        message: 'Nhận thành công',
        level: level,
        info: user,
        status: true,
        timeStamp: timeNow,
    });

}

const listMyTeam = async(req, res) => {
    let auth = req.cookies.auth;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    let userInfo = user[0];
    const [f1] = await connection.query('SELECT `id_user`, `name_user`,`status`, `time` FROM users WHERE `invite` = ? ORDER BY id DESC', [userInfo.code]);
    const [mem] = await connection.query('SELECT `id_user`, `phone`, `time` FROM users WHERE `invite` = ? ORDER BY id DESC LIMIT 100', [userInfo.code]);
    const [total_roses] = await connection.query('SELECT `f1`, `time` FROM roses WHERE `invite` = ? ORDER BY id DESC LIMIT 100', [userInfo.code]);

    let newMem = [];
    mem.map((data) => {
        let objectMem = {
            id_user: data.id_user,
            phone: '84' + data.phone.slice(0, 1) + '****' + String(data.phone.slice(-4)),
            time: data.time,
        };

        return newMem.push(objectMem);
    });
    return res.status(200).json({
        message: 'Nhận thành công',
        f1: f1,
        mem: newMem,
        total_roses: total_roses,
        status: true,
        timeStamp: timeNow,
    });

}

const recharge = async(req, res) => {
    let auth = req.cookies.auth;
    let money = Number(req.body.money);
    let type = req.body.type;
    let typeid = req.body.typeid;

    if (!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }

    if (type != 'cancel') {
        if (type !== 'bank' && type !== 'upi') {
            return res.status(200).json({
                message: 'Service Unavailable',
                status: false,
                timeStamp: timeNow,
            });
        }
        if (!money || isNaN(money) || money < 20 || money > 10000000000) {
            return res.status(200).json({
                message: 'Deposit amount range: 20 ~ 10000000000',
                status: false,
                timeStamp: timeNow,
            });
        }
    }

    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    if (!user || user.length === 0) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    let userInfo = user[0];

    if (type == 'cancel') {
        await connection.query('UPDATE recharge SET status = 2 WHERE phone = ? AND id_order = ? AND status = ? ', [userInfo.phone, typeid, 0]);
        return res.status(200).json({
            message: 'Order cancelled successfully',
            status: true,
            timeStamp: timeNow,
        });
    }

    // Cancel any previous unpaid draft (no UTR yet) so each new attempt rotates to the next Bank/QR
    const [existingPending] = await connection.query('SELECT * FROM recharge WHERE phone = ? AND status = ? ORDER BY id DESC', [userInfo.phone, 0]);
    for (const draft of existingPending) {
        if (!draft.transaction_id || draft.transaction_id === '0' || draft.transaction_id === 'NULL') {
            await connection.query('UPDATE recharge SET status = 2 WHERE id = ?', [draft.id]);
        }
    }

    const [accounts] = await connection.query('SELECT * FROM bank_recharge WHERE type = ? ORDER BY id ASC', [type]);
    const [lastOrder] = await connection.query('SELECT id, account_index FROM recharge WHERE type = ? ORDER BY id DESC LIMIT 1', [type]);
    let accountIndex = 0;
    if (accounts.length > 0) {
        if (lastOrder.length > 0 && lastOrder[0].account_index !== undefined && lastOrder[0].account_index !== null) {
            accountIndex = (Number(lastOrder[0].account_index) + 1) % accounts.length;
        }
    }
    const assignedBank = accounts[accountIndex] || null;

    let time = new Date().getTime();
    const date = new Date();
    function formateT(params) {
        let result = (params < 10) ? "0" + params : params;
        return result;
    }
    function timerJoin(params = '') {
        let dateObj = params ? new Date(Number(params)) : new Date();
        let years = formateT(dateObj.getFullYear());
        let months = formateT(dateObj.getMonth() + 1);
        let days = formateT(dateObj.getDate());
        return years + '-' + months + '-' + days;
    }
    let checkTime = timerJoin(time);
    let id_time = date.getUTCFullYear() + '' + (date.getUTCMonth() + 1) + '' + date.getUTCDate();
    let id_order = Math.floor(Math.random() * (99999999999999 - 10000000000000 + 1)) + 10000000000000;
    let client_transaction_id = id_time + id_order;

    const sql = `INSERT INTO recharge SET 
    id_order = ?,
    transaction_id = ?,
    phone = ?,
    money = ?,
    type = ?,
    account_index = ?,
    bank_id = ?,
    status = ?,
    today = ?,
    url = ?,
    time = ?`;
    await connection.execute(sql, [
        client_transaction_id,
        '',
        userInfo.phone,
        money,
        type,
        accountIndex,
        assignedBank ? assignedBank.id : 0,
        0,
        checkTime,
        '',
        time
    ]);
    const [created] = await connection.query('SELECT * FROM recharge WHERE id_order = ? LIMIT 1', [client_transaction_id]);
    return res.status(200).json({
        message: 'Order created successfully. Please pay and submit UTR.',
        datas: created[0],
        assignedBank: assignedBank,
        status: true,
        timeStamp: timeNow,
    });
}

const submitUtr = async(req, res) => {
    let auth = req.cookies.auth;
    let id_order = (req.body.id_order || '').toString().trim();
    let utr = (req.body.utr || '').toString().trim();

    if (!auth) {
        return res.status(200).json({
            message: 'Unauthorized',
            status: false,
            timeStamp: timeNow,
        });
    }
    if (!utr || !/^[A-Za-z0-9]{6,32}$/.test(utr)) {
        return res.status(200).json({
            message: 'Please enter a valid UTR / Reference number (6-32 characters)',
            status: false,
            timeStamp: timeNow,
        });
    }

    const [user] = await connection.query('SELECT `phone` FROM users WHERE `token` = ? ', [auth]);
    if (!user || user.length === 0) {
        return res.status(200).json({
            message: 'User not found',
            status: false,
            timeStamp: timeNow,
        });
    }
    const phone = user[0].phone;

    const [dupUtr] = await connection.query('SELECT id, id_order FROM recharge WHERE transaction_id = ? AND status != 2', [utr]);
    if (dupUtr.length > 0 && dupUtr[0].id_order !== id_order) {
        return res.status(200).json({
            message: 'This UTR has already been submitted for another order',
            status: false,
            timeStamp: timeNow,
        });
    }

    const [pending] = await connection.query('SELECT * FROM recharge WHERE phone = ? AND id_order = ? AND status = 0', [phone, id_order]);
    if (pending.length === 0) {
        return res.status(200).json({
            message: 'Pending order not found',
            status: false,
            timeStamp: timeNow,
        });
    }

    await connection.execute('UPDATE recharge SET transaction_id = ?, url = ? WHERE id_order = ? AND phone = ? AND status = 0', [utr, 'utr_submitted', id_order, phone]);
    return res.status(200).json({
        message: 'UTR submitted successfully! Waiting for verification.',
        utr: utr,
        status: true,
        timeStamp: timeNow,
    });
}

const addBank = async(req, res) => {
    let auth = req.cookies.auth;
    let method_type = ((req.body.method_type || 'bank') + '').trim().toLowerCase() === 'upi' ? 'upi' : 'bank';
    let name_bank = (req.body.name_bank || (method_type === 'upi' ? 'UPI' : '')).trim();
    let name_user = (req.body.name_user || '').trim();
    let stk = (req.body.stk || req.body.upi_id || '').trim();
    let tp = (req.body.tp || req.body.ifsc || (method_type === 'upi' ? 'UPI' : '')).trim();
    let email = (req.body.email || 'user@wingoclub.in').trim();
    let sdt = (req.body.sdt || '').trim();
    let tinh = (req.body.tinh || 'India').trim();
    let chi_nhanh = (req.body.chi_nhanh || method_type).trim();

    if (!auth) {
        return res.status(200).json({
            message: 'Unauthorized',
            status: false,
            timeStamp: timeNow,
        });
    }

    if (method_type === 'upi') {
        if (!name_user || !stk || !sdt) {
            return res.status(200).json({
                message: 'Please enter Full Name, Mobile Number, and UPI ID',
                status: false,
                timeStamp: timeNow,
            });
        }
        if (!stk.includes('@')) {
            return res.status(200).json({
                message: 'Please enter a valid UPI ID (e.g. name@ybl)',
                status: false,
                timeStamp: timeNow,
            });
        }
        name_bank = 'UPI';
        tp = 'UPI';
    } else {
        if (!name_bank || !name_user || !stk || !tp) {
            return res.status(200).json({
                message: 'Please fill Bank Name, Account Holder, Account Number, and IFSC Code',
                status: false,
                timeStamp: timeNow,
            });
        }
    }

    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    if (!user || user.length === 0) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    let userInfo = user[0];
    if (!sdt) sdt = userInfo.phone;

    const [dupStk] = await connection.query('SELECT * FROM user_bank WHERE stk = ? AND phone != ?', [stk, userInfo.phone]);
    if (dupStk.length > 0) {
        return res.status(200).json({
            message: method_type === 'upi' ? 'This UPI ID is already registered' : 'This account number is already registered',
            status: false,
            timeStamp: timeNow,
        });
    }

    const [existingRows] = await connection.query('SELECT * FROM user_bank WHERE phone = ?', [userInfo.phone]);
    const existingForType = existingRows.find(r => (r.chi_nhanh === 'upi' || r.name_bank === 'UPI' ? 'upi' : 'bank') === method_type);
    let time = new Date().getTime();

    if (existingForType) {
        await connection.execute(
            'UPDATE user_bank SET name_bank = ?, name_user = ?, stk = ?, tp = ?, sdt = ?, chi_nhanh = ?, time = ? WHERE id = ? AND phone = ?',
            [name_bank, name_user, stk, tp, sdt, method_type, time, existingForType.id, userInfo.phone]
        );
        return res.status(200).json({
            message: method_type === 'upi' ? 'UPI ID updated successfully' : 'Bank account updated successfully',
            status: true,
            timeStamp: timeNow,
        });
    }

    const sql = `INSERT INTO user_bank SET 
    phone = ?,
    name_bank = ?,
    name_user = ?,
    stk = ?,
    tp = ?,
    email = ?,
    sdt = ?,
    tinh = ?,
    chi_nhanh = ?,
    time = ?`;
    await connection.execute(sql, [userInfo.phone, name_bank, name_user, stk, tp, email, sdt, tinh, method_type, time]);
    return res.status(200).json({
        message: method_type === 'upi' ? 'UPI ID linked successfully' : 'Bank account linked successfully',
        status: true,
        timeStamp: timeNow,
    });
}

const infoUserBank = async(req, res) => {
    let auth = req.cookies.auth;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite`, `money` FROM users WHERE `token` = ? ', [auth]);
    let userInfo = user[0];
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    function formateT(params) {
        let result = (params < 10) ? "0" + params : params;
        return result;
    }
    
    function timerJoin(params = '') {
        let date = '';
        if (params) {
            date = new Date(Number(params));
        } else {
            date = new Date();
        }
        let years = formateT(date.getFullYear());
        let months = formateT(date.getMonth() + 1);
        let days = formateT(date.getDate());
        return years + '-' + months + '-' + days;
    }
    let date = new Date().getTime();
    let checkTime = timerJoin(date);
    const [recharge] = await connection.query('SELECT * FROM recharge WHERE phone = ? AND today = ? AND status = 1 ', [userInfo.phone, checkTime]); 
    const [minutes_1] = await connection.query('SELECT * FROM minutes_1 WHERE phone = ? AND today = ? ', [userInfo.phone, checkTime]); 
    let total = 0;
    recharge.forEach((data) => {
        total += data.money;
    });
    let total2 = 0;
    minutes_1.forEach((data) => {
        total2 += data.money;
    });

    let result = 0;
    if(total - total2 > 0) result = total - total2;

    const [userBank] = await connection.query('SELECT * FROM user_bank WHERE phone = ? ', [userInfo.phone]); 
    return res.status(200).json({
        message: 'Nhận thành công',
        datas: userBank,
        userInfo: user,
        result: result,
        status: true,
        timeStamp: timeNow,
    });
}

const withdrawal3 = async(req, res) => {
    let auth = req.cookies.auth;
    let money = Number(req.body.money);
    let password = req.body.password;
    let bank_id = Number(req.body.bank_id || 0);
    let method_type = ((req.body.method_type || '') + '').trim().toLowerCase();
    if(!auth || !money || isNaN(money) || !password || money < 20) {
        return res.status(200).json({
            message: 'Minimum withdrawal amount is 20 INR',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite`, `money` FROM users WHERE `token` = ? AND password = ?', [auth, md5(password)]);

    if(!user || user.length == 0) {
        return res.status(200).json({
            message: 'Incorrect password',
            status: false,
            timeStamp: timeNow,
        });
    };
    let userInfo = user[0];
    const date = new Date();
    let id_time = date.getUTCFullYear() + '' + (date.getUTCMonth() + 1) + '' + date.getUTCDate();
    let id_order = Math.floor(Math.random() * (99999999999999 - 10000000000000 + 1) ) + 10000000000000;

    function formateT(params) {
        let result = (params < 10) ? "0" + params : params;
        return result;
    }
    
    function timerJoin(params = '') {
        let dateObj = params ? new Date(Number(params)) : new Date();
        let years = formateT(dateObj.getFullYear());
        let months = formateT(dateObj.getMonth() + 1);
        let days = formateT(dateObj.getDate());
        return years + '-' + months + '-' + days;
    }
    let dates = new Date().getTime();
    let checkTime = timerJoin(dates);
    const [recharge] = await connection.query('SELECT * FROM recharge WHERE phone = ? AND today = ? AND status = 1 ', [userInfo.phone, checkTime]); 
    const [minutes_1] = await connection.query('SELECT * FROM minutes_1 WHERE phone = ? AND today = ? ', [userInfo.phone, checkTime]); 
    let total = 0;
    recharge.forEach((data) => {
        total += Number(data.money) || 0;
    });
    let total2 = 0;
    minutes_1.forEach((data) => {
        total2 += Number(data.money) || 0;
    });

    let result = 0;
    if(total - total2 > 0) result = total - total2;
    
    const [user_bank] = await connection.query('SELECT * FROM user_bank WHERE `phone` = ?', [userInfo.phone]);
    const [withdraw] = await connection.query('SELECT * FROM withdraw WHERE `phone` = ? AND today = ?', [userInfo.phone, checkTime]);
    if (user_bank.length != 0) {
        let infoBank = user_bank[0];
        if (bank_id) {
            const byId = user_bank.find(b => Number(b.id) === bank_id);
            if (byId) infoBank = byId;
        } else if (method_type === 'upi' || method_type === 'bank') {
            const byType = user_bank.find(b => (b.chi_nhanh === 'upi' || b.name_bank === 'UPI' ? 'upi' : 'bank') === method_type);
            if (byType) {
                infoBank = byType;
            } else {
                return res.status(200).json({
                    message: method_type === 'upi' ? 'Please add your UPI ID first' : 'Please add your Bank Account first',
                    status: false,
                    timeStamp: timeNow,
                });
            }
        }
        if (withdraw.length < 3) {
            if (Number(userInfo.money) - money >= 0) {
                if (result == 0) {
                    const sql = `INSERT INTO withdraw SET 
                    id_order = ?,
                    phone = ?,
                    money = ?,
                    stk = ?,
                    name_bank = ?,
                    name_user = ?,
                    status = ?,
                    today = ?,
                    time = ?`;
                    await connection.execute(sql, [id_time + '' + id_order, userInfo.phone, money, infoBank.stk, infoBank.name_bank, infoBank.name_user, 0, checkTime, dates]);
                    await connection.query('UPDATE users SET money = money - ? WHERE phone = ? ', [money, userInfo.phone]);
                    return res.status(200).json({
                        message: 'Withdrawal request submitted successfully',
                        status: true,
                        money: Number(userInfo.money) - money,
                        timeStamp: timeNow,
                    });
                } else {
                    return res.status(200).json({
                        message: 'Remaining bet turnover required: ' + result + ' INR',
                        status: false,
                        timeStamp: timeNow,
                    });
                }
            } else {
                return res.status(200).json({
                    message: 'Insufficient balance',
                    status: false,
                    timeStamp: timeNow,
                });
            }
        } else {
            return res.status(200).json({
                message: 'Daily withdrawal limit is 3 times',
                status: false,
                timeStamp: timeNow,
            });
        }
    } else {
        return res.status(200).json({
            message: 'Please add your Bank Account or UPI ID first',
            status: false,
            timeStamp: timeNow,
        });
    }

}

const recharge2 = async(req, res) => {
    let auth = req.cookies.auth;
    let id_order = (req.body.id_order || '').toString().trim();
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    if(!user || user.length === 0) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    let userInfo = user[0];
    let rechargeRows = [];
    if (id_order) {
        [rechargeRows] = await connection.query('SELECT * FROM recharge WHERE phone = ? AND id_order = ? ORDER BY id DESC LIMIT 1', [userInfo.phone, id_order]);
    } else {
        [rechargeRows] = await connection.query('SELECT * FROM recharge WHERE phone = ? AND status = ? ORDER BY id DESC LIMIT 1', [userInfo.phone, 0]);
    }
    const [bank_recharge] = await connection.query('SELECT * FROM bank_recharge ORDER BY id ASC');
    if (rechargeRows.length != 0) {
        const order = rechargeRows[0];
        const methodAccounts = bank_recharge.filter(b => b.type === order.type);
        const idx = Number(order.account_index) || 0;
        const assignedBank = methodAccounts.find(b => Number(b.id) === Number(order.bank_id)) || methodAccounts[idx % Math.max(methodAccounts.length, 1)] || null;
        return res.status(200).json({
            message: 'Success',
            datas: order,
            assignedBank: assignedBank,
            infoBank: bank_recharge,
            status: true,
            timeStamp: timeNow,
        });
    } else {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
}

const listRecharge = async(req, res) => {
    let auth = req.cookies.auth;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    let userInfo = user[0];
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    const [recharge] = await connection.query('SELECT * FROM recharge WHERE phone = ? ORDER BY id DESC ', [userInfo.phone]);
    return res.status(200).json({
        message: 'Nhận thành công',
        datas: recharge,
        status: true,
        timeStamp: timeNow,
    });
}

const search = async(req, res) => {
    let auth = req.cookies.auth;
    let phone = req.body.phone;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite`, `level` FROM users WHERE `token` = ? ', [auth]);
    if(user.length == 0) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    let userInfo = user[0];
    if (userInfo.level == 1) {
        const [users] = await connection.query(`SELECT * FROM users WHERE phone = ? ORDER BY id DESC `, [phone]);
        return res.status(200).json({
            message: 'Nhận thành công',
            datas: users,
            status: true,
            timeStamp: timeNow,
        });
    } else if (userInfo.level == 2) {
        const [users] = await connection.query(`SELECT * FROM users WHERE phone = ? ORDER BY id DESC `, [phone]);
        if (users.length == 0) {
            return res.status(200).json({
                message: 'Nhận thành công',
                datas: [],
                status: true,
                timeStamp: timeNow,
            });
        } else {
            if (users[0].ctv == userInfo.phone) {
                return res.status(200).json({
                    message: 'Nhận thành công',
                    datas: users,
                    status: true,
                    timeStamp: timeNow,
                });
            } else {
                return res.status(200).json({
                    message: 'Failed',
                    status: false,
                    timeStamp: timeNow,
                });
            }
        }
    } else {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
}


const listWithdraw = async(req, res) => {
    let auth = req.cookies.auth;
    if(!auth) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    let userInfo = user[0];
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    const [recharge] = await connection.query('SELECT * FROM withdraw WHERE phone = ? ORDER BY id DESC ', [userInfo.phone]);
    return res.status(200).json({
        message: 'Nhận thành công',
        datas: recharge,
        status: true,
        timeStamp: timeNow,
    });
}

const useRedenvelope = async(req, res) => {
    let auth = req.cookies.auth;
    let code = req.body.code;
    if(!auth || !code) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        })
    }
    const [user] = await connection.query('SELECT `phone`, `code`,`invite` FROM users WHERE `token` = ? ', [auth]);
    let userInfo = user[0];
    if(!user) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    };
    const [redenvelopes] = await connection.query(
        'SELECT * FROM redenvelopes WHERE id_redenvelope = ?', [code]);
        
    if (redenvelopes.length == 0) {
        return res.status(200).json({
            message: 'Lỗi mã đổi thưởng',
            status: false,
            timeStamp: timeNow,
        });
    } else {
        let infoRe = redenvelopes[0];
        const d = new Date();
        const time = d.getTime();
        if (infoRe.status == 0) {
            await connection.query('UPDATE redenvelopes SET used = ?, status = ? WHERE `id_redenvelope` = ? ', [0, 1, infoRe.id_redenvelope]); 
            await connection.query('UPDATE users SET money = money + ? WHERE `phone` = ? ', [infoRe.money, userInfo.phone]); 
            let sql = 'INSERT INTO redenvelopes_used SET phone = ?, phone_used = ?, id_redenvelops = ?, money = ?, `time` = ? ';
            await connection.query(sql, [infoRe.phone, userInfo.phone, infoRe.id_redenvelope, infoRe.money, time]); 
            return res.status(200).json({
                message: `Nhận thành công +${infoRe.money}`,
                status: true,
                timeStamp: timeNow,
            });
        } else {
            return res.status(200).json({
                message: 'Mã quà đã được sử dụng',
                status: false,
                timeStamp: timeNow,
            });
        }
    }
}

const callback_bank = async(req, res) => {
    const expectedSecret = process.env.PAYMENT_CALLBACK_SECRET;
    const providedSecret = req.headers['x-callback-secret'] || req.body.secret;
    if (!expectedSecret || providedSecret !== expectedSecret) {
        return res.status(403).json({
            message: 'Forbidden',
            status: false,
            timeStamp: timeNow,
        });
    }

    let transaction_id = req.body.transaction_id;
    let client_transaction_id = req.body.client_transaction_id;
    let status = req.body.status;
    if(!transaction_id || !client_transaction_id) {
        return res.status(200).json({
            message: 'Failed',
            status: false,
            timeStamp: timeNow,
        });
    }
    const [info] = await connection.query(`SELECT * FROM recharge WHERE id_order = ? AND status = 0`, [client_transaction_id]);
    if (info.length === 0) {
        return res.status(200).json({
            message: 'Order not found or already processed',
            status: false,
        });
    }
    if (status == 2) {
        await connection.query(`UPDATE recharge SET status = 1, transaction_id = ? WHERE id_order = ?`, [transaction_id, client_transaction_id]);
        await connection.query('UPDATE users SET money = money + ?, total_money = total_money + ? WHERE phone = ? ', [info[0].money, info[0].money, info[0].phone]);
        return res.status(200).json({
            message: 'Confirmed',
            status: true,
        });
    } else {
        await connection.query(`UPDATE recharge SET status = 2 WHERE id_order = ?`, [client_transaction_id]);
        return res.status(200).json({
            message: 'Order cancelled',
            status: true,
        });
    }
}

export default {
    userInfo,
    changeUser,
    promotion, 
    myTeam,
    recharge,
    recharge2,
    submitUtr,
    listRecharge,
    listWithdraw,
    changePassword,
    checkInHandling,
    infoUserBank,
    addBank,
    withdrawal3,
    callback_bank,
    listMyTeam,
    verifyCode,
    useRedenvelope,
    search
}