import {Button, ButtonProps, styled} from "@mui/material"
import React from "react";
import clsx from "clsx";
import {buttonRole} from "@@components/backend/theme/buttonRole";
import {ButtonRoleProp} from "@@types/BaseCMSTypes";

export type CustomButtonProps = ButtonProps & ButtonRoleProp

const Root = styled(Button)(({theme}) => ({
    ...buttonRole(theme)
}));

export default function CustomButton({btnRole, children, className, ...props}: CustomButtonProps) {
    return <Root className={clsx(className, btnRole)} {...props}>{children}</Root>
}