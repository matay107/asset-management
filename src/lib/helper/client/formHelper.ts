const formHelper = {
    stripTag,

}

function stripTag(html) {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
}

export default formHelper;