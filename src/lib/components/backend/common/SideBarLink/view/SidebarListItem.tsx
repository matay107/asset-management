import {default as React} from "react";
import Link from "next/link";
import _ from "lodash";
import {Collapse, Icon, ListItemIcon, ListItemText, styled} from "@mui/material";
import useTranslation from "next-translate/useTranslation";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import ConditionalWrapper from "@@components/backend/common/ConditionalWrapper";
import ListItemStyled from "@@components/backend/common/ListItemStyled";
import IconOrAvatar from "@@components/backend/common/SideBarLink/view/IconOrAvatar";
import {SidebarProp} from "@@types/BaseCMSTypes";
import {alpha} from "@mui/material/styles";

type SidebarListItemProp = {
    id: string;
    currentList: Partial<SidebarProp>;
    unPublishData?: any;
}

const CollapseStyled = styled(Collapse)(({theme}) => ({
    "&": {
        backgroundColor: alpha(theme.palette.primary.main, 0.1),
    },
}));

export default function SidebarListItem({id, currentList, unPublishData}: SidebarListItemProp) {
    const {sidebar, toggleSidebarOpen} = useBackStageContext()
    const {t} = useTranslation("backstage");
    const open = sidebar.includes(id);
    const handleClick = () => {
        toggleSidebarOpen(id);
    };

    return (<>
        <ConditionalWrapper
            condition={currentList?.url}
            wrapper={children => <Link href={currentList.url} passHref={true}>{children}</Link>}>
            <ListItemStyled onClick={handleClick}>
                <ListItemIcon className="icon">
                    <IconOrAvatar currentList={currentList} unPublishData={unPublishData?.[id]}/>
                </ListItemIcon>
                <ListItemText primary={t(currentList.title)}/>
                {currentList.sub && !_.isEmpty(currentList.sub) && (open ? <Icon>expand_less</Icon> :
                    <Icon>expand_more</Icon>)}
            </ListItemStyled>
        </ConditionalWrapper>
        {currentList.sub && !_.isEmpty(currentList.sub) &&
            Object.keys(currentList.sub).filter((k) => currentList.sub[k]?.hidden !== true)
                .map((k) => (
                    <CollapseStyled key={k} in={open} timeout="auto" unmountOnExit className={"sub"}>
                        <SidebarListItem id={k} currentList={currentList.sub[k]} unPublishData={unPublishData?.[id]}/>
                    </CollapseStyled>
                ))}
    </>);
};
