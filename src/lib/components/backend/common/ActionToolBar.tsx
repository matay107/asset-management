import {Paper, styled, Toolbar, ToolbarProps} from "@mui/material"

const Root = styled(Toolbar)(({theme}) => ({
    "&": {
        justifyContent: "flex-end",
        marginBottom: theme.spacing(3)
    }
}));

export default function ActionToolBar({children, ...props}: ToolbarProps) {
    return <Paper>
        <Root {...props}>
            {children}
        </Root>
    </Paper>
}