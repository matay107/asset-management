import {QueryClient, QueryClientProvider, setLogger} from "react-query";
import {BackStageProvider} from "@@hooks/context/BackstageContext";
import {AdminUserProvider} from "@@hooks/context/AdminUserContext";
import {FrontProvider} from "@@hooks/context/FrontContext";
import {ReactQueryDevtools} from "react-query/devtools";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 0
        }
    }
})
if (process.env.NODE_ENV === 'production') {
    setLogger({
        log: () => {
        },
        warn: () => {
        },
        error: () => {
        },
    })
}

export default function Provider({children}) {
    return (
        <QueryClientProvider client={queryClient}>
            {process.env.NODE_ENV !== 'production' && <ReactQueryDevtools initialIsOpen={false}/>}
            <FrontProvider>
                <AdminUserProvider>
                    <BackStageProvider>
                        {children}
                    </BackStageProvider>
                </AdminUserProvider>
            </FrontProvider>
        </QueryClientProvider>
    );
}