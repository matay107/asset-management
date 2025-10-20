import { BACKSTAGE_ROUTE } from "@@enum/ProjectEnum";
import { default as React, useEffect } from "react";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import { useBackStageContext } from "@@hooks/context/BackstageContext";
import PasswordExpireWidget from "@@components/backend/dashboard/PasswordExpireWidget";
import { Grid } from "@mui/material";
import DemoGraph from "@@components/backend/demo/DemoGraph";
import PieChart from "@@components/backend/demo/PieChart";
import TotalSell from "@@components/backend/dashboard/TotalSell";
import User from "@@components/backend/dashboard/User";
import Complaint from "@@components/backend/dashboard/Complaint";
import Plan from "@@components/backend/dashboard/Plan";

export default function DashboardPage() {
    const { changeCurrentRoute } = useBackStageContext()
    useBackstagePermission();

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.dashboard);
    }, []);

    return (<BackstageLayout>
        <Grid component="section" container spacing={2}>
            {/* Default Widget */}
            {/* <PasswordExpireWidget/> */}
            {/* <DomainExpireWidget /> */}
            <TotalSell />
            <User />
            <Plan />
            <Complaint />
            <DemoGraph />
            <PieChart />
        </Grid>
    </BackstageLayout>
    );
}

