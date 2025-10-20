import {AlertStatusProp} from "@@components/backend/common/AlertStatus";
import {STORAGE} from "@@enum/ProjectEnum";
import {createContext, Dispatch, useContext, useEffect, useReducer, useState,} from "react";
import cryptHelper from "@@helper/client/cryptHelper";
import {SidebarProp} from "@@types/BaseCMSTypes";

type LayoutStateProp = {
    mainTitle: string;
    sidebar: any[];
    mainIcon: string;
    showAlert: AlertStatusProp[];
    showLoading: boolean;
    drawerOpenStatus: boolean;
    themeType: string;
};

type Action =
    | { type: "CHANGE_DRAWER_STATUS"; payload: boolean }
    | { type: "SHOW_ALERT"; payload: AlertStatusProp }
    | { type: "REMOVE_ALERT"; payload: string }
    | { type: "CLOSE_ALERT"; payload: string }
    | { type: "SHOW_LOADING"; payload: boolean }
    | { type: "TOGGLE_SIDEBAR_OPEN"; payload: string }
    | { type: "CHANGE_THEME"; payload: string }
    | { type: "CHANGE_CURRENT_ROUTE"; payload: Partial<SidebarProp> };

const initialState = {
    drawerOpenStatus: false,
    mainTitle: "",
    mainIcon: "",
    showAlert: [],
    sidebar: [],
    showLoading: false,
    themeType:
        (typeof window !== "undefined" &&
            localStorage.getItem(STORAGE.THEME_MODE)) ||
        "dark",
};

const BackStageContext = createContext<{
    backStageData: LayoutStateProp;
    dispatch: Dispatch<Action>;
}>({
    backStageData: initialState,
    dispatch: undefined,
});

function backStageReducer(
    state: LayoutStateProp = initialState,
    action: Action
) {
    switch (action.type) {
        case "CHANGE_DRAWER_STATUS": {
            return {...state, drawerOpenStatus: action.payload};
        }
        case "CHANGE_CURRENT_ROUTE": {
            return {
                ...state,
                mainTitle: action.payload.title,
                mainIcon: action.payload.icon,
            };
        }
        case "SHOW_ALERT": {
            return {
                ...state,
                showAlert: [
                    ...state.showAlert,
                    {...action.payload, open: true},
                ],
            };
        }
        case "REMOVE_ALERT": {
            return {
                ...state,
                showAlert: state.showAlert.filter(
                    (alert) => alert.id !== action.payload
                ),
            };
        }
        case "CLOSE_ALERT": {
            return {
                ...state,
                showAlert: state.showAlert.map((alert) =>
                    alert.id !== action.payload
                        ? alert
                        : {...alert, open: false}
                ),
            };
        }
        case "SHOW_LOADING": {
            return {...state, showLoading: action.payload,};
        }
        case "TOGGLE_SIDEBAR_OPEN": {
            let newSidebar = [];
            if (state.sidebar.includes(action.payload)) {
                newSidebar = state.sidebar.filter((v) => v !== action.payload);
            } else {
                newSidebar = [...state.sidebar, action.payload];
            }

            return {...state, sidebar: newSidebar,};
        }
        case "CHANGE_THEME": {
            localStorage.setItem(STORAGE.THEME_MODE, action.payload);
            return {
                ...state,
                themeType: action.payload,
            };
        }
        default:
            return state;
    }
}

function BackStageProvider({children}) {
    const [state, dispatch] = useReducer(backStageReducer, initialState);
    return (
        <BackStageContext.Provider value={{backStageData: state, dispatch}}>
            {children}
        </BackStageContext.Provider>
    );
}

function useBackStageContext() {
    const context = useContext(BackStageContext);
    let [timeoutList, setTimeOutList] = useState<{
        [index: string]: ReturnType<typeof setTimeout>;
    }>({});

    if (context === null) {
        throw new Error(
            "useBackStageContext must be used within a BackStageProvider"
        );
    }

    const changeDrawerStatus = (payload: boolean) =>
        context.dispatch({
            type: "CHANGE_DRAWER_STATUS",
            payload,
        });

    const changeCurrentRoute = (payload: Partial<SidebarProp>) =>
        context.dispatch({
            type: "CHANGE_CURRENT_ROUTE",
            payload,
        });
    const addAlert = (payload: AlertStatusProp) => {
        const id = cryptHelper.genRandomString();
        context.dispatch({
            type: "SHOW_ALERT",
            payload: {...payload, id},
        });

        setTimeOutList({
            ...timeoutList,
            [id]: setTimeout(() => closeAlert(id), 5000),
        });
    };
    const removeAlert = (payload: string) =>
        context.dispatch({
            type: "REMOVE_ALERT",
            payload,
        });
    const closeAlert = (payload: string) => {
        context.dispatch({
            type: "CLOSE_ALERT",
            payload,
        });

        setTimeOutList({
            ...timeoutList,
            [payload]: setTimeout(() => {
                removeAlert(payload);

                setTimeOutList((prevState) =>
                    Object.entries(prevState).reduce((obj, [k, v]) => {
                        if (k === payload) {
                            return obj;
                        }
                        return {...obj, [k]: v};
                    }, {})
                );
            }, 1000),
        });
    };
    const changeLoadingStatus = (payload: boolean) =>
        context.dispatch({
            type: "SHOW_LOADING",
            payload,
        });
    const toggleSidebarOpen = (payload: string) =>
        context.dispatch({
            type: "TOGGLE_SIDEBAR_OPEN",
            payload,
        });
    const changeTheme = (payload: string) =>
        context.dispatch({
            type: "CHANGE_THEME",
            payload,
        });

    useEffect(() => {
        return () => {
            Object.values(timeoutList).map((v) => clearTimeout(v));
        };
    }, []);

    return {
        ...context?.backStageData,
        changeDrawerStatus,
        changeCurrentRoute,
        addAlert,
        removeAlert,
        changeLoadingStatus,
        toggleSidebarOpen,
        changeTheme,
        closeAlert,
    };
}

export {useBackStageContext, BackStageProvider};
