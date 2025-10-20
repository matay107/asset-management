import {Backdrop, CircularProgress, styled} from "@mui/material"


const Root = styled(Backdrop)(({theme}) => ({


    "&": {
        zIndex: theme.zIndex.drawer + 50,
        color: '#fff',
    },

}));


export default function CustomBackDrop({showLoading}) {
    return <Root className={"backdrop"} open={showLoading} timeout={{enter: 100, exit: 1000}}>
        <CircularProgress color="inherit"/>
    </Root>
}
