import "@/lib/styles/global.scss";
import "reflect-metadata";
import {AppProps} from "next/app";
import Provider from "@@hooks/context/Provider";

export default function App({Component, pageProps: {...pageProps}}: AppProps) {
    return <Provider>
        <Component {...pageProps} />
    </Provider>


};