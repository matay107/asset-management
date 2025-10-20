import React, {useEffect, useState} from "react";
import {FormControlLabel, Icon, Paper, styled, Switch} from "@mui/material"
import clsx from "clsx";
import {alpha} from "@mui/material/styles";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import {useBackStageContext} from "@@hooks/context/BackstageContext";

const rows = [
    {
        name: "Backstage", sub: [
            {name: "Check Idle", status: true},
            {name: "Change Theme Color", status: true},
            {name: "Check Dark Theme", status: true},
            {name: "Change Light Theme", status: true},
            {name: "Translate Locale", status: true},
            {name: "Show Un-publish badge", status: true},
            {name: "in each module can filter only un publish items", status: true},
            {name: "Allow left menu according to permission ", status: true},
            {name: "Page permission ", status: true},
            {name: "Battery Indicator ", status: true},
            {name: "Network Indicator ", status: true},
            {name: "Compress Image when upload ", status: true},
        ]
    },
    {
        name: "Login", sub: [
            {name: "System Checking", status: true},
            {name: "Login with password", status: true},
            {name: "Login with google", status: true},
            {name: "Login with facebook", status: true},
            {name: "Forgot Password", status: true},
            {name: "Reset Password", status: true},
        ]
    },
    {
        name: "Profile", sub: [
            {name: "Change Profile", status: true},
            {name: "Change/Create Password", status: true},
            {name: "Log out", status: true},
        ]
    },
    {
        name: "Dashboard", sub: [
            {name: "Check Domain Expire", status: true},
            {name: "Check Password Expire", status: true},
        ]
    },
    {
        name: "Configuration - Setting", sub: [
            {name: "Set Global Configuration", status: true},
            {name: "Publish Configuration", status: true},
        ]
    },
    {
        name: "Configuration - Language", sub: [
            {name: "Enable/Disable Language ", status: true},
            {name: "Set Default Language ", status: true},
            {name: "Publish Language ", status: true},
        ]
    },
    {
        name: "Configuration - Translation", sub: [
            {name: "Change Translation ", status: true},
            {name: "Publish Translation ", status: true},
        ]
    },
    {
        name: "User - Management", sub: [
            {name: "User List", status: true},
            {name: "Add New / Edit User", status: true},
            {name: "Enable/Disable User ", status: true},
            {name: "Set User Role", status: true},
            {name: "Delete User ", status: true},
        ]
    },
    {
        name: "User - Log", sub: [
            {name: "Log", status: true},
        ]
    },
    {
        name: "Static Content", sub: [
            {name: "Static Content List", status: true},
            {name: "Static Page", status: true},
            {name: "Meta Page", status: true},
            {name: "Email Template", status: true},
            {name: "File Manager", status: true},
        ]
    },
    {
        name: "Web Content", sub: [
            {name: "Category", status: true},
            {name: "Web Content", status: true},
            {name: "Add New / Edit Web Content", status: true},
            {name: "Enable/Disable Web Content", status: true},
            {name: "Delete Web Content", status: true},
            {name: "Publish Web Content", status: true},
        ]
    },
];

const Root = styled(Paper)(({theme}) => ({
    "& div": {
        padding: "8px 16px"
    },
    "& .header": {
        backgroundColor: alpha(theme.palette.primary.main, 0.5),
        color: theme.palette.primary.contrastText,
        fontSize: "1.2rem",
        fontWeight: "400",
        gridColumn: "1 / span 4"
    },
    "& .queue": {
        backgroundColor: alpha(theme.palette.secondary.main, 0.5),
    },
}));

export default function Page() {
    useBackstagePermission();
    const {changeCurrentRoute} = useBackStageContext()
    const [progress, setProgress] = useState("0%");
    const [data, setData] = useState([]);
    const [checked, setChecked] = useState(true);

    const handleChange = (event) => {
        setChecked(event.target.checked);
    };
    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.checklist);
        let done = 0, all = 0;
        rows.map(v => {
            v.sub.map(v1 => {
                if (v1.status) {
                    done++
                }
                all++
            })
        })
        setProgress(Math.round((done / all) * 100).toFixed(2) + "%")

    }, []);

    useEffect(() => {
        if (checked) {
            let tempData = [];
            rows.map((row) => {
                const tempSub = row.sub.filter(v => !v.status)
                if (tempSub.length > 0) {
                    tempData.push({...row, sub: tempSub})
                }
            })

            setData(tempData)
        } else {
            setData(rows)
        }


    }, [checked]);

    return (<BackstageLayout>
        <Paper style={{
            padding: 16,
            fontSize: "1.5rem",
            display: "flex",
            justifyContent: "space-between"
        }}><span>Progress : {progress}</span>
            <div>
                <FormControlLabel control={<Switch
                    checked={checked}
                    onChange={handleChange}/>} label="Show only not finish"/>
            </div>
        </Paper>
        <br/>
        <Root sx={{display: "grid", gridTemplateColumns: "1fr 0.5fr 1fr 0.5fr", alignItems: "center"}}>
            <div>Feature</div>
            <div>Status</div>
            <div>Feature</div>
            <div>Status</div>
            {data.map((row, i) => (
                <React.Fragment key={i}>
                    <div key={i} className={"header"}>{row.name}</div>
                    {row.sub.map((v, j) =>
                        <React.Fragment key={j}>
                            <div className={clsx(v.inQueue && "queue")}>{v.name}</div>
                            <div><Icon color={v.status ? "inherit" : "error"}>{v.status ? "done" : "clear"}</Icon></div>
                        </React.Fragment>
                    )}
                </React.Fragment>
            ))}
        </Root></BackstageLayout>);
}