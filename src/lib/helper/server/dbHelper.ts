import {DB_TABLE} from "@@enum/DBEnum";
import {isSupportJson} from "@/lib/prisma";

const jsonField = {
    [DB_TABLE.ADMIN_LOG]: ["data"],
    [DB_TABLE.ADMIN_USER]: ["role"],
    [DB_TABLE.GALLERY]: ["alt"],
    [DB_TABLE.REVISION_LOG]: ["data"],
    [DB_TABLE.TRANSLATE]: ["text"],
    [DB_TABLE.WEB_CONTENT]: ["locales"],
    [DB_TABLE.PRODUCT_CAT]: ["locales"],
}

const dbHelper = {
    changeAdminLogResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.ADMIN_LOG),
    changeAdminLogToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.ADMIN_LOG),

    changeAdminUserResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.ADMIN_USER),
    changeAdminUserToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.ADMIN_USER),

    changeGalleryResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.GALLERY),
    changeGalleryToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.GALLERY),

    changeRevisionLogResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.REVISION_LOG),
    changeRevisionLogToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.REVISION_LOG),

    changeTranslateResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.TRANSLATE),
    changeTranslateToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.TRANSLATE),

    changeWebContentResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.WEB_CONTENT),
    changeWebContentToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.WEB_CONTENT),

    changeProductCatResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.PRODUCT_CAT),
    changeProductCatToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.PRODUCT_CAT),

    changeProductResult: (conn, rows) => changeFormatResult(conn, rows, DB_TABLE.PRODUCT),
    changeProductToDB: (conn, rows) => changeFormatToDB(conn, rows, DB_TABLE.PRODUCT),
}

export default dbHelper;

function changeFormatResult(conn, rows, table) {
    if (!rows || !jsonField[table] || isSupportJson(conn)) return rows
    if (Array.isArray(rows)) return rows.map(v => changeFormatRow(v, table))
    return changeFormatRow(rows, table)
}

function changeFormatRow(row, table) {
    return jsonField[table].reduce((data, field) => ({
        ...data,
        [field]: row?.[field] ? JSON.parse(row[field]) : row[field]
    }), row)
}

function changeFormatToDB(conn, rows, table) {
    if (!rows || !jsonField[table] || isSupportJson(conn)) return rows
    if (Array.isArray(rows)) return rows.map(v => changeFormatRowToDB(v, table))
    return changeFormatRowToDB(rows, table)
}

function changeFormatRowToDB(row, table) {
    return jsonField[table].reduce((data, field) => ({
        ...data,
        [field]: row?.[field] ? JSON.stringify(row[field]) : row[field]
    }), row)
}
