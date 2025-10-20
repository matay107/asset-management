import { default as React } from "react";
import { Chart } from 'react-chartjs-2'
import {
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Title,
    Tooltip
} from 'chart.js'
import { Card, CardContent, CardHeader, Grid, Icon } from "@mui/material"

ChartJS.register(
    LineController,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
)
const data = {
    labels: ['1', '2', '3', '4'],
    datasets: [
        {
            label: '# of Votes',
            data: [250, 300, 320, 350],
            fill: false,
            backgroundColor: 'rgb(255, 99, 132)',
            borderColor: 'rgba(255, 99, 132, 0.2)',
        },
    ],
};

export default function DemoGraph() {
    return (<Grid component="div" item={true} xs={12} sm={6} md={6} lg={6}>
        <Card raised>
            <CardHeader
                avatar={<Icon color="action">insights</Icon>}
                title="อัตรราการจองแผง"
            />
            <CardContent style={{ paddingTop: 0 }}>
                <Chart type="line" data={data} />
            </CardContent>
        </Card>
    </Grid>);
}



