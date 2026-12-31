const one = selector => document.querySelector(selector);
const bag = one('#bag'), items = one('#items');
const key = 'nexstore.cart.v1';
let view = 'All', feedbackTimer, data;
try { data = JSON.parse(localStorage.getItem(key)); } catch {}
const products = [...document.querySelectorAll('.glass-card')].map(card => {
  const name = card.querySelector('h3').textContent;
  const [heart,plus] = card.querySelectorAll('button');
  const price = Number(card.querySelector('.price').textContent.replace(/[^0-9]/g,''));
  const qty = data?.[name]?.qty;
  return {name,price,card,heart,plus,category:card.dataset.type,
    qty:Number.isInteger(qty)&&qty>0&&qty<=99 ? qty : 0, saved:data?.[name]?.saved === true,
    rating:Number(card.querySelector('.rating').textContent.replace('★','').trim())};
});
function notify(message) {
  one('#feedback').textContent = message;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(()=>one('#feedback').textContent='',2000);
}
function update() {
  document.querySelectorAll('.category-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
  for (const p of products) {
    p.card.hidden = !(view==='All' || view===p.category || (view==='Trending' && p.rating>=4.9) || (view==='Saved' && p.saved));
    p.heart.setAttribute('aria-pressed',p.saved);
    p.heart.textContent = p.saved ? '♥' : '♡';
  }
  one('#empty').hidden = products.some(p=>!p.card.hidden);
  one('#shop h2').textContent = view==='Saved' ? 'Saved items' : view==='Trending' ? 'Top rated' : 'Our Masterpieces';
  one('#cart span').textContent = products.reduce((n,p)=>n+p.qty,0);
  one('#saved span').textContent = products.filter(p=>p.saved).length;
}
function persist() {
  update();
  try {
    localStorage.setItem(key,JSON.stringify(Object.fromEntries(products.map(({name,qty,saved})=>[name,{qty,saved}]))));
  } catch {notify('Saved for this tab only.');}
}
function renderCart() {
  items.replaceChildren();
  let total = 0;
  for (const p of products.filter(p=>p.qty>0)) {
    const line = document.createElement('div');
    line.className = 'line';
    const label = document.createElement('strong');
    label.textContent = p.name;
    const cost = document.createElement('span');
    cost.textContent = p.qty+' × $'+p.price;
    total += p.qty*p.price;
    line.append(label,cost);
    for (const step of [-1,1]) {
      const b = document.createElement('button');
      b.textContent = step > 0 ? '+' : '−';
      b.setAttribute('aria-label',(step>0 ? 'Add one ' : 'Remove one ')+p.name);
      b.disabled = step>0 && p.qty>=99;
      b.onclick = ()=>{p.qty+=step;persist();renderCart();};
      line.append(b);
    }
    items.append(line);
  }
  if (!total) items.textContent = 'Your cart is empty.';
  one('#total').textContent = 'Subtotal $'+total.toLocaleString('en-US');
}
for (const p of products) {
  p.heart.setAttribute('aria-label','Save '+p.name);
  p.plus.setAttribute('aria-label','Add '+p.name+' to cart');
  p.heart.onclick = ()=>{p.saved=!p.saved;persist();};
  p.plus.onclick = ()=>{
    if (p.qty>=99) return notify('Limit of 99 per product.');
    p.qty++;
    notify(p.name+' added to cart');
    persist();
  };
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;update();});
one('#saved').onclick = ()=>{view='Saved';update();one('#shop').scrollIntoView();};
one('#cart').onclick = ()=>{renderCart();bag.showModal();};
one('#close').onclick = ()=>bag.close();
one('#continue').onclick = ()=>{bag.close();one('#shop').scrollIntoView();};
update();
