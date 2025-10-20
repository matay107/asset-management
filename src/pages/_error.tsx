import classes from "@/lib/styles/Error.module.scss"
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()
export default function Error({statusCode}) {
    return <div className={classes.main}>
        <section>
            <div className={classes.content}>
                <h1>Error {statusCode}</h1>
                <h2>File not found</h2>
            </div>
        </section>
        <h3 className={classes.h3}>{publicRuntimeConfig.DOMAIN}</h3>
    </div>
}

Error.getInitialProps = ({res, err}) => {
    const statusCode = res ? res.statusCode : err ? err.statusCode : 404
    return {statusCode}
}