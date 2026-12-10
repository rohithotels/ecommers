const DATA_URL = "https://raw.githubusercontent.com/rohithotels/ecommersdata/main/data/products.json";
const products = [];
const categoryNames = {CAT001:"Men's Clothing",CAT008:"Women's Clothing",CAT002:"Smartphones",CAT003:"Electronics",CAT004:"Sports",CAT005:"Books",CAT006:"Home & Kitchen",CAT007:"Accessories"};
const tags = ["Bestseller","Trending","Popular","New arrival","Featured"];
let cart=(()=>{try{return JSON.parse(localStorage.getItem("quickShoppingCart")||"[]")}catch{return []}})(), wishlist=new Set(), category="All", query="", searchCategory="All", activeSuggestion=-1;
const money=n=>"₹"+Number(n).toLocaleString("en-IN");

function safeImageUrl(url){
  try { const parsed=new URL(url); return ["https:","http:"].includes(parsed.protocol)?parsed.href:""; }
  catch { return ""; }
}
function imageFallback(image){
  image.onerror=null;
  image.outerHTML='<div class="image-fallback">🛍️<small>Image unavailable</small></div>';
}
function productImage(p){
  const src=safeImageUrl(p.image);
  return src
    ? '<img class="product-photo" src="'+src+'" alt="'+(p.image_alt||p.name)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="imageFallback(this)">'
    : '<div class="image-fallback">🛍️<small>Image unavailable</small></div>';
}
async function keepProductsWithWorkingImages(items){
  const checks=await Promise.all(items.map(p=>new Promise(resolve=>{
    if(!p.image||!/^https?:\/\//i.test(p.image)){resolve(null);return;}
    const image=new Image();let settled=false;
    const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok?p:null)};
    const timer=setTimeout(()=>finish(false),9000);
    image.onload=()=>finish(image.naturalWidth>0&&image.naturalHeight>0);
    image.onerror=()=>finish(false);
    image.src=p.image;
  })));
  return checks.filter(Boolean);
}
async function loadProducts(){
  const grid=document.getElementById("productGrid");
  try{
    const response=await fetch(DATA_URL,{cache:"no-store"});
    if(!response.ok) throw new Error("Product catalogue returned "+response.status);
    const records=await response.json();
    if(!Array.isArray(records)) throw new Error("The product catalogue is not a valid JSON array.");
    // Deduplicate by product name and source image (ignoring image resize/query parameters).
    const seenNames=new Set(),seenImages=new Set();
    const uniqueRecords=records.filter(p=>{
      if(!p||p.active===false)return false;
      const nameKey=String(p.name||"").toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
      let imageKey="";
      try{const u=new URL(p.image);imageKey=u.origin+u.pathname}catch{}
      if(!nameKey||seenNames.has(nameKey)||(imageKey&&seenImages.has(imageKey)))return false;
      seenNames.add(nameKey);if(imageKey)seenImages.add(imageKey);
      return true;
    });
    // Only show products whose actual image loads successfully in the browser.
    const visibleRecords=await keepProductsWithWorkingImages(uniqueRecords);
    products.length=0;
    products.push(...visibleRecords.map((p,i)=>({
      ...p,id:p.id||String(i+1),cat:categoryNames[p.category_id]||"Other",
      price:Number(p.price)||0,old:Number(p.mrp)||Number(p.price)||0,
      off:Number(p.discount_percent)||0,rating:Number(p.rating)||0,
      emoji:"🛍️",tag:p.tag||tags[i%tags.length]
    })));
    if(!products.length) throw new Error("No products with working images were found in the catalogue.");
    render();
    const bestSellers=products.filter(p=>/bestseller/i.test(p.tag)).sort((a,b)=>b.rating-a.rating).slice(0,4);
    const newest=[...products].sort((a,b)=>Number(b.id.replace(/\\D/g,""))-Number(a.id.replace(/\\D/g,""))).slice(0,4);
    minis("bestGrid",bestSellers);
    minis("newGrid",newest);
    updateCart();
  }catch(error){
    console.error("Could not load product JSON:",error);
    grid.innerHTML='<div class="catalog-error">We could not load the product catalogue. Please refresh the page or check the data repository.</div>';
  }
}
function render(){
  const list=products.filter(p=>(category==="All"||p.cat===category)&&
    (searchCategory==="All"||p.cat===searchCategory)&&
    (!query||[p.name,p.cat,p.tag,p.brand||"",p.description||""].some(v=>String(v).toLowerCase().includes(query))))
    .sort((a,b)=>(Number(/featured/i.test(b.tag))-Number(/featured/i.test(a.tag))) || b.rating-a.rating);
  document.getElementById("productGrid").innerHTML=list.length?list.map(p=>
    '<article class="product"><a class="product-open" href="product/index.html?id='+encodeURIComponent(p.id)+'" aria-label="View '+p.name+'"><div class="visual">'+productImage(p)+
    '<span class="tag">'+p.off+'% OFF</span></div><h3>'+p.name+'</h3>'+
    '<div class="rating">★ '+p.rating.toFixed(1)+' <span>Demo rating</span></div>'+
    '<div class="prices"><strong>'+money(p.price)+'</strong><span class="old">'+money(p.old)+'</span>'+
    '<span class="off">'+p.off+'% OFF</span></div></a><button class="heart" onclick="wish(\''+p.id+'\')" aria-label="Toggle wishlist">'+
    (wishlist.has(p.id)?"♥":"♡")+'</button><button class="add" onclick="add(\''+p.id+'\')">🛒 Add to Cart</button></article>'
  ).join(""):'<p>No products found. Try another search or category.</p>';
  document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===category));
}
function minis(id,arr){
  const el=document.getElementById(id); if(!el)return;
  el.innerHTML=arr.map(p=>'<a class="mini mini-link" href="product/index.html?id='+encodeURIComponent(p.id)+'"><span>'+productImage(p)+'</span><b>'+p.name+'</b><small>'+money(p.price)+'</small></a>').join("");
}
function selectCat(c){category=c;query="";document.getElementById("searchInput").value="";render();document.getElementById("products").scrollIntoView({behavior:"smooth"})}
function wish(id){wishlist.has(id)?wishlist.delete(id):wishlist.add(id);const count=document.getElementById("wishCount");if(count)count.textContent=wishlist.size;render();toast(wishlist.has(id)?"Added to wishlist":"Removed from wishlist")}
function showWishlist(){if(!wishlist.size){toast("Your wishlist is empty.");return}category="All";query="";document.getElementById("searchInput").value="";render();document.getElementById("productGrid").innerHTML=products.filter(p=>wishlist.has(p.id)).map(p=>'<article class="product"><a class="product-open" href="product/index.html?id='+encodeURIComponent(p.id)+'"><div class="visual">'+productImage(p)+'</div><h3>'+p.name+'</h3><div class="prices"><strong>'+money(p.price)+'</strong></div></a><button class="add" onclick="add(\''+p.id+'\')">Add to Cart</button></article>').join("");document.getElementById("products").scrollIntoView({behavior:"smooth"})}
function saveCart(){localStorage.setItem("quickShoppingCart",JSON.stringify(cart))}
function add(id){let item=cart.find(x=>x.id===id);item?item.qty++:cart.push({id,qty:1});saveCart();updateCart();toast("Product added to your cart")}
function updateCart(){
  const cartCount=document.getElementById("cartCount");
  if(cartCount) cartCount.textContent=cart.reduce((s,x)=>s+x.qty,0);
  const wishCount=document.getElementById("wishCount");
  if(wishCount) wishCount.textContent=wishlist.size;
  document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>{let p=products.find(y=>y.id===x.id);return '<div class="cartRow"><div class="thumb">'+(p?productImage(p):"🛍️")+'</div><div><b>'+p.name+'</b><small>'+money(p.price)+' × '+x.qty+'</small><button onclick="qty(\''+p.id+'\',-1)">−</button> '+x.qty+' <button onclick="qty(\''+p.id+'\',1)">+</button></div><button class="remove" onclick="removeItem(\''+p.id+'\')">Remove</button></div>'}).join(""):'<p style="text-align:center;color:#777;padding:35px 8px">Your cart is empty. Add products you love!</p>';
  document.getElementById("cartTotal").textContent=money(cart.reduce((s,x)=>s+(products.find(p=>p.id===x.id)?.price||0)*x.qty,0));
}
function qty(id,n){let x=cart.find(y=>y.id===id);if(!x)return;x.qty+=n;if(x.qty<1)cart=cart.filter(y=>y.id!==id);saveCart();updateCart()}
function removeItem(id){cart=cart.filter(x=>x.id!==id);saveCart();updateCart()}
function openCart(){updateCart();document.getElementById("drawer").classList.add("open")}
function closeCart(){document.getElementById("drawer").classList.remove("open")}
function checkout(){toast(cart.length?"Checkout will be connected to the PHP + JSON backend.":"Your cart is empty.")}
function toast(m){let t=document.getElementById("toastBox");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2300)}
function searchText(p){return [p.name,p.cat,p.tag,p.brand||"",p.description||""].join(" ").toLowerCase()}
function closeSuggestions(){const box=document.getElementById("searchSuggestions");if(box){box.hidden=true;document.getElementById("searchInput").setAttribute("aria-expanded","false")}activeSuggestion=-1}
function chooseSearch(value,cat){const input=document.getElementById("searchInput");const select=document.getElementById("searchCategory");input.value=value;select.value=cat||"All";query=value.trim().toLowerCase();searchCategory=select.value;category="All";render();closeSuggestions();document.getElementById("products").scrollIntoView({behavior:"smooth"});}
function showSuggestions(){
 const box=document.getElementById("searchSuggestions"), input=document.getElementById("searchInput");
 if(!box||!products.length)return;
 const term=input.value.trim().toLowerCase(), cat=document.getElementById("searchCategory").value;
 const matches=products.filter(p=>(cat==="All"||p.cat===cat)&&(!term||searchText(p).includes(term))).slice(0,6);
 const categoryMatches=["Fashion","Mobile","Electronics","Sports","Books"].filter(x=>(cat==="All"||x===cat)&&(!term||x.toLowerCase().includes(term)));
 let html="";
 if(!term){
  html='<div class="suggestion-heading">Popular searches</div>'+["Smartphone","Headphones","Sneakers","Books","Sports"].map(x=>'<button type="button" class="suggestion-row" role="option" data-search="'+x+'"><span class="suggestion-icon">⌕</span><span>'+x+'</span><small>Popular</small></button>').join("");
  html+='<div class="suggestion-heading">Shop by category</div>'+categoryMatches.map(x=>'<button type="button" class="suggestion-row" role="option" data-category="'+x+'"><span class="suggestion-icon">▦</span><span>'+x+'</span><small>Category</small></button>').join("");
 }else{
  html='<div class="suggestion-heading">Products and suggestions</div>';
  html+=matches.map(p=>'<button type="button" class="suggestion-row" role="option" data-product="'+p.id+'"><span class="suggestion-icon">⌕</span><span>'+p.name+'</span><small>'+p.cat+'</small></button>').join("");
  html+=categoryMatches.map(x=>'<button type="button" class="suggestion-row" role="option" data-category="'+x+'"><span class="suggestion-icon">▦</span><span>Search in '+x+'</span><small>Category</small></button>').join("");
  if(!matches.length&&!categoryMatches.length)html+='<div class="suggestion-empty">No suggestions found. Press Enter to search all products.</div>';
 }
 box.innerHTML=html;box.hidden=false;input.setAttribute("aria-expanded","true");activeSuggestion=-1;
}
function runSearch(){
 const input=document.getElementById("searchInput"), select=document.getElementById("searchCategory");
 const url=new URL("products/index.html",document.baseURI);
 if(input.value.trim())url.searchParams.set("q",input.value.trim());
 if(select.value!=="All")url.searchParams.set("category",select.value);
 location.href=url.href;
}
document.getElementById("filters").addEventListener("click",e=>{let b=e.target.closest("[data-filter]");if(b){category=b.dataset.filter;render()}});
const searchInput=document.getElementById("searchInput"), suggestions=document.getElementById("searchSuggestions");
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();runSearch()});
searchInput.addEventListener("focus",showSuggestions);
searchInput.addEventListener("input",()=>{showSuggestions();query=searchInput.value.trim().toLowerCase();searchCategory=document.getElementById("searchCategory").value;category="All";render()});
document.getElementById("searchCategory").addEventListener("change",()=>{searchCategory=document.getElementById("searchCategory").value;showSuggestions();query=searchInput.value.trim().toLowerCase();category="All";render()});
document.getElementById("clearSearch").addEventListener("click",()=>{searchInput.value="";searchInput.focus();query="";showSuggestions();render()});
suggestions.addEventListener("click",e=>{const row=e.target.closest("[data-search],[data-product],[data-category]");if(!row)return;
 if(row.dataset.product){const p=products.find(x=>x.id===row.dataset.product);if(p)chooseSearch(p.name,p.cat)}
 else if(row.dataset.category){document.getElementById("searchCategory").value=row.dataset.category;chooseSearch(searchInput.value,row.dataset.category)}
 else chooseSearch(row.dataset.search,document.getElementById("searchCategory").value);
});
searchInput.addEventListener("keydown",e=>{
 const rows=[...suggestions.querySelectorAll(".suggestion-row")];
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();activeSuggestion=(activeSuggestion+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length;rows.forEach((r,i)=>r.classList.toggle("selected",i===activeSuggestion));}
 if(e.key==="Escape")closeSuggestions();
 if(e.key==="Enter"&&activeSuggestion>=0&&rows[activeSuggestion]){e.preventDefault();rows[activeSuggestion].click();}
});
document.addEventListener("click",e=>{if(!e.target.closest("#searchForm"))closeSuggestions()});
document.getElementById("searchCategory").value=new URLSearchParams(location.search).get("category")||"All";
searchInput.value=new URLSearchParams(location.search).get("q")||"";
document.querySelectorAll("[data-cat]").forEach(a=>a.addEventListener("click",()=>selectCat(a.dataset.cat)));
document.getElementById("subscribeForm").addEventListener("submit",e=>{e.preventDefault();toast("Thanks for subscribing!");e.target.reset()});
loadProducts().then(()=>{if(searchInput.value){query=searchInput.value.trim().toLowerCase();searchCategory=document.getElementById("searchCategory").value;render()}});

