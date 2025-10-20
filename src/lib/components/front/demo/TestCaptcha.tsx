import {Button} from "@mui/material";
import {useSaveContact} from "@@hooks/service/front/contactService";

export default function TestCaptcha() {
    const saveMutate = useSaveContact();
    const handleSubmit = async () => {
        saveMutate.mutate({
            test: "faisjdifkja"
        });
    }

    return <Button variant="contained" onClick={handleSubmit}>Test Recaptcha</Button>
}