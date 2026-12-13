/* kfmn.cz: apply the stored colour theme before the page is drawn.
   Loaded in <head> without defer, so there is no flash of the wrong theme.
   No stored choice = automatic (the stylesheet follows the device). */
(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var t = window.localStorage.getItem("theme");
    if (t === "dark" || t === "light") root.setAttribute("data-theme", t);
  } catch (e) { /* storage blocked: automatic */ }
})();
