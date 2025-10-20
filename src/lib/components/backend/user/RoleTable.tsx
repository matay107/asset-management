import {Checkbox, Icon, Table, TableBody, TableCell, TableHead, TableRow, Typography} from "@mui/material"
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import React from "react";
import useTranslation from "next-translate/useTranslation";
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()

let columns: {
    id: string,
    label: string,
    minWidth: number
}[] = [
    {id: 'name', label: "admin_user.role", minWidth: 170},
    {id: 'edit', label: "global.edit", minWidth: 50},
    {id: 'delete', label: "global.delete", minWidth: 50},
];
if (publicRuntimeConfig.HAS_PUBLISH) {
    columns.push({id: 'publish', label: "global.publish", minWidth: 50})
}


export default function RoleTable({values, handleChange}) {
    const {t} = useTranslation("backstage");
    return <Table stickyHeader aria-label="sticky table" size="small">
        <TableHead>
            <TableRow>
                {columns.map((column) => (
                    <TableCell key={column.id}
                               style={{minWidth: column.minWidth, textAlign: column.id === "name" ? "left" : "center"}}>
                        {column.id === "name"
                            ? <Typography component="span">{t("profile.role")}</Typography>
                            : t(column.label)}
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
        <TableBody>
            {Object.keys(BACKSTAGE_ROUTE)
                .filter(k => BACKSTAGE_ROUTE[k].group === "main" && k !== "dashboard")
                .map((k) => <RoleTableRow key={k} id={k} route={BACKSTAGE_ROUTE[k]} values={values}
                                          handleChange={handleChange}/>)}
        </TableBody>
    </Table>
}

function RoleTableRow({id, route, level = 0, values, handleChange}) {
    const {t} = useTranslation("backstage");
    return <><TableRow hover tabIndex={-1}>
        {columns.map((column, i) => {
            return <TableCell key={i} style={{textAlign: column.id === "name" ? "left" : "center"}}>
                {column.id === "name"
                    ? <div style={{paddingLeft: level * 20}}>{t(route?.title)}</div>
                    : (route?.permission?.includes(column.id)) &&
                    <Checkbox
                        name="role"
                        icon={<Icon fontSize="small">check_box_outline_blank</Icon>}
                        checkedIcon={<Icon fontSize="small">check_box</Icon>}
                        onChange={handleChange}
                        checked={values?.role !== null && values.role.includes(`${id}.${column.id}`)}
                        value={`${id}.${column.id}`}/>
                }
            </TableCell>
        })}
    </TableRow>
        {route?.sub &&
            Object.keys(route.sub)
                .map(k => <RoleTableRow key={k} id={`${id}.${k}`} route={route.sub[k]} level={level + 1} values={values}
                                        handleChange={handleChange}/>)}
    </>
}