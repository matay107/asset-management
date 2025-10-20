import React, {useEffect, useMemo, useState} from "react";
import {Button, styled} from "@mui/material"
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import useTranslation from "next-translate/useTranslation";
import UserCard from "@@components/backend/user/UserCard";
import UserForm from "@@components/backend/user/UserForm";
import ActionToolBar from "@@components/backend/common/ActionToolBar";
import _ from "lodash";
import {useDeleteUser, useGetAllUser} from "@@hooks/service/backstage/adminUserService";
import ConfirmPopup from "@@components/backend/common/ConfirmPopup";
import useBackstagePermission from "@@hooks/useBackstagePermission";
import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import {AdminUser} from "@@types/BaseCMSTypes";

type UserPageState = {
    userData: AdminUser[],
    userFormData: {
        open: boolean,
        data: AdminUser,
    },
    popupDelete: {
        open: boolean,
        id: number
    }
};

const Root = styled('section')(({theme}) => ({
    display: "grid",
    gap: theme.spacing(2),
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
}));

export default function Page() {
    const {changeCurrentRoute} = useBackStageContext()
    const [perm] = useBackstagePermission("user.management")
    const {t} = useTranslation("backstage");
    const query = useGetAllUser();

    const [state, setState] = useState<UserPageState>({
        userData: null,
        userFormData: {open: false, data: null,},
        popupDelete: {open: false, id: null}
    });
    const deleteMutate = useDeleteUser(state.popupDelete.id);

    const AddNew = () => setState(prevState => ({...prevState, userFormData: {open: true, data: null}}))
    const closeDeletePopup = () => setState(prevState => ({...prevState, popupDelete: {open: false, id: null}}))

    const handleDelete = async () => {
        deleteMutate.mutate({id: state.popupDelete.id}, {
            onSuccess: async () => {
                await query.refetch()
                setState(prevState => ({
                    ...prevState,
                    popupDelete: {open: false, id: null}
                }))
            }
        })
    }

    const data = useMemo(() => {
        if (query.data?.result) {
            return _.sortBy(query.data.result, [(o) => o?.name?.toLowerCase() || ""])
        }
    }, [query.data?.result])

    const showPopupList = (id) => {
        if (!id) return null

        return <ul>{query.data.result.filter(v => v.id === id).map(v => <li key={v.id}>{
            v.name
        }</li>)}</ul>
    }

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.user);

    }, []);

    return (<BackstageLayout>
        {perm.edit &&
            <ActionToolBar>
                <Button variant="contained" color="primary" onClick={AddNew}>{t("global.add_new")}</Button>
            </ActionToolBar>}
        <Root>
            {data && data.map(v => <UserCard
                    key={v.id}
                    query={query}
                    data={v}
                    setState={setState}
                    permission={perm}
                />
            )}
        </Root>
        <UserForm query={query} userFormData={state.userFormData} setState={setState} perm={perm}/>
        <ConfirmPopup
            title={t('global.delete_alert')}
            open={state.popupDelete.open}
            handleClose={closeDeletePopup}
            handleConfirm={handleDelete}>
            {t("global.delete_alert_description")}
            {showPopupList(state.popupDelete.id)}
        </ConfirmPopup>
    </BackstageLayout>);
}