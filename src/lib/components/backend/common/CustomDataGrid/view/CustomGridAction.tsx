import {Icon, Tooltip} from "@mui/material"
import {default as React} from "react";
import useTranslation from "next-translate/useTranslation";
import {CustomGridActionProp} from "@@components/backend/common/CustomDataGrid/type";
import CustomIconButton from "@@components/backend/common/form/CustomIconButton";

const genIconAndDescription = (rowData, field, icon, description) => {
    let obj = {icon: "", description: ""};
    if (icon) {
        obj.icon = (typeof icon === "string" ? icon : icon[rowData[field]])
    }
    if (description) {
        obj.description = (typeof description === "string" ? description : description[rowData[field]])
    }
    return obj;
}

export default function CustomGridAction(
    {
        rowData,
        hiddenRow,
        hiddenHead,
        renderAction,
        field,
        description,
        icon,
        onRowClickButton,
        onHeadClickButton,
        ...props
    }: CustomGridActionProp<typeof rowData> & {
        rowData?: typeof rowData,
    }): JSX.Element {

    const {t} = useTranslation("backstage");
    if (hiddenRow && hiddenRow(rowData)) {
        return null
    }
    if (renderAction) {
        return <>renderAction(rowData)</>;
    }
    const cal = genIconAndDescription(rowData, field, icon, description);

    const handleClick = (e) => {
        if (onRowClickButton) {
            onRowClickButton(e, rowData);
        }
    }
    return <CustomIconButton
        size="small"
        onClick={handleClick}
        {...props}>
        <Tooltip title={t(cal.description)}>
            <Icon fontSize="small">{cal.icon}</Icon>
        </Tooltip>
    </CustomIconButton>


}