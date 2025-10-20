import {Theme} from "@mui/material"

export const buttonRole = (theme: Theme) => ({
        "&.edit": {
            backgroundColor: theme.palette.edit.main,
            borderColor: theme.palette.edit.main,
            color: '#fff',
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.edit.dark}
        },
        "&.enable": {
            backgroundColor: theme.palette.enable.main,
            borderColor: theme.palette.enable.main,
            color: '#fff',
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.enable.dark}
        },
        "&.disable": {
            backgroundColor: theme.palette.disable.main,
            borderColor: theme.palette.disable.main,
            color: '#fff',
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.disable.dark}
        },
        "&.delete": {
            backgroundColor: theme.palette.delete.main,
            borderColor: theme.palette.delete.main,
            color: '#fff',
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.delete.dark}
        },
        "&.publish": {
            backgroundColor: theme.palette.publish.main,
            borderColor: theme.palette.publish.main,
            color: "#fff",
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.publish.dark}
        },
        "&.preview": {
            backgroundColor: theme.palette.preview.main,
            borderColor: theme.palette.preview.main,
            color: '#fff',
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.preview.dark}
        },
        "&.restore": {
            backgroundColor: theme.palette.restore.main,
            borderColor: theme.palette.restore.main,
            color: '#fff',
            "&:hover, &.Mui-focusVisible": {backgroundColor: theme.palette.restore.dark}
        }
    }
)