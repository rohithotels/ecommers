(async function () {
  const [header, footer] = await Promise.all([
    fetch("includes/header.html").then(r => { if (!r.ok) throw new Error("header"); return r.text(); }),
    fetch("includes/footer.html").then(r => { if (!r.ok) throw new Error("footer"); return r.text(); })
  ]);
  document.getElementById("site-header").innerHTML = header;
  document.getElementById("site-footer").innerHTML = footer;
  const app = document.createElement("script");
  app.src = "js/app.js";
  document.body.appendChild(app);
})().catch(error => {
  console.error(error);
  document.body.insertAdjacentHTML("afterbegin", '<p style="padding:12px;background:#fee;color:#900">Could not load shared page sections. Please run this site through a web server.</p>');
});
