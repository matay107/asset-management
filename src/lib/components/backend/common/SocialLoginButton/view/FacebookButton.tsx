import React, {useEffect, useState} from 'react'
import {SocialLoginProp} from "@@types/BaseCMSTypes";
import scriptHelper from "@@helper/client/scriptHelper";
import useTranslation from "next-translate/useTranslation";
import classes from "@@components/backend/common/SocialLoginButton/view/style.module.scss"
import {SocialIcon} from "react-social-icons";


declare global {
    var FB: any;
}

export default function FacebookButton({provider, appId, onLoginSuccess, onLoginFail, ...props}: SocialLoginProp) {

    const [loading, setLoading] = useState(false);
    const {t} = useTranslation('backstage');

    const getFBData = () => {
        FB.api('/me', 'GET', {"fields": "id,name,email,picture"}, (response) => {
            if (response && !response.error) {
                setLoading(false);
                onLoginSuccess({
                    status: "success",
                    result: {
                        name: response.name,
                        email: response.email,
                        imageUrl: response.picture.data.url
                    },
                    message: ["success"]
                });
            }
        });
    }

    const handleLogin = () => {
        if (loading) return;
        setLoading(true);
        FB.getLoginStatus((resp) => {
            if (resp.status === 'connected') {
                getFBData();
                return;
            }
            FB.login((response) => {
                if (response.authResponse) {
                    getFBData();
                } else {
                    setLoading(false);
                    onLoginFail({
                        status: "error",
                        message: [t('login.cancel_login')]
                    })
                }

            }, {scope: 'email,public_profile'});
        });
    }


    useEffect(() => {
        (async () => {
            try {
                await scriptHelper.addScript('facebookAuth', 'https://connect.facebook.net/en_US/sdk.js');
                // @ts-ignore
                FB.init({
                    appId: appId,
                    cookie: false,
                    xfbml: false,
                    version: 'v11.0'
                });
            } catch (error) {
                onLoginFail({
                    status: "error",
                    message: [t('error_message.connection')]
                })
            }
        })();
    }, [])

    return (<SocialIcon fgColor="#ffffff" className={classes.socialButton} network="facebook"
                        onClick={() => handleLogin()} {...props} />);
}