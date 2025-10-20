import { default as React } from "react";
import { Chart } from 'react-chartjs-2'
import {
    ArcElement,
    Chart as ChartJS,
    Legend,
    PieController,
    Title,
    Tooltip
} from 'chart.js'
import { Card, CardContent, CardHeader, Grid, Icon } from "@mui/material"

ChartJS.register(
    PieController,
    ArcElement,
    Title,
    Tooltip,
    Legend
)

const data = {
    labels: ['อาหาร', 'แฟร์ชั่น', 'เครื่องใช้ไฟฟ้า', 'อื่นๆ'],
    datasets: [
        {
            label: 'จำนวนการจอง',
            data: [250, 300, 320, 350],
            backgroundColor: [
                'rgba(255, 99, 132, 0.6)',
                'rgba(54, 162, 235, 0.6)',
                'rgba(255, 206, 86, 0.6)',
                'rgba(75, 192, 192, 0.6)',
            ],
            borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
            ],
            borderWidth: 1,
        },
    ],
};

export default function DemoGraph() {
    return (<Grid component="div" item={true} xs={12} sm={6} md={6} lg={6}>
        <Card raised>
            <CardHeader
                avatar={<Icon color="action">pie_chart</Icon>}
                title="ประเภทสินค้า"
            />
            <CardContent style={{ paddingTop: 0 }}>
                <Chart type="pie" data={data} />
            </CardContent>
        </Card>
    </Grid>);
}