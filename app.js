(() => {
const $ = id => document.getElementById(id);
const num = id => parseFloat($(id).value);
const money = n => Number.isFinite(n) ? "HK$" + Math.round(n).toLocaleString("en-HK") : "—";
const settings = ["gbp","eur","jpy","esRefund","frRefund","jpFee","ukMode"];

function saveSettings(){ settings.forEach(k => localStorage.setItem("lux_"+k, $(k).value)); }
function loadSettings(){ settings.forEach(k => { const v=localStorage.getItem("lux_"+k); if(v!==null) $(k).value=v; }); }

function snapshotCurrent(){
  return {
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now())+Math.random(),
    savedAt: new Date().toISOString(),
    brand:$("brand").value||"", item:$("item").value||"",
    hk:$("hk").value||"", uk:$("uk").value||"", eu:$("eu").value||"", jp:$("jp").value||"",
    ukMode:$("ukMode").value, esRefund:$("esRefund").value, frRefund:$("frRefund").value, jpFee:$("jpFee").value
  };
}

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
  $("results").innerHTML=rows.map(r=>`<tr class="${best&&r.place===best.place?"winner":""}">
    <td>${r.place}</td><td>${r.listed}</td><td>${money(r.official)}</td><td>${r.net}</td><td>${money(r.hkd)}</td>
    <td>${Number.isFinite(HK)?((r.hkd/HK-1)*100).toFixed(1)+"%":"—"}</td></tr>`).join("");
  $("bestPlace").textContent=best?best.place:"—";
  $("bestPrice").textContent=best?money(best.hkd):"—";
  $("saving").textContent=best&&Number.isFinite(HK)?money(HK-best.hkd)+" ("+((HK-best.hkd)/HK*100).toFixed(1)+"%)":"—";
}

async function fetchFX(url, parser){
  const r=await fetch(url,{cache:"no-store",mode:"cors"});
  if(!r.ok) throw new Error("HTTP "+r.status);
  return parser(await r.json());
}
async function updateFX(){
  $("fxStatus").textContent="正在更新匯率…";
  try{
    let rates;

    // Primary: ExchangeRate-API open endpoint (no key required).
    try{
      rates=await fetchFX("https://open.er-api.com/v6/latest/HKD",d=>{
        if(d.result!=="success" || !d.rates) throw new Error("bad response");
        return {
          gbp:1/d.rates.GBP,
          eur:1/d.rates.EUR,
          jpy:1/d.rates.JPY,
          date:d.time_last_update_utc ? new Date(d.time_last_update_utc).toLocaleDateString("zh-HK") : "最新"
        };
      });
    }catch(primaryError){
      // Fallback 1: Frankfurter v1
      try{
        rates=await fetchFX("https://api.frankfurter.dev/v1/latest?base=HKD&symbols=GBP,EUR,JPY",d=>({
          gbp:1/d.rates.GBP, eur:1/d.rates.EUR, jpy:1/d.rates.JPY, date:d.date||"最新"
        }));
      }catch(secondError){
        // Fallback 2: legacy Frankfurter endpoint
        rates=await fetchFX("https://api.frankfurter.app/latest?from=HKD&to=GBP,EUR,JPY",d=>({
          gbp:1/d.rates.GBP, eur:1/d.rates.EUR, jpy:1/d.rates.JPY, date:d.date||"最新"
        }));
      }
    }

    if(![rates.gbp,rates.eur,rates.jpy].every(Number.isFinite)) throw new Error("bad rates");

    $("gbp").value=rates.gbp.toFixed(4);
    $("eur").value=rates.eur.toFixed(4);
    $("jpy").value=rates.jpy.toFixed(6);
    saveSettings();
    $("fxStatus").textContent="匯率已更新｜參考日期："+rates.date;
    calculate();
    return true;
  }catch(e){
    console.error("FX update failed:",e);
    $("fxStatus").textContent="未能自動更新；已保留現有匯率，可手動修改及正常計算。";
    return false;
  }
}

function saved(){ try{return JSON.parse(localStorage.getItem("lux_wishlist_v2")||"[]")}catch{return[]} }
function writeSaved(a){ localStorage.setItem("lux_wishlist_v2",JSON.stringify(a)); }
function labelFor(x){ return [x.brand,x.item].filter(Boolean).join(" ")||"未命名商品"; }

function renderWishlist(){
  const a=saved();
  $("wishlist").innerHTML=a.length?a.map(x=>`
    <div class="wishlist-card">
      <div class="wishlist-main">
        <b>${labelFor(x)}</b>
        <span>HK ${x.hk||"—"} · UK ${x.uk||"—"} · EU ${x.eu||"—"} · JP ${x.jp||"—"}</span>
        <small>儲存：${new Date(x.savedAt).toLocaleString("zh-HK")}</small>
      </div>
      <div class="wishlist-actions">
        <button class="load-item" data-id="${x.id}">載入＋更新匯率</button>
        <button class="delete-item" data-id="${x.id}">刪除</button>
      </div>
    </div>`).join(""):'<div class="note">未有已儲存商品。</div>';
  document.querySelectorAll(".load-item").forEach(btn=>btn.addEventListener("click",()=>loadItem(btn.dataset.id)));
  document.querySelectorAll(".delete-item").forEach(btn=>btn.addEventListener("click",()=>deleteItem(btn.dataset.id)));
}

function saveCurrent(){
  calculate();
  const snap=snapshotCurrent();
  const a=saved();
  const keyBrand=snap.brand.trim().toLowerCase(), keyItem=snap.item.trim().toLowerCase();
  const idx=a.findIndex(x=>(x.brand||"").trim().toLowerCase()===keyBrand && (x.item||"").trim().toLowerCase()===keyItem && (keyBrand||keyItem));
  if(idx>=0) a[idx]=snap; else a.unshift(snap);
  writeSaved(a); renderWishlist();
}

async function loadItem(id){
  const x=saved().find(i=>i.id===id); if(!x) return;
  $("brand").value=x.brand||""; $("item").value=x.item||"";
  $("hk").value=x.hk||""; $("uk").value=x.uk||""; $("eu").value=x.eu||""; $("jp").value=x.jp||"";
  $("ukMode").value=x.ukMode||"local"; $("esRefund").value=x.esRefund||"14.5";
  $("frRefund").value=x.frRefund||"12"; $("jpFee").value=x.jpFee||"0";
  calculate();
  await updateFX();
  calculate();
  $("bestPlace").scrollIntoView({behavior:"smooth",block:"center"});
}
function deleteItem(id){ writeSaved(saved().filter(x=>x.id!==id)); renderWishlist(); }
function clearSaved(){ localStorage.removeItem("lux_wishlist_v2"); renderWishlist(); }

document.addEventListener("DOMContentLoaded",()=>{
  loadSettings(); renderWishlist();
  $("calcBtn").addEventListener("click",calculate);
  $("fxBtn").addEventListener("click",updateFX);
  $("saveBtn").addEventListener("click",saveCurrent);
  $("clearBtn").addEventListener("click",clearSaved);
  ["hk","uk","eu","jp","gbp","eur","jpy","esRefund","frRefund","jpFee","ukMode"].forEach(id=>$(id).addEventListener("change",calculate));
  updateFX();
});
})();