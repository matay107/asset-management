import classes from "@/lib/styles/Error.module.scss"
import getConfig from "next/config";

const {publicRuntimeConfig} = getConfig()
export default function Error() {
    return <div className={classes.main}>
        <section>
            <div className={classes.content}>
                <h1>Error 404</h1>
                <h2>File not found</h2>
            </div>
        </section>
        <h3 className={classes.h3}>{publicRuntimeConfig.DOMAIN}</h3>
    </div>
}