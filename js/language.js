
document.addEventListener("DOMContentLoaded", function () {
    const langBtn = document.getElementById("langBtn");
    if (!langBtn) return;

    langBtn.addEventListener("click", function () {
        const currentPath = window.location.pathname;
        const currentFile = currentPath.split("/").pop() || "index.html";
        let newUrl;

        if (currentPath.includes("/ar/") || currentPath.includes("\\ar\\")) {
            // من العربي للإنجليزي
            newUrl = window.location.origin + currentPath.replace("/ar/", "/");
        } else {
            // من الإنجليزي للعربي
            newUrl = window.location.origin + currentPath.replace(currentFile, "ar/" + currentFile);
        }

        window.location.href = newUrl;
    });
});