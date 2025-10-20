import {createContext, Dispatch, useContext, useReducer} from "react";
import {STORAGE} from "@@enum/ProjectEnum";
import cryptHelper from "@@helper/client/cryptHelper";
import {AdminUser} from "@@types/BaseCMSTypes";


type Action =
    | { type: 'CHANGE_ADMIN_DATA', payload: Partial<AdminUser> }
    | { type: 'CLEAR_ADMIN_DATA' }

const defaultAdminData = {
    id: null,
    name: null,
    email: null,
    role: null,
    locale: null,
    passwordExpire: null,
    accessToken: null,
    imageUrl: null
}

const initialState: Partial<AdminUser> = (() => {
    let obj = {}
    if (typeof window !== 'undefined' && localStorage.getItem(STORAGE.MEMBER_DATA)) {
        obj = JSON.parse(cryptHelper.decryptData(localStorage.getItem(STORAGE.MEMBER_DATA)));
    }
    return {...defaultAdminData, ...obj}
})();

const AdminUserContext = createContext<{
    adminData: Partial<AdminUser>
    dispatch: Dispatch<Action>
}>({
    adminData: initialState,
    dispatch: undefined
});

function adminUserReducer(state: Partial<AdminUser> = initialState, action: Action) {
    switch (action.type) {
        case 'CHANGE_ADMIN_DATA':
            localStorage.setItem(STORAGE.MEMBER_DATA, cryptHelper.encryptData(JSON.stringify({...state, ...action.payload})));
            return {...state, ...action.payload}
        case 'CLEAR_ADMIN_DATA' :
            localStorage.clear();
            return defaultAdminData
        default:
            return state
    }
}

function AdminUserProvider({children}) {

    const [state, dispatch] = useReducer(adminUserReducer, initialState);
    return (
        <AdminUserContext.Provider value={{adminData: state, dispatch}}>
            {children}
        </AdminUserContext.Provider>
    );
}

function useAdminUserContext() {
    const context = useContext(AdminUserContext);
    if (context === null) {
        throw new Error('useAdminUserContext must be used within a AdminUserProvider');
    }

    const changeAdminData = (payload: Partial<AdminUser>) => context.dispatch({type: 'CHANGE_ADMIN_DATA', payload})
    const clearAdminData = () => context.dispatch({type: 'CLEAR_ADMIN_DATA'})


    return {
        adminData: context?.adminData,

        changeAdminData,
        clearAdminData

    };
}


export {useAdminUserContext, AdminUserProvider};