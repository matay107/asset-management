import crypto from "crypto";

const cryptHelper = {
    encryptData,
    decryptData,
    genRandomString
}

const APP_KEY = "vOVH6sdmpNWjRRIqCc7rdxs01lwHzfr3";

function encryptData(text) {

    try {
        let iv = crypto.randomBytes(16);
        let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(APP_KEY), iv);
        let encrypted = cipher.update(text);

        encrypted = Buffer.concat([encrypted, cipher.final()]);

        return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (error) {
        console.error({encryptError: error})
    }

}

function decryptData(text) {

    try {
        let textParts = text.split(':');
        let iv = Buffer.from(textParts.shift(), 'hex');
        let encryptedText = Buffer.from(textParts.join(':'), 'hex');
        let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(APP_KEY), iv);
        let decrypted = decipher.update(encryptedText);

        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted.toString();
    } catch (error) {
        console.error({decryptError: error})
        return null;
    }

}

function genRandomString(length: number = null) {
    const str = (Math.random() + 1).toString(36) + (new Date()).toString();
    const randomString = crypto.createHash('sha1').update(str).digest('hex');
    if (length !== null) {
        return randomString.substring(0, length);
    }
    return randomString;
}


export default cryptHelper;