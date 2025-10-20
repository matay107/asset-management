import {default as React, useEffect} from "react";
import {PROJECT_SETTING} from "@@enum/ProjectEnum";
import {useRemovePreview} from "@@hooks/service/backstage/systemService";
import Maintenance from "@@components/front/maintenance";
import {MainLayoutProp} from "@@components/front/layout/MainLayout";
import style from "@@components/front/layout/style.module.scss";
import {GoogleReCaptchaProvider} from "react-google-recaptcha-v3";
import ConditionalWrapper from "@@components/backend/common/ConditionalWrapper";
import _ from "lodash";
import {useFrontContext} from "@@hooks/context/FrontContext";
import ConsentPopup from "@@components/front/layout/ConsentPopup";


export default function BaseLayout({layoutData, children}: MainLayoutProp) {

    const removePreviewMutate = useRemovePreview();
    const maintenance_mode = layoutData.setting[PROJECT_SETTING.MAINTENANCE_MODE];
    const gtmId = layoutData.setting[PROJECT_SETTING.GTM_ID];
    const recaptchaSiteKey = layoutData.setting[PROJECT_SETTING.RECAPTCHA_SITE_KEY];
    const {changeRecaptchaEnable} = useFrontContext();


    useEffect(() => {
        changeRecaptchaEnable(!_.isEmpty(recaptchaSiteKey));
    }, [recaptchaSiteKey]);

    if (maintenance_mode === "yes") {
        return <Maintenance/>
    }

    return <ConditionalWrapper
        condition={!_.isEmpty(recaptchaSiteKey)}
        wrapper={children =>
            <GoogleReCaptchaProvider
                reCaptchaKey={recaptchaSiteKey}
                language={layoutData.context.locale}>
                {children}
            </GoogleReCaptchaProvider>}>
        {!!layoutData.context.preview &&
            <div className={style.ribbon} onClick={() => removePreviewMutate.mutate({preview: false})}/>}
        {children}
        <ConsentPopup gtmId={gtmId}/>
    </ConditionalWrapper>


}
