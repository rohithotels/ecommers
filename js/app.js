const DATA_URL = "https://raw.githubusercontent.com/rohithotels/ecommersdata/main/data/products.json";
const products = [];
const categoryNames = {CAT001:"Fashion",CAT002:"Mobile",CAT003:"Electronics",CAT004:"Sports",CAT005:"Books"};
const tags = ["Bestseller","Trending","Popular","New arrival","Featured"];
let cart=[], wishlist=new Set(), category="All", query="";
const money=n=>"₹"+Number(n).toLocaleString("en-IN");

function safeImageUrl(url){
  try { const parsed=new URL(url); return ["https:","http:"].includes(parsed.protocol)?parsed.href:""; }
  catch { return ""; }
}
function productImage(p){
  const src=safeImageUrl(p.image);
  return src
    ? '<img class="product-photo" src="'+src+'" alt="'+(p.image_alt||p.name)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.parentNode.classList.add(\'image-missing\')">'
    : '<div class="image-fallback">🛍️<small>Image unavailable</small></div>';
}
async function loadProducts(){
  const grid=document.getElementById("productGrid");
  try{
    const response=await fetch(DATA_URL,{cache:"no-store"});
    if(!response.ok) throw new Error("Product catalogue returned "+response.status);
    const records=await response.json();
    products.push(...records.filter(p=>p.active!==false).map((p,i)=>({
      ...p,id:p.id||String(i+1),cat:categoryNames[p.category_id]||"Other",
      price:Number(p.price)||0,old:Number(p.mrp)||Number(p.price)||0,
      off:Number(p.discount_percent)||0,rating:Number(p.rating)||0,
      emoji:"🛍️",tag:p.tag||tags[i%tags.length]
    })));
    if(!Array.isArray(records)||!records.length) throw new Error("The product catalogue is empty or invalid.");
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
    (p.name.toLowerCase().includes(query)||p.cat.toLowerCase().includes(query)))
    .sort((a,b)=>(Number(/featured/i.test(b.tag))-Number(/featured/i.test(a.tag))) || b.rating-a.rating);
  document.getElementById("productGrid").innerHTML=list.length?list.map(p=>
    '<article class="product"><div class="visual">'+productImage(p)+
    '<span class="tag">'+p.off+'% OFF</span><button class="heart" onclick="wish(\''+p.id+'\')" aria-label="Toggle wishlist">'+
    (wishlist.has(p.id)?"♥":"♡")+'</button></div><h3>'+p.name+'</h3>'+
    '<div class="rating">★ '+p.rating.toFixed(1)+' <span>Demo rating</span></div>'+
    '<div class="prices"><strong>'+money(p.price)+'</strong><span class="old">'+money(p.old)+'</span>'+
    '<span class="off">'+p.off+'% OFF</span></div><button class="add" onclick="add(\''+p.id+'\')">🛒 Add to Cart</button></article>'
  ).join(""):'<p>No products found. Try another search or category.</p>';
  document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===category));
}
function minis(id,arr){
  const el=document.getElementById(id); if(!el)return;
  el.innerHTML=arr.map(p=>'<div class="mini"><span>'+productImage(p)+'</span><b>'+p.name+'</b><small>'+money(p.price)+'</small></div>').join("");
}
function selectCat(c){category=c;query="";document.getElementById("searchInput").value="";render();document.getElementById("products").scrollIntoView({behavior:"smooth"})}
function wish(id){wishlist.has(id)?wishlist.delete(id):wishlist.add(id);const count=document.getElementById("wishCount");if(count)count.textContent=wishlist.size;render();toast(wishlist.has(id)?"Added to wishlist":"Removed from wishlist")}
function showWishlist(){if(!wishlist.size){toast("Your wishlist is empty.");return}category="All";query="";document.getElementById("searchInput").value="";render();document.getElementById("productGrid").innerHTML=products.filter(p=>wishlist.has(p.id)).map(p=>'<article class="product"><div class="visual">'+productImage(p)+'</div><h3>'+p.name+'</h3><div class="prices"><strong>'+money(p.price)+'</strong></div><button class="add" onclick="add(\''+p.id+'\')">Add to Cart</button></article>').join("");document.getElementById("products").scrollIntoView({behavior:"smooth"})}
function add(id){let item=cart.find(x=>x.id===id);item?item.qty++:cart.push({id,qty:1});updateCart();toast("Product added to your cart")}
function updateCart(){
  const cartCount=document.getElementById("cartCount");
  if(cartCount) cartCount.textContent=cart.reduce((s,x)=>s+x.qty,0);
  const wishCount=document.getElementById("wishCount");
  if(wishCount) wishCount.textContent=wishlist.size;
  document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>{let p=products.find(y=>y.id===x.id);return '<div class="cartRow"><div class="thumb">'+(p?productImage(p):"🛍️")+'</div><div><b>'+p.name+'</b><small>'+money(p.price)+' × '+x.qty+'</small><button onclick="qty(\''+p.id+'\',-1)">−</button> '+x.qty+' <button onclick="qty(\''+p.id+'\',1)">+</button></div><button class="remove" onclick="removeItem(\''+p.id+'\')">Remove</button></div>'}).join(""):'<p style="text-align:center;color:#777;padding:35px 8px">Your cart is empty. Add products you love!</p>';
  document.getElementById("cartTotal").textContent=money(cart.reduce((s,x)=>s+(products.find(p=>p.id===x.id)?.price||0)*x.qty,0));
}
function qty(id,n){let x=cart.find(y=>y.id===id);if(!x)return;x.qty+=n;if(x.qty<1)cart=cart.filter(y=>y.id!==id);updateCart()}
function removeItem(id){cart=cart.filter(x=>x.id!==id);updateCart()}
function openCart(){updateCart();document.getElementById("drawer").classList.add("open")}
function closeCart(){document.getElementById("drawer").classList.remove("open")}
function checkout(){toast(cart.length?"Checkout will be connected to the PHP + JSON backend.":"Your cart is empty.")}
function toast(m){let t=document.getElementById("toastBox");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2300)}
document.getElementById("filters").addEventListener("click",e=>{let b=e.target.closest("[data-filter]");if(b){category=b.dataset.filter;render()}});
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();query=document.getElementById("searchInput").value.trim().toLowerCase();category="All";render();document.getElementById("products").scrollIntoView({behavior:"smooth"})});
document.getElementById("searchInput").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();category="All";render()});
document.querySelectorAll("[data-cat]").forEach(a=>a.addEventListener("click",()=>selectCat(a.dataset.cat)));
document.getElementById("subscribeForm").addEventListener("submit",e=>{e.preventDefault();toast("Thanks for subscribing!");e.target.reset()});
loadProducts();
