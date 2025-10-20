import {IconButton, IconButtonProps, styled} from "@mui/material"
import React from "react";
import clsx from "clsx";
import {buttonRole} from "@@components/backend/theme/buttonRole";
import {ButtonRoleProp} from "@@types/BaseCMSTypes";

export type CustomIconButtonProps = IconButtonProps & ButtonRoleProp

const Root = styled(IconButton)(({theme}) => ({
    ...buttonRole(theme)
}));

export default function CustomIconButton({btnRole, children, className, ...props}: CustomIconButtonProps) {
    return <Root className={clsx(className, btnRole)} {...props} >
        {children}
    </Root>
}

