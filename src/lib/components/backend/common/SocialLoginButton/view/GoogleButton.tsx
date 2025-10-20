import Script from 'next/script'
import React, {useEffect, useRef, useState} from 'react'
import {SocialLoginProp} from "@@types/BaseCMSTypes";
import useTranslation from "next-translate/useTranslation";
import {SocialIcon} from "react-social-icons";
import classes from "@@components/backend/common/SocialLoginButton/view/style.module.scss"
import jwt from "jsonwebtoken";
import {styled} from "@mui/material";

declare global {
    interface Window {
        google: any;
    }
}
const Root = styled("div")(({theme}) => ({
    position: "relative",
    "& .googleButton": {
        position : "absolute",
        top : 3,
        left : 9,
        opacity: 0
    }
}));


export default function GoogleButton({provider, appId, onLoginSuccess, onLoginFail, ...props}: SocialLoginProp) {
    const divRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(false);
    const {t} = useTranslation('backstage');

    const handleLogin = (response) => {
        if (loading) return;
        setLoading(true);
        try {
            const responsePayload: any = jwt.decode(response.credential);
            setLoading(false);
            onLoginSuccess(
                {
                    status: "success",
                    result: {
                        name: responsePayload.name,
                        email: responsePayload.email,
                        imageUrl: responsePayload.picture
                    },
                    message: ["success"]
                }
            );
        } catch (err) {
            setLoading(false);
            onLoginFail({
                status: "error",
                message: [err.toString()]
            })
        }
    };

    useEffect(() => {
        if (typeof window === "undefined" || !window.google || !divRef.current)    return;

        try {
            window.google.accounts.id.initialize({
                client_id: appId,
                callback: handleLogin
            });
            window.google.accounts.id.renderButton(divRef.current, {type: "icon",shape: "circle",theme: "outline",text: "signin_with",size: "large",});
            // window.google.accounts.id.prompt();

        } catch (error) {
            onLoginFail({
                status: "error",
                message: [t('error_message.connection')]
            })
        }
    }, [window.google, divRef.current]);

    return <>
        <Script src="https://accounts.google.com/gsi/client" async defer/>
        <Root>
            <SocialIcon fgColor="#ffffff" className={classes.socialButton} network="google"
                        onClick={() => window.google.accounts.id.prompt()} {...props}/>
            <div className={"googleButton"} ref={divRef}/>
        </Root>
    </>;
}