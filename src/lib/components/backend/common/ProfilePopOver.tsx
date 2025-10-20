import {
    Divider,
    Icon,
    IconButton,
    Link,
    List,
    ListItemIcon,
    ListItemText,
    Popover,
    styled,
    Typography,
} from "@mui/material";
import ProjectAvatar from "@@components/backend/common/ProjectAvatar";
import React from "react";
import ListItemStyled from "@@components/backend/common/ListItemStyled";
import LanguageSelector from "@@components/backend/common/LanguageSelector";
import ThemeSwitcher from "@@components/backend/common/ThemeSwitcher";
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import ProfileForm from "@@components/backend/common/ProfileForm";
import ChangePasswordForm from "@@components/backend/common/ChangePasswordForm";
import {useAdminUserContext} from "@@hooks/context/AdminUserContext";
import {useRouter} from "next/router";
import SidebarLink from "@@components/backend/common/SideBarLink";

const Root = styled("div")(({theme}) => ({
    "&": {
        width: 275,
    },
    "& .flex": {
        display: "flex",
        padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
        alignItems: "center",
        "& h6": {
            paddingLeft: 10,
        },
    },
    "& .space": {
        justifyContent: "center",
    },
}));

export default function ProfilePopOver() {
    const {t} = useTranslation("backstage");
    const {locales} = useRouter();
    const {adminData} = useAdminUserContext();
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openProfile, setOpenProfile] = React.useState(false);
    const [openChangePassword, setOpenChangePassword] = React.useState(false);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleOpenProfile = () => {
        setOpenProfile(open);
        handleClose();
    };

    const handleOpenChangePassword = () => {
        setOpenChangePassword(open);
        handleClose();
    };

    const open = Boolean(anchorEl);
    const id = open ? "simple-popover" : undefined;
    return (
        <>
            <IconButton aria-label="delete" size="small" onClick={handleClick}>
                <ProjectAvatar src={adminData.imageUrl}>
                    {adminData.name}
                </ProjectAvatar>
            </IconButton>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                elevation={24}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "center",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "center",
                }}
            >
                <Root>
                    <div className="flex">
                        <ProjectAvatar size="l" src={adminData.imageUrl}>
                            {adminData.name}
                        </ProjectAvatar>{" "}
                        <Typography variant="h6">{adminData.name}</Typography>
                    </div>
                    <Divider/>
                    <List component="div" disablePadding>
                        <Link style={{display: "block"}}>
                            <ListItemStyled onClick={handleOpenProfile}>
                                <ListItemIcon className="icon">
                                    <Icon
                                        style={{maxWidth: 46}}
                                        color="action"
                                    >
                                        fingerprint
                                    </Icon>
                                </ListItemIcon>
                                <ListItemText primary={t("profile.main")}/>
                            </ListItemStyled>
                        </Link>
                        <Link style={{display: "block"}}>
                            <ListItemStyled onClick={handleOpenChangePassword}>
                                <ListItemIcon className="icon">
                                    <Icon
                                        style={{maxWidth: 46}}
                                        color="action"
                                    >
                                        vpn_key
                                    </Icon>
                                </ListItemIcon>
                                <ListItemText
                                    primary={t("profile.change_password")}
                                />
                            </ListItemStyled>
                        </Link>
                    </List>
                    <SidebarLink group="profile"/>
                    <Divider/>
                    {locales.length > 1 && (
                        <div className={clsx("flex", "space")}>
                            <LanguageSelector/>
                        </div>
                    )}
                    <Divider/>
                    <div className={"flex"}>
                        <ThemeSwitcher/>
                    </div>
                </Root>
            </Popover>
            {<ProfileForm open={openProfile} setOpen={setOpenProfile}/>}
            {
                <ChangePasswordForm
                    open={openChangePassword}
                    setOpen={setOpenChangePassword}
                />
            }
        </>
    );
}
