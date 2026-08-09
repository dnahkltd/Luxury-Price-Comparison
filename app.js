(() => {
const $=id=>document.getElementById(id);
const num=id=>parseFloat($(id).value);
const money=n=>Number.isFinite(n)?"HK$"+Math.round(n).toLocaleString("en-HK"):"—";
const settings=["gbp","eur","jpy","esRefund","frRefund","jpFee","ukMode"];
let latest=null;

function saveSettings(){settings.forEach(k=>localStorage.setItem("lux_"+k,$(k).value))}
function loadSettings(){settings.forEach(k=>{const v=localStorage.getItem("lux_"+k);if(v!==null)$(k).value=v})}

function calculate(){
  saveSettings();
  const HK=num("hk"), GBP=num("gbp"), EUR=num("eur"), JPY=num("jpy");
  const rows=[];
  if(Number.isFinite(HK)) rows.push({place:"🇭🇰 香港",listed:"HK$"+HK.toLocaleString(),official:HK,net:"—",hkd:HK});
  const UK=num("uk");
  if(Number.isFinite(UK)){
    const net=$("ukMode").value==="export"?UK/1.2:UK;
    rows.push({place:"🇬🇧 英國",listed:"£"+UK.toLocaleString(),official:UK*GBP,net:"£"+net.toFixed(2),hkd:net*GBP});
  }
  const EU=num("eu");
  if(Number.isFinite(EU)){
    const es=EU*(1-(num("esRefund")||0)/100), fr=EU*(1-(num("frRefund")||0)/100);
    rows.push({place:"🇪🇸 西班牙",listed:"€"+EU.toLocaleString(),official:EU*EUR,net:"€"+es.toFixed(2),hkd:es*EUR});
    rows.push({place:"🇫🇷 法國",listed:"€"+EU.toLocaleString(),official:EU*EUR,net:"€"+fr.toFixed(2),hkd:fr*EUR});
  }
  const JP=num("jp");
  if(Number.isFinite(JP)){
    const net=JP/1.1*(1+(num("jpFee")||0)/100);
    rows.push({place:"🇯🇵 日本",listed:"¥"+JP.toLocaleString(),official:JP*JPY,net:"¥"+Math.round(net).toLocaleString(),hkd:net*JPY});
  }
  const best=rows.length?[...rows].sort((a,b)=>a.hkd-b.hkd)[0]:null;
  $("results").innerHTML=rows.map(r=>`<tr class="${best&&r.place===best.place?"winner":""}"><td>${r.place}</td><td>${r.listed}</td><td>${money(r.official)}</td><td>${r.net}</td><td>${money(r.hkd)}</td><td>${Number.isFinite(HK)?((r.hkd/HK-1)*100).toFixed(1)+"%":"—"}</td></tr>`).join("");
  $("bestPlace").textContent=best?best.place:"—";
  $("bestPrice").textContent=best?money(best.hkd):"—";
  $("saving").textContent=best&&Number.isFinite(HK)?money(HK-best.hkd)+" ("+((HK-best.hkd)/HK*100).toFixed(1)+"%)":"—";
  latest={name:[$("brand").value,$("item").value].filter(Boolean).join(" ")||"未命名商品",best:best?.place||"",price:best?.hkd||0,hk:Number.isFinite(HK)?HK:0};
}
async function updateFX(){
  $("fxStatus").textContent="正在更新匯率…";
  try{
    const r=await fetch("https://api.frankfurter.app/latest?from=HKD&to=GBP,EUR,JPY",{cache:"no-store"});
    if(!r.ok)throw Error("network");
    const d=await r.json();
    $("gbp").value=(1/d.rates.GBP).toFixed(4);
    $("eur").value=(1/d.rates.EUR).toFixed(4);
    $("jpy").value=(1/d.rates.JPY).toFixed(6);
    $("fxStatus").textContent="已更新｜參考日期："+d.date;
    calculate();
  }catch(e){$("fxStatus").textContent="未能自動更新，現有匯率仍可手動修改及正常計算。"}
}
function saved(){try{return JSON.parse(localStorage.getItem("lux_wishlist")||"[]")}catch{return[]}}
function renderWishlist(){
  $("wishlist").innerHTML=saved().map(x=>`<div class="wishlist-item"><span>${x.name}</span><b>${x.best}</b><span>${money(x.price)}</span></div>`).join("")||'<div class="note">未有已儲存商品。</div>';
}
function saveCurrent(){calculate();if(!latest||!latest.best)return;const a=saved();a.unshift(latest);localStorage.setItem("lux_wishlist",JSON.stringify(a));renderWishlist()}
function clearSaved(){localStorage.removeItem("lux_wishlist");renderWishlist()}

document.addEventListener("DOMContentLoaded",()=>{
  loadSettings(); renderWishlist();
  $("calcBtn").addEventListener("click",calculate);
  $("fxBtn").addEventListener("click",updateFX);
  $("saveBtn").addEventListener("click",saveCurrent);
  $("clearBtn").addEventListener("click",clearSaved);
  ["hk","uk","eu","jp","gbp","eur","jpy","esRefund","frRefund","jpFee","ukMode"].forEach(id=>{
    $(id).addEventListener("change",calculate);
  });
  updateFX();
});
})();