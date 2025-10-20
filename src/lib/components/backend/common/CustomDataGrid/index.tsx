import {createContext, default as React, useEffect, useMemo, useState,} from "react";
import CustomGridHeader from "@@components/backend/common/CustomDataGrid/view/CustomGridHeader";
import CustomGridToolbar from "@@components/backend/common/CustomDataGrid/view/CustomGridToolbar";
import {Icon, Paper, styled, Typography} from "@mui/material";
import CustomBackDrop from "@@components/backend/common/CustomBackDrop";
import CustomGridBody from "@@components/backend/common/CustomDataGrid/view/CustomGridBody";
import _ from "lodash";
import CustomPagination from "@@components/backend/common/CustomDataGrid/view/CustomPagination";
import {alpha} from "@mui/material/styles";

import useTranslation from "next-translate/useTranslation";

import {CustomDataGridProp} from "@@components/backend/common/CustomDataGrid/type";
import dataGridHelper from "@@components/backend/common/CustomDataGrid/helper/dataGridHelper";
import CustomButton from "@@components/backend/common/form/CustomButton";

const Root = styled(Paper)(({ theme }) => ({
	"& .TableWrapper": {
		overflow: "auto",
		width: "100%",
		maxHeight: "60vh",
		padding: `0 ${theme.spacing(2)} ${theme.spacing(2)}`,
		"&::-webkit-scrollbar": {
			width: 10,
			height: 10,
		},
		"&::-webkit-scrollbar-track": {
			boxShadow: "inset 0 0 6px rgba(0,0,0,0.00)",
			webkitBoxShadow: "inset 0 0 6px rgba(0,0,0,0.00)",
		},
		"&::-webkit-scrollbar-thumb": {
			backgroundColor: alpha(theme.palette.secondary.main, 0.3),
			outline: "1px solid slategrey",
		},
	},

	"& .TopAction": {
		padding: theme.spacing(2),
		"& button": {
			marginRight: theme.spacing(2),
			paddingLeft: theme.spacing(3),
			paddingRight: theme.spacing(3),
		},
	},
	"& .wrapToolbar": {
		padding: theme.spacing(2),
		display: "flex",
		justifyContent: "space-between",
		alignItems: "center",
	},
}));

export const DataGridContext = createContext(undefined);
export default function CustomDataGrid<T>(props: CustomDataGridProp<T>) {
	const { t } = useTranslation("backstage");
	const [state, setState] = useState<CustomDataGridProp<T>>(
		dataGridHelper.defaultDataGridState
	);

	const handleRemoteData = () => {
		if (state.dataMode === "server") {
			let query = dataGridHelper.gridQueryToDbQuery({
				columns: state.columns,
				sortingOrder: state.sortingOrder,
				filter: state.filter,
				pageSize: state.pageSize,
				page: state.page,
			});
			state.onReload(query);
		}
	};

	useEffect(() => {
		(async () => {
			await setState(dataGridHelper.initGrid(props));
			handleRemoteData();
		})();
	}, []);

	useEffect(() => {
		setState((prevState) => ({
			...prevState,
			rows: props.rows,
			title: props.title,
			actions: props.actions,
			rowClassName: props.rowClassName,
			rowCount: props.rowCount,
			rowFilterCount: props.rowFilterCount,
		}));
	}, [
		props.rows,
		props.title,
		props.actions,
		props.rowClassName,
		props.rowCount,
		props.rowFilterCount,
	]);

	useEffect(() => {
		handleRemoteData();
	}, [state.sortingOrder, state.filter, state.pageSize, state.page]);

	const data: { data: T[]; count: number } = useMemo(() => {
		if (state.dataMode === "server") {
			return {
				data: state.rows,
				count: state.rowCount,
			};
		}

		//filter
		let tempData = state.rows;

		if (!_.isEmpty(state.filter)) {
			tempData = dataGridHelper.filterData(
				state.rows,
				state.columns,
				state.filter
			);
		}

		//Order Data
		if (!_.isEmpty(state.sortingOrder)) {
			tempData = _.orderBy(
				tempData,
				state.sortingOrder.map((v) => {
					const field = state.columns.find(
						(col) => col.field === v.field
					);
					switch (field?.type) {
						case "date":
						case "datetime":
							return v.field;
						default:
							return field?.renderCell || v.field;
					}
				}),
				state.sortingOrder.map((v) => v.direction)
			);
		}

		//paging
		if (state.pageSize === -1) {
			return { count: tempData.length, data: tempData };
		}
		return {
			count: tempData.length,
			data: _.chunk(tempData, state.pageSize)[state.page],
		};
	}, [
		state.rows,
		state.sortingOrder,
		state.filter,
		state.pageSize,
		state.page,
	]);

	const handleSaveReorder = async () => {
		// @ts-ignore
		await state.onReOrderSave(state.rows.map((v) => v?.id));
		setState({
			...state,
			sortingOrderChanged: false,
		});
	};

	return (
		<DataGridContext.Provider value={{ state, setState, data }}>
			<Root className={state.className}>
				<div className="wrapToolbar">
					{state.title && (
						<Typography variant="h3">{t(state.title)} </Typography>
					)}
					{!state.hideToolbar && <CustomGridToolbar />}
				</div>
				<div className="TopAction">
					{state.sortable && state.sortingOrderChanged && (
						<CustomButton
							color="inherit"
							btnRole="edit"
							startIcon={<Icon>low_priority</Icon>}
							onClick={handleSaveReorder}
						>
							{t("component.data_grid.save_reorder")}
						</CustomButton>
					)}
				</div>
				<div className="TableWrapper">
					<CustomGridHeader />
					<CustomGridBody />
				</div>
				<CustomPagination />
				<CustomBackDrop showLoading={state.loading} />
			</Root>
		</DataGridContext.Provider>
	);
}
