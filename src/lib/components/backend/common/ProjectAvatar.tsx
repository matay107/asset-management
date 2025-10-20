import {Avatar, AvatarProps, styled} from "@mui/material"
import React from "react";
import clsx from "clsx";

const Root = styled(Avatar)(({theme}) => ({
    "&": {
        color: theme.palette.primary.contrastText
    },
    "&.s": {
        width: theme.spacing(3.5),
        height: theme.spacing(3.5),
        fontSize: "1rem"
    },
    "&.l": {
        width: theme.spacing(7),
        height: theme.spacing(7),
    },
    "&.xl": {
        width: theme.spacing(10),
        height: theme.spacing(10),
        fontSize: "2.5rem"
    },
}));

type ProjectAvatarType = { size?: "normal" | "s" | "l" | "xl" } & AvatarProps

function ProjectAvatar({size = "normal", ...props}: ProjectAvatarType) {
    return <Root className={clsx(props.className, size)} {...props}>
        {typeof props.children === "string" ? props.children.substring(0, 2).toUpperCase() : props.children}
    </Root>
}

export default ProjectAvatar