import {styled} from "@mui/material"
import Link from "next/link";
import {useRouter} from "next/router";


const Root = styled("div")(({theme}) => ({
    "&": {

        whiteSpace: "nowrap",
        "& a": {
            textTransform: "uppercase",
            fontFamily: theme.typography.fontFamily,
            color : theme.palette.text.primary,
            "&:after": {
                content: '" | "',
                color : theme.palette.text.primary,
            },
            "&:last-child:after": {
                content: '""',
            },
            "&.primary": {
                color : theme.palette.primary.main
            },
        },
    },
}));

export default function LanguageSelector() {
    const {locale, locales, pathname} = useRouter();
    return (
        locales.length > 1 ? <Root>
            {locales && locales.map((v) => (
                <Link href={pathname} locale={v} passHref key={v} className={v === locale ? "primary" : "inherit"}>
                    {v}
                </Link>
            ))}
        </Root> : null
    )
}
