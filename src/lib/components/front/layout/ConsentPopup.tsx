import useGtmConsent from "@@hooks/service/useGtmConsent";

export default function ConsentPopup({gtmId}) {

    const {scope, showConsent, submitConsent, updateConsent, acceptAllConsent, denyAllConsent} = useGtmConsent({
        gtmId: gtmId
    })

    const handleChange = (e) => {
        updateConsent(e.target.name, e.target.checked ? "granted" : "denied");
    }

    if (!showConsent) return null;

    return <div style={{position: "absolute", bottom: 0, left: 0, background: "#fff"}}>
        <ul style={{listStyle: "none"}}>
            {Object.entries(scope).map(([k, v]) => <li key={k}>
                <label><input onChange={handleChange} name={k} type="checkbox" checked={v === "granted"}/> {k}</label>
            </li>)}
        </ul>

        <button onClick={denyAllConsent}>Deny All</button>
        <button onClick={submitConsent}>Accept Selected</button>
        <button onClick={acceptAllConsent}>Accept All</button>

    </div>
}