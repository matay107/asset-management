import {useEffect, useState} from "react";
import _ from "lodash";
import TagManager from 'react-gtm-module'
import {STORAGE} from "@@enum/ProjectEnum";
import Cookies from "js-cookie";

type ConsentOptionProp = "denied" | "granted" | "unknown";
type ConsentTypeProp =
    "ad_storage"
    | "analytics_storage"
    | "functionality_storage"
    | "personalization_storage"
    | "security_storage";

type ConsentScopeProp = {
    [key in ConsentTypeProp]?: ConsentOptionProp
}

type Prop = {
    gtmId: string,
    updateEvent?: string
}

type StateProp = {
    firstLoad: boolean,
    showConsent: boolean,
    submit: boolean,
    scope: ConsentScopeProp
}


declare global {
    interface Window {
        dataLayer: any;
    }
}

if (typeof window !== "undefined") {
    window.dataLayer = window.dataLayer || [];
}

function gtag(..._args: unknown[]) {
    window.dataLayer.push(arguments)
}

export default function useGtmConsent({gtmId, updateEvent = "consentUpdate"}: Prop) {

    const [state, setState] = useState<StateProp>({
        firstLoad: true,
        showConsent: false,
        submit: false,
        scope: {
            ad_storage: "denied",
            analytics_storage: "denied",
            functionality_storage: "denied",
            personalization_storage: "denied",
            security_storage: "denied",
        }
    });


    const updateConsent = (changeType: ConsentTypeProp, option: ConsentOptionProp) => {
        setState(prevState => ({...prevState, scope: {...prevState.scope, [changeType]: option}}))
    }
    const acceptAllConsent = async () => {

        setState(prevState => ({
            ...prevState,
            showConsent: false,
            submit: true,
            scope: Object.keys(prevState.scope).reduce((obj, k) => {
                return {...obj, [k]: "granted"}
            }, {})
        }))
    }

    const denyAllConsent = async () => {
        setState(prevState => ({
            ...prevState,
            showConsent: false,
            submit: true,
            scope: Object.keys(prevState.scope).reduce((obj, k) => {
                return {...obj, [k]: "denied"}
            }, {})
        }))
    }

    const submitConsent = () => {
        setState(prevState => ({...prevState, showConsent: false, submit: true}))
    }
    useEffect(() => {
        if (state.firstLoad && !_.isEmpty(gtmId)) {

            let tempScope = state.scope;

            const cookieData = Cookies.get(STORAGE.CONSENT);

            if (cookieData) {
                tempScope = JSON.parse(cookieData)

            }

            gtag('consent', 'default', tempScope);
            TagManager.initialize({gtmId});
            setState({...state, firstLoad: false, scope: tempScope, showConsent: !cookieData})
        }
    }, [gtmId]);
    
    useEffect(() => {
        if (state.submit) {
            Cookies.set(STORAGE.CONSENT, JSON.stringify(state.scope), {expires: 7})
            gtag('consent', 'update', state.scope);
            window.dataLayer.push({"event": updateEvent});
        }
    }, [state.submit]);


    return {
        scope: state.scope,
        showConsent: state.showConsent,
        updateConsent,
        acceptAllConsent,
        denyAllConsent,
        submitConsent
    };
}
