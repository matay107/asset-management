import {
    Button,
    Card,
    CardContent,
    CardHeader,
    Grid,
    Icon,
    styled,
    Table,
    TableBody,
    TableCell,
    TableRow
} from "@mui/material";
import {default as React, Dispatch, SetStateAction, useMemo} from "react";

import _ from "lodash";
import useTranslation from "next-translate/useTranslation";
import {WebContentPageState} from "@@components/backend/webcontent/WebContentPage";
import {WebContent} from "@@types/BaseCMSTypes";

type Prop = {
    data: WebContent[],
    setState: Dispatch<SetStateAction<WebContentPageState & { problemRecord: Number[]; }>>
}

const Root = styled(Grid)(({theme}) => ({
    marginBottom: theme.spacing(2),
    "& th": {
        padding: 0
    }
}));

function countDuplicate(objData) {
    const arr = Object.values(objData).reduce((res: Number[], v: Number[]) => {

        if (v.length > 1) {
            return [...res, ...v]
        } else {
            return res
        }

    }, []) as Number[];
    return _.uniq(arr);
}

const checkLength = {
    pageTitle: {
        min: 30,
        max: 60
    },
    pageDescription: {
        min: 70,
        max: 155
    },
    ogTitle: {
        min: 55,
        max: 95
    },
    ogDescription: {
        min: 55,
        max: 200
    }
}

const defaultProblem = {
    pageTitle: {
        missing: [],
        duplicate: [],
        over: [],
        below: [],
    },
    pageKeyword: {
        missing: [],
        duplicate: [],
    },
    pageDescription: {
        missing: [],
        duplicate: [],
        over: [],
        below: [],
    },
    ogTitle: {
        missing: [],
        over: [],
        below: [],
    },
    ogDescription: {
        missing: [],
        over: [],
        below: [],
    },
    ogImage: {
        missing: [],
    },
};

export default function SEODashboard({data, setState}: Prop) {
    const {t} = useTranslation("backstage");

    const problem = useMemo(() => {
        let temp = {...defaultProblem};
        if (!_.isEmpty(data)) {
            let tempTitle = {};
            let tempDescription = {};
            let tempKeyword = {};

            data.map((v) => {

                if (!v.ogImage) {
                    temp.ogImage.missing.push(v.id);
                }

                Object.values(v.locales).map(v1 => {
                    Object.keys(temp).filter(field => field !== "ogImage").map(field => {
                        const tempLength = v1[field] ? String(v1[field]).length : 0;

                        if (v1[field]) {

                            if (field === "pageKeyword") {
                                const kw = v1[field].split(",")
                                tempTitle[kw[0]] = tempTitle[v1[field]] ? [...tempTitle[v1[field]], v.id] : [v.id];
                            } else {
                                tempTitle[v1[field].trim()] = tempTitle[v1[field]] ? [...tempTitle[v1[field]], v.id] : [v.id];
                            }


                        } else if (!temp[field].missing.includes(v.id)) {
                            temp[field].missing.push(v.id);
                        }

                        if (temp[field]?.over && tempLength > checkLength[field].max && !temp[field].over.includes(v.id)) {
                            temp[field].over.push(v.id);
                        }


                        if (temp[field]?.below && tempLength > 0 && tempLength < checkLength[field].min && !temp[field].below.includes(v.id)) {
                            temp[field].below.push(v.id);
                        }
                    })
                });
            });

            temp.pageTitle.duplicate = countDuplicate(tempTitle);
            temp.pageKeyword.duplicate = countDuplicate(tempKeyword);
            temp.pageDescription.duplicate = countDuplicate(tempDescription);
        }

        return Object.entries(temp).reduce((res, [k, v]) => {
            Object.entries(v).map(([k1, v1]) => {
                res = {...res, [k]: {...res[k], [k1]: _.uniq(v1).length}};
            })
            return res

        }, {});


    }, [data])

    const handleClick = (problemRecord) => {
        setState(prevState => ({...prevState, problemRecord}))
    }

    return <Root container spacing={2}>

        {Object.keys(problem).map(k => <Grid key={k} component="div" item={true} xs={12} sm={6} md={4}>
            <Card raised>
                <CardHeader
                    avatar={<Icon>article</Icon>}
                    title={t(`seo.${k}.main`)}
                />
                <CardContent>
                    <Table size="small">
                        <TableBody>
                            {Object.keys(problem[k]).map(k1 => (
                                <TableRow
                                    key={k1}
                                    sx={{'&:last-child td, &:last-child th': {border: 0}}}>
                                    <TableCell component="th" scope="row">
                                        <Button
                                            onClick={() => handleClick(problem[k][k1])}
                                            disabled={problem[k][k1].length === 0}
                                            color={"secondary"}
                                        >{t(`seo.${k}.${k1}`)}</Button>
                                    </TableCell>
                                    <TableCell
                                        align="right">{problem[k][k1]} ({(problem[k][k1] * 100 / data.length).toFixed(2)}%)</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </Grid>)}


    </Root>
}