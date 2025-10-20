import React, {ComponentType} from 'react'
import {SocialLoginProp} from "@@types/BaseCMSTypes";
import FacebookButton from "@@components/backend/common/SocialLoginButton/view/FacebookButton";
import GoogleButton from "@@components/backend/common/SocialLoginButton/view/GoogleButton";

const socialProvider: { [index: string]: ComponentType } = {
    'google': GoogleButton,
    'facebook': FacebookButton
}

export default function SocialLoginButton(props: SocialLoginProp) {
    const SocialButton = socialProvider[props.provider];
    return <SocialButton {...props} />;
}