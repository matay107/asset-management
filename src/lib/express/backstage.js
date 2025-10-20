const requestIp = require("request-ip");
const genConnection = require("./db");

function send404(req, res) {

    if (req.accepts('html')) {
        res.redirect('/error');
        return;
    }

    if (req.accepts('json')) {
        res.json({error: 'Not found'});
        return;
    }

    res.type('txt').send('Not found');
}

async function getAllowIp() {
    const conn = genConnection();
    const result = await conn.Setting.findUnique({
        select: {value: true},
        where: {
            id: 'general.ip_white_list'
        }
    })
    return result?.value || "";
}

async function showBackstage(handle, req, res) {
    const clientIp = requestIp.getClientIp(req);
    const allowIp = await getAllowIp();
    if (allowIp !== '' && !allowIp.includes(clientIp)) {
        return send404(req, res)
    }
    return handle(req, res);
}

module.exports = showBackstage;
