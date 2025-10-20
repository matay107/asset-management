import BackstageLayout from "@@components/backend/layout/BackstageLayout";
import React, {useEffect} from "react";
import {BACKSTAGE_ROUTE} from "@@enum/ProjectEnum";
import {useBackStageContext} from "@@hooks/context/BackstageContext";
import {Button, Card, CardActions, CardContent, CardHeader, Icon, Typography} from "@mui/material";
import RenderControl from "@@components/backend/common/form/RenderControl";
import useBackstageForm from "@@hooks/useBackstageForm";
import * as yup from "yup";
import Trans from "next-translate/Trans";
import useTranslation from "next-translate/useTranslation";
import {useTestingEmail} from "@@hooks/service/backstage/testingService";

const fieldConfig = {
    email: {
        validate: yup.string()
            .email("error_message.email_not_valid")
            .required("error_message.required"),
        fieldProp: {
            label: <Trans i18nKey="backstage:profile.email"/>,
            type: "email",
            required: true
        }
    }
}


export default function Page() {
    const {changeCurrentRoute, mainTitle, mainIcon} = useBackStageContext()
    const {t} = useTranslation("backstage");
    const submitMutate = useTestingEmail();

    const {values, handleSubmit, isSubmitting, dirty, resetForm, setValues, ...formik} = useBackstageForm({
        fieldConfig,
        onSubmit: (values) => {
            submitMutate.mutate(values)
        }
    });

    useEffect(() => {
        changeCurrentRoute(BACKSTAGE_ROUTE.testing.sub.email);
    }, []);

    return <BackstageLayout>

        <form onSubmit={handleSubmit} noValidate>
            <Card>
                <CardHeader
                    avatar={<Icon>{mainIcon}</Icon>}
                    action={<Button type="submit" variant="contained" color="primary"
                                    disabled={isSubmitting}> {t("global.submit")} </Button>}
                    title={<Typography variant="h4">{t(mainTitle)} </Typography>}
                />
                <CardContent>
                    {Object.keys(fieldConfig).map(id => {
                        return <RenderControl
                            key={id}
                            {...fieldConfig[id]?.fieldProp}
                            name={id}
                            value={values[id] || ""}
                            formik={formik}
                        />
                    })}
                </CardContent>
                <CardActions>
                    <Button type="submit" variant="contained" color="primary"
                            disabled={isSubmitting}> {t("global.submit")} </Button>
                </CardActions>
            </Card>
        </form>

    </BackstageLayout>
}
