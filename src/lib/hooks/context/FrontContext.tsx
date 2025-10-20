import {createContext, Dispatch, useContext, useReducer} from "react";

export type FrontStateProp = {
    recaptchaEnable: boolean
};

type Action =
    | { type: 'RECAPTCHA_ENABLE', payload: boolean }

const initialState = {
    recaptchaEnable: false
};

const FrontContext = createContext<{
    frontData: FrontStateProp
    dispatch: Dispatch<Action>
}>({
    frontData: initialState,
    dispatch: undefined
});

export function frontReducer(state: FrontStateProp = initialState, action: Action) {
    switch (action.type) {
        case "RECAPTCHA_ENABLE": {
            return {...state, recaptchaEnable: action.payload,};
        }
        default:
            return state;
    }
}


function FrontProvider({children}) {

    const [state, dispatch] = useReducer(frontReducer, initialState);
    return (
        <FrontContext.Provider value={{frontData: state, dispatch}}>
            {children}
        </FrontContext.Provider>
    );
}


function useFrontContext() {
    const context = useContext(FrontContext);
    if (context === null) {
        throw new Error('useFrontContext must be used within a FrontProvider');
    }

    const changeRecaptchaEnable = (payload: boolean) => context.dispatch({
        type: "RECAPTCHA_ENABLE",
        payload,
    })

    return {
        ...context.frontData,
        changeRecaptchaEnable,
    };
}


export {useFrontContext, FrontProvider};