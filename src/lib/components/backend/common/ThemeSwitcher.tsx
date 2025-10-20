import {FormControlLabel, Switch} from "@mui/material"
import useTranslation from "next-translate/useTranslation";
import {useBackStageContext} from "@@hooks/context/BackstageContext";


export default function ThemeSwitcher() {
    const {changeTheme, themeType} = useBackStageContext()
    const {t} = useTranslation("backstage");
    const handleChange = (e) => {
        changeTheme(e.target.checked ? "dark" : "light");
    };

    return (
        <FormControlLabel
            control={
                <Switch
                    checked={themeType === "dark"}
                    onChange={handleChange}
                    name="themeSwitcher"
                    color="secondary"
                />
            }
            label={t("login.use_dark_theme")}
        />
    );
}
