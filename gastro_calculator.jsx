import { useState, useCallback } from "react";

const CATS = ["🥗 Закуска","🍲 Суп","🍖 Горячее","🥘 Гарнир","🥗 Салат","🍰 Десерт","🥤 Напиток","🍞 Выпечка","🫕 Шашлык","🐟 Рыба","🧀 Сырная тарелка","🍷 Алкоголь"];

const INIT_INGREDIENTS = [
  {name:"Куриная грудка",unit:"кг",qty:0.5,price:320},
  {name:"Сливки 20%",unit:"л",qty:0.115,price:220},
  {name:"Чеснок",unit:"г",qty:5,price:0.5},
  {name:"Масло сливочное",unit:"кг",qty:0.02,price:950},
  {name:"Соль",unit:"г",qty:3,price:0.05},
  {name:"Перец чёрный",unit:"г",qty:1,price:0.8},
  {name:"Тимьян",unit:"г",qty:0.5,price:2.5},
  {name:"Лимон",unit:"шт",qty:0.25,price:35},
];

function fmt(n, d=2) {
  if (isNaN(n) || n === null) return "—";
  return n.toLocaleString("ru-RU", {minimumFractionDigits:d, maximumFractionDigits:d});
}
function fmtPct(n) {
  if (isNaN(n)) return "—";
  return (n*100).toFixed(1)+"%";
}

// ── Styles as objects ────────────────────────────────────────────────────────
const S = {
  app: { fontFamily:"system-ui,sans-serif", maxWidth:920, margin:"0 auto", padding:"16px 12px", color:"#1a1a2e", fontSize:13 },
  tabs: { display:"flex", borderBottom:"1.5px solid #e0e4ed", marginBottom:20, gap:0 },
  tab: (active) => ({ padding:"10px 20px", border:"none", background:"none", cursor:"pointer", fontSize:13, fontWeight:active?600:400, color:active?"#1a1a2e":"#7a8099", borderBottom:active?"2.5px solid #1a1a2e":"2.5px solid transparent", marginBottom:-1.5, transition:"all .15s", whiteSpace:"nowrap" }),
  card: { background:"#fff", border:"1px solid #e8ebf4", borderRadius:12, padding:"16px 18px", marginBottom:14 },
  sectionTitle: { fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.09em", color:"#a0a8c0", marginBottom:10 },
  paramRow: { display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:10, marginBottom:12 },
  paramBox: { background:"#f6f8fc", border:"1px solid #e8ebf4", borderRadius:8, padding:"10px 12px" },
  paramLabel: { fontSize:11, color:"#a0a8c0", marginBottom:4, display:"block" },
  paramInput: { border:"none", background:"none", fontSize:18, fontWeight:600, color:"#1a1a2e", width:"100%", outline:"none", fontFamily:"inherit" },
  infoGrid: { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:12 },
  fieldLabel: { fontSize:11, color:"#8a92a8", marginBottom:3, display:"block" },
  fieldInput: { height:34, padding:"0 10px", border:"1px solid #e8ebf4", borderRadius:7, background:"#fafbff", color:"#1a1a2e", fontSize:13, width:"100%", outline:"none", boxSizing:"border-box", fontFamily:"inherit" },
  table: { width:"100%", borderCollapse:"collapse", fontSize:12 },
  th: { fontSize:10, fontWeight:700, color:"#a0a8c0", textAlign:"left", padding:"6px 8px", borderBottom:"1px solid #e8ebf4", whiteSpace:"nowrap", background:"#fafbff" },
  thR: { textAlign:"right" },
  td: { padding:"5px 8px", borderBottom:"1px solid #f0f3fa", verticalAlign:"middle" },
  tdInput: { border:"none", background:"none", width:"100%", fontSize:12, color:"#1a1a2e", outline:"none", fontFamily:"inherit" },
  tdNum: { textAlign:"right" },
  delBtn: { background:"none", border:"none", cursor:"pointer", color:"#c0c8d8", fontSize:16, padding:"0 4px", borderRadius:4, lineHeight:1 },
  addBtn: { fontSize:12, color:"#4a7cf7", background:"none", border:"none", cursor:"pointer", padding:"8px 0", display:"flex", alignItems:"center", gap:4, fontFamily:"inherit" },
  resultsGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginTop:12 },
  resItem: (accent,success,full) => ({
    background: accent?"#eef3ff": success?"#edfaf4":"#f6f8fc",
    border: accent?"1px solid #c5d4fd": success?"1px solid #b8edd4":"1px solid #e8ebf4",
    borderRadius:8, padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center",
    gridColumn: full?"1/-1":"auto"
  }),
  resLabel: { fontSize:11, color:"#8a92a8" },
  resVal: (accent,success) => ({ fontSize:15, fontWeight:600, color: accent?"#3a62d9": success?"#18a05a":"#1a1a2e" }),
  badge: (ok) => ({ fontSize:10, padding:"2px 7px", borderRadius:20, background:ok?"#d4f5e5":"#fff3cd", color:ok?"#18a05a":"#9a7100", fontWeight:600, marginLeft:6 }),
  actionBtn: { display:"inline-flex", alignItems:"center", gap:6, padding:"8px 16px", border:"1px solid #d0d8f0", borderRadius:8, background:"#fff", color:"#1a1a2e", fontSize:12, cursor:"pointer", fontFamily:"inherit", fontWeight:500 },
  pctBar: { display:"inline-block", width:60, height:4, background:"#e8ebf4", borderRadius:2, verticalAlign:"middle", marginLeft:4, overflow:"hidden" },
  kpLineInput: { border:"none", borderBottom:"1px solid #e8ebf4", background:"none", fontSize:13, color:"#1a1a2e", padding:"2px 4px", flex:1, minWidth:0, outline:"none", fontFamily:"inherit" },
  kpSumBox: (main) => ({ background:main?"#eef3ff":"#f6f8fc", border:main?"1px solid #c5d4fd":"1px solid #e8ebf4", borderRadius:8, padding:"12px 14px", display:"flex", flexDirection:"column", gap:4 }),
  select: { height:28, padding:"0 6px", border:"1px solid #e8ebf4", borderRadius:6, background:"#fafbff", color:"#1a1a2e", fontSize:11, fontFamily:"inherit" },
};

// ── Tab: Калькулятор ─────────────────────────────────────────────────────────
function CalcTab({ onAddToMenu }) {
  const [dishName, setDishName] = useState("Куриная грудка в сливочном соусе");
  const [eventName, setEventName] = useState("Корпоратив 50 чел.");
  const [portions, setPortions] = useState(20);
  const [markup, setMarkup] = useState(25);
  const [vat, setVat] = useState(6);
  const [ings, setIngs] = useState(INIT_INGREDIENTS);

  const updateIng = (i, field, val) => {
    const next = ings.map((r,idx) => idx===i ? {...r,[field]:field==="name"||field==="unit"?val:+val} : r);
    setIngs(next);
  };
  const addIng = () => setIngs([...ings, {name:"",unit:"",qty:0,price:0}]);
  const delIng = (i) => setIngs(ings.filter((_,idx)=>idx!==i));

  const p = portions||1;
  const mu = (markup||0)/100;
  const v = (vat||0)/100;
  const totalAll = ings.reduce((s,r)=>s+(r.qty||0)*(r.price||0)*p, 0);
  const cost1 = totalAll/p;
  const markupAmt = cost1*mu;
  const price1noVat = cost1+markupAmt;
  const vatAmt = price1noVat*v;
  const price1 = price1noVat+vatAmt;
  const revenue = price1*p;
  const profit = revenue - totalAll - revenue*v;
  const margin = totalAll>0 ? profit/totalAll : 0;

  return (
    <div>
      <div style={S.card}>
        <div style={S.sectionTitle}>Информация о блюде</div>
        <div style={S.infoGrid}>
          <div style={{gridColumn:"1/3"}}>
            <label style={S.fieldLabel}>Название блюда</label>
            <input style={S.fieldInput} value={dishName} onChange={e=>setDishName(e.target.value)}/>
          </div>
          <div>
            <label style={S.fieldLabel}>Мероприятие</label>
            <input style={S.fieldInput} value={eventName} onChange={e=>setEventName(e.target.value)}/>
          </div>
        </div>
        <div style={S.paramRow}>
          <div style={S.paramBox}>
            <span style={S.paramLabel}>Количество порций</span>
            <input style={S.paramInput} type="number" min="1" value={portions} onChange={e=>setPortions(+e.target.value)}/>
          </div>
          <div style={S.paramBox}>
            <span style={S.paramLabel}>Наценка %</span>
            <input style={S.paramInput} type="number" min="0" value={markup} onChange={e=>setMarkup(+e.target.value)}/>
          </div>
          <div style={S.paramBox}>
            <span style={S.paramLabel}>НДС %</span>
            <input style={S.paramInput} type="number" min="0" value={vat} onChange={e=>setVat(+e.target.value)}/>
          </div>
        </div>
      </div>

      <div style={S.card}>
        <div style={S.sectionTitle}>Состав блюда</div>
        <div style={{overflowX:"auto"}}>
        <table style={S.table}>
          <thead>
            <tr>
              {["#","Ингредиент","Ед. изм.","Кол-во/порция","Цена за ед., ₽","Кол-во всего","Сумма, ₽","% состава",""].map((h,i)=>(
                <th key={i} style={{...S.th,...([3,4,5,6,7].includes(i)?S.thR:{})}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ings.map((r,i)=>{
              const rowCost=(r.qty||0)*(r.price||0)*p;
              const pct=totalAll>0?rowCost/totalAll:0;
              return (
                <tr key={i}>
                  <td style={{...S.td,color:"#b0b8cc",width:24}}>{i+1}</td>
                  <td style={S.td}>
                    <input style={S.tdInput} value={r.name} placeholder="Ингредиент" onChange={e=>updateIng(i,"name",e.target.value)}/>
                  </td>
                  <td style={{...S.td,width:72}}>
                    <input style={{...S.tdInput,width:64}} value={r.unit} placeholder="кг/г/л" onChange={e=>updateIng(i,"unit",e.target.value)}/>
                  </td>
                  <td style={{...S.td,...S.tdNum,width:90}}>
                    <input style={{...S.tdInput,...S.tdNum,width:80}} type="number" min="0" step="any" value={r.qty} onChange={e=>updateIng(i,"qty",e.target.value)}/>
                  </td>
                  <td style={{...S.td,...S.tdNum,width:90}}>
                    <input style={{...S.tdInput,...S.tdNum,width:80}} type="number" min="0" step="any" value={r.price} onChange={e=>updateIng(i,"price",e.target.value)}/>
                  </td>
                  <td style={{...S.td,...S.tdNum,color:"#8a92a8",width:80}}>{fmt((r.qty||0)*p,3)}</td>
                  <td style={{...S.td,...S.tdNum,fontWeight:600,width:90}}>{fmt(rowCost)}</td>
                  <td style={{...S.td,...S.tdNum,width:100}}>
                    <span style={{fontSize:11}}>{fmtPct(pct)}</span>
                    <span style={S.pctBar}><span style={{display:"block",height:"100%",background:"#4a7cf7",borderRadius:2,width:`${Math.round(pct*100)}%`}}></span></span>
                  </td>
                  <td style={{...S.td,width:30}}>
                    <button style={S.delBtn} onClick={()=>delIng(i)}>×</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        <button style={S.addBtn} onClick={addIng}>＋ Добавить ингредиент</button>
      </div>

      <div style={S.card}>
        <div style={S.sectionTitle}>Расчёт себестоимости</div>
        <div style={S.resultsGrid}>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Себестоимость всех порций</span><span style={S.resVal(false,false)}>{fmt(totalAll)} ₽</span></div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Себестоимость 1 порции</span><span style={S.resVal(false,false)}>{fmt(cost1)} ₽</span></div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Наценка на 1 порцию ({markup}%)</span><span style={S.resVal(false,false)}>{fmt(markupAmt)} ₽</span></div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Цена реализации без НДС</span><span style={S.resVal(false,false)}>{fmt(price1noVat)} ₽</span></div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>НДС на 1 порцию ({vat}%)</span><span style={S.resVal(false,false)}>{fmt(vatAmt)} ₽</span></div>
          <div style={S.resItem(true,false,false)}><span style={S.resLabel}>Цена реализации 1 порции (с НДС)</span><span style={S.resVal(true,false)}>{fmt(price1)} ₽</span></div>
          <div style={S.resItem(false,false,true)}><span style={S.resLabel}>Выручка за {p} порций (с НДС)</span><span style={S.resVal(false,false)}>{fmt(revenue)} ₽</span></div>
          <div style={S.resItem(false,true,false)}><span style={S.resLabel}>Прибыль</span><span style={S.resVal(false,true)}>{fmt(profit)} ₽</span></div>
          <div style={S.resItem(false,true,false)}>
            <span style={S.resLabel}>Рентабельность</span>
            <span style={S.resVal(false,true)}>{fmtPct(margin)}<span style={S.badge(margin>=0.2)}>{margin>=0.2?"хорошо":"низкая"}</span></span>
          </div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Ингредиентов в составе</span><span style={S.resVal(false,false)}>{ings.filter(r=>r.name).length}</span></div>
        </div>
        <div style={{marginTop:14,display:"flex",justifyContent:"flex-end"}}>
          <button style={{...S.actionBtn,background:"#1a1a2e",color:"#fff",border:"none"}}
            onClick={()=>onAddToMenu({name:dishName,cat:CATS[2],portions:p,cost1:+cost1.toFixed(2),price:+price1.toFixed(2)})}>
            Добавить в меню →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Tab: Меню мероприятия ────────────────────────────────────────────────────
function MenuTab({ dishes, setDishes, onToKP }) {
  const [eventName, setEventName] = useState("");
  const [guests, setGuests] = useState("");

  const updateDish = (i, field, val) => {
    setDishes(dishes.map((d,idx)=>idx===i?{...d,[field]:field==="name"||field==="cat"?val:+val}:d));
  };
  const addDish = () => setDishes([...dishes,{name:"",cat:CATS[0],portions:10,cost1:0,price:0}]);
  const delDish = (i) => setDishes(dishes.filter((_,idx)=>idx!==i));

  const totalRev = dishes.reduce((s,d)=>s+d.portions*d.price,0);
  const totalCost = dishes.reduce((s,d)=>s+d.portions*d.cost1,0);
  const totalProfit = totalRev-totalCost;
  const avgMark = totalCost>0?totalProfit/totalCost:0;

  return (
    <div>
      <div style={S.card}>
        <div style={S.sectionTitle}>Параметры мероприятия</div>
        <div style={S.infoGrid}>
          <div style={{gridColumn:"1/3"}}>
            <label style={S.fieldLabel}>Название мероприятия</label>
            <input style={S.fieldInput} value={eventName} placeholder="Корпоратив, свадьба, фуршет..." onChange={e=>setEventName(e.target.value)}/>
          </div>
          <div>
            <label style={S.fieldLabel}>Количество гостей</label>
            <input style={S.fieldInput} type="number" value={guests} placeholder="50" onChange={e=>setGuests(e.target.value)}/>
          </div>
        </div>
      </div>

      <div style={S.card}>
        <div style={S.sectionTitle}>Блюда меню</div>
        <div style={{overflowX:"auto"}}>
        <table style={S.table}>
          <thead>
            <tr>
              {["#","Название блюда","Категория","Порций","Себест./порция","Цена продажи","Выручка","Прибыль","Наценка",""].map((h,i)=>(
                <th key={i} style={{...S.th,...([3,4,5,6,7,8].includes(i)?S.thR:{})}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dishes.length===0?(
              <tr><td colSpan={10} style={{...S.td,textAlign:"center",padding:"2rem",color:"#a0a8c0"}}>
                Добавьте блюда из калькулятора или вручную
              </td></tr>
            ):dishes.map((d,i)=>{
              const rev=d.portions*d.price;
              const prof=(d.price-d.cost1)*d.portions;
              const mk=d.cost1>0?(d.price-d.cost1)/d.cost1:0;
              return (
                <tr key={i}>
                  <td style={{...S.td,color:"#b0b8cc",width:24}}>{i+1}</td>
                  <td style={S.td}><input style={S.tdInput} value={d.name} placeholder="Название" onChange={e=>updateDish(i,"name",e.target.value)}/></td>
                  <td style={{...S.td,width:120}}>
                    <select style={S.select} value={d.cat} onChange={e=>updateDish(i,"cat",e.target.value)}>
                      {CATS.map(c=><option key={c}>{c}</option>)}
                    </select>
                  </td>
                  <td style={{...S.td,...S.tdNum,width:70}}><input style={{...S.tdInput,...S.tdNum,width:60}} type="number" min="1" value={d.portions} onChange={e=>updateDish(i,"portions",e.target.value)}/></td>
                  <td style={{...S.td,...S.tdNum,width:90}}><input style={{...S.tdInput,...S.tdNum,width:80}} type="number" min="0" step="0.01" value={d.cost1} onChange={e=>updateDish(i,"cost1",e.target.value)}/></td>
                  <td style={{...S.td,...S.tdNum,width:90}}><input style={{...S.tdInput,...S.tdNum,width:80}} type="number" min="0" step="0.01" value={d.price} onChange={e=>updateDish(i,"price",e.target.value)}/></td>
                  <td style={{...S.td,...S.tdNum,fontWeight:600,width:90}}>{fmt(rev)}</td>
                  <td style={{...S.td,...S.tdNum,color:prof>=0?"#18a05a":"#e53935",width:90}}>{fmt(prof)}</td>
                  <td style={{...S.td,...S.tdNum,width:70}}>{d.cost1>0?fmtPct(mk):"—"}</td>
                  <td style={{...S.td,width:30}}><button style={S.delBtn} onClick={()=>delDish(i)}>×</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        <button style={S.addBtn} onClick={addDish}>＋ Добавить блюдо</button>
      </div>

      <div style={S.card}>
        <div style={S.sectionTitle}>Итоги по мероприятию</div>
        <div style={S.resultsGrid}>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Блюд в меню</span><span style={S.resVal(false,false)}>{dishes.length}</span></div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Общая себестоимость</span><span style={S.resVal(false,false)}>{fmt(totalCost)} ₽</span></div>
          <div style={S.resItem(true,false,false)}><span style={S.resLabel}>Общая выручка</span><span style={S.resVal(true,false)}>{fmt(totalRev)} ₽</span></div>
          <div style={S.resItem(false,true,false)}><span style={S.resLabel}>Прибыль по меню</span><span style={S.resVal(false,true)}>{fmt(totalProfit)} ₽</span></div>
          <div style={S.resItem(false,true,false)}><span style={S.resLabel}>Средняя наценка</span><span style={S.resVal(false,true)}>{fmtPct(avgMark)}</span></div>
          <div style={S.resItem(false,false,false)}><span style={S.resLabel}>Порций всего</span><span style={S.resVal(false,false)}>{dishes.reduce((s,d)=>s+d.portions,0)}</span></div>
        </div>
        <div style={{marginTop:14,display:"flex",justifyContent:"flex-end"}}>
          <button style={{...S.actionBtn,background:"#1a1a2e",color:"#fff",border:"none"}}
            onClick={()=>onToKP(eventName,guests)}>
            Создать коммерческое предложение →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Tab: КП ─────────────────────────────────────────────────────────────────
function KPTab({ initRows, initEvent, initGuests }) {
  const [rows, setRows] = useState(initRows||[]);
  const [client, setClient] = useState("");
  const [contact, setContact] = useState("");
  const [event, setEvent] = useState(initEvent||"");
  const [guests, setGuests] = useState(initGuests||"");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [payment, setPayment] = useState("50% предоплата, 50% по факту");
  const [validity, setValidity] = useState("14 дней");
  const [manager, setManager] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [vatPct, setVatPct] = useState(20);
  const [copied, setCopied] = useState(false);

  const updateRow = (i, field, val) => {
    setRows(rows.map((r,idx)=>idx===i?{...r,[field]:field==="name"||field==="cat"||field==="note"?val:+val}:r));
  };
  const addRow = () => setRows([...rows,{name:"",cat:CATS[0],qty:1,price:0,note:""}]);
  const delRow = (i) => setRows(rows.filter((_,idx)=>idx!==i));

  const v = vatPct/100;
  const total = rows.reduce((s,r)=>s+(r.qty||0)*(r.price||0),0);
  const vatSum = total*v;
  const grand = total+vatSum;

  const copyText = () => {
    const rowsText = rows.map((r,i)=>`${i+1}. ${r.name} (${r.cat}) — ${r.qty} порц. × ${fmt(r.price)} ₽ = ${fmt(r.qty*r.price)} ₽${r.note?" ("+r.note+")":""}`).join("\n");
    const text = `КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ
Организация питания на выездном мероприятии

Заказчик: ${client}
Контактное лицо: ${contact}
Мероприятие: ${event}
Дата проведения: ${date}
Количество гостей: ${guests}
Место проведения: ${place}

СОСТАВ МЕНЮ:
${rowsText}

Итого без НДС: ${fmt(total)} ₽
НДС (${vatPct}%): ${fmt(vatSum)} ₽
ИТОГО С НДС: ${fmt(grand)} ₽

Условия оплаты: ${payment}
Срок действия КП: ${validity}
Менеджер: ${manager}
Телефон: ${phone}
Email: ${email}

Данное КП носит информационный характер и не является публичной офертой.`;
    navigator.clipboard.writeText(text).then(()=>{
      setCopied(true);
      setTimeout(()=>setCopied(false),2500);
    });
  };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginBottom:12}}>
        <button style={S.actionBtn} onClick={copyText}>
          {copied?"✓ Скопировано":"⎘ Скопировать текст КП"}
        </button>
      </div>

      <div style={{...S.card,border:"1px solid #d0d8f0"}}>
        <div style={{borderBottom:"2px solid #1a1a2e",marginBottom:20,paddingBottom:12}}>
          <div style={{fontSize:20,fontWeight:700,marginBottom:4}}>Коммерческое предложение</div>
          <div style={{fontSize:13,color:"#8a92a8"}}>Организация питания на выездном мероприятии</div>
        </div>

        <div style={S.sectionTitle}>Данные заказчика</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
          {[
            ["Заказчик",client,setClient,"Название организации"],
            ["Контактное лицо",contact,setContact,"ФИО"],
            ["Мероприятие",event,setEvent,"Корпоратив, банкет..."],
            ["Количество гостей",guests,(v)=>setGuests(v),"50"],
            ["Дата проведения",date,setDate,"",{type:"date"}],
            ["Место проведения",place,setPlace,"Адрес или площадка"],
          ].map(([lbl,val,setter,ph,extra={}],i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,fontSize:13,borderBottom:"0.5px solid #f0f3fa",paddingBottom:8}}>
              <span style={{color:"#8a92a8",minWidth:160,fontSize:12}}>{lbl}:</span>
              <input style={S.kpLineInput} value={val} placeholder={ph} onChange={e=>setter(e.target.value)} {...extra}/>
            </div>
          ))}
        </div>

        <div style={S.sectionTitle}>Перечень блюд и услуг</div>
        <div style={{overflowX:"auto"}}>
        <table style={S.table}>
          <thead>
            <tr>
              {["#","Наименование","Категория","Порций","Цена/порция, ₽","Сумма, ₽","Примечание",""].map((h,i)=>(
                <th key={i} style={{...S.th,...([3,4,5].includes(i)?S.thR:{})}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length===0?(
              <tr><td colSpan={8} style={{...S.td,textAlign:"center",padding:"2rem",color:"#a0a8c0"}}>
                Перенесите блюда из меню или добавьте вручную
              </td></tr>
            ):rows.map((r,i)=>(
              <tr key={i}>
                <td style={{...S.td,color:"#b0b8cc",width:24}}>{i+1}</td>
                <td style={S.td}><input style={S.tdInput} value={r.name} placeholder="Наименование" onChange={e=>updateRow(i,"name",e.target.value)}/></td>
                <td style={{...S.td,width:120}}>
                  <select style={S.select} value={r.cat} onChange={e=>updateRow(i,"cat",e.target.value)}>
                    {CATS.map(c=><option key={c}>{c}</option>)}
                  </select>
                </td>
                <td style={{...S.td,...S.tdNum,width:70}}><input style={{...S.tdInput,...S.tdNum,width:60}} type="number" min="1" value={r.qty} onChange={e=>updateRow(i,"qty",e.target.value)}/></td>
                <td style={{...S.td,...S.tdNum,width:100}}><input style={{...S.tdInput,...S.tdNum,width:90}} type="number" min="0" step="0.01" value={r.price} onChange={e=>updateRow(i,"price",e.target.value)}/></td>
                <td style={{...S.td,...S.tdNum,fontWeight:600,width:100}}>{fmt((r.qty||0)*(r.price||0))}</td>
                <td style={{...S.td,width:110}}><input style={{...S.tdInput,fontSize:11}} value={r.note||""} placeholder="Без глютена..." onChange={e=>updateRow(i,"note",e.target.value)}/></td>
                <td style={{...S.td,width:30}}><button style={S.delBtn} onClick={()=>delRow(i)}>×</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <button style={S.addBtn} onClick={addRow}>＋ Добавить позицию</button>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginTop:20}}>
          <div style={S.kpSumBox(false)}>
            <span style={{fontSize:11,color:"#8a92a8"}}>Итого без НДС</span>
            <span style={{fontSize:17,fontWeight:700}}>{fmt(total)} ₽</span>
          </div>
          <div style={S.kpSumBox(false)}>
            <span style={{fontSize:11,color:"#8a92a8"}}>НДС <input type="number" min="0" value={vatPct} onChange={e=>setVatPct(+e.target.value)} style={{width:32,border:"none",background:"none",fontSize:11,fontFamily:"inherit",outline:"none"}}/>%</span>
            <span style={{fontSize:17,fontWeight:700}}>{fmt(vatSum)} ₽</span>
          </div>
          <div style={S.kpSumBox(true)}>
            <span style={{fontSize:11,color:"#3a62d9"}}>Итого с НДС</span>
            <span style={{fontSize:17,fontWeight:700,color:"#3a62d9"}}>{fmt(grand)} ₽</span>
          </div>
        </div>

        <div style={{marginTop:20}}>
          <div style={S.sectionTitle}>Условия предложения</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[
              ["Условия оплаты",payment,setPayment],
              ["Срок действия КП",validity,setValidity],
              ["Менеджер",manager,setManager],
              ["Телефон",phone,setPhone],
              ["Email",email,setEmail],
            ].map(([lbl,val,setter],i)=>(
              <div key={i} style={{display:"flex",flexDirection:"column",gap:3}}>
                <label style={{fontSize:11,color:"#a0a8c0"}}>{lbl}</label>
                <input style={{...S.kpLineInput,display:"block"}} value={val} onChange={e=>setter(e.target.value)}/>
              </div>
            ))}
          </div>
        </div>

        <div style={{fontSize:11,color:"#b0b8cc",marginTop:20,borderTop:"0.5px solid #e8ebf4",paddingTop:12}}>
          Данное коммерческое предложение носит информационный характер и не является публичной офертой.
        </div>
      </div>
    </div>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("calc");
  const [menuDishes, setMenuDishes] = useState([]);
  const [kpData, setKpData] = useState({rows:[], event:"", guests:""});

  const handleAddToMenu = (dish) => {
    setMenuDishes(prev=>[...prev, dish]);
    setTab("menu");
  };

  const handleToKP = (eventName, guests) => {
    setKpData({
      rows: menuDishes.map(d=>({name:d.name,cat:d.cat,qty:d.portions,price:d.price,note:""})),
      event: eventName,
      guests
    });
    setTab("kp");
  };

  const TABS = [
    {id:"calc", label:"Калькулятор блюда"},
    {id:"menu", label:"Меню мероприятия"},
    {id:"kp",   label:"Коммерческое предложение"},
  ];

  return (
    <div style={S.app}>
      <div style={S.tabs}>
        {TABS.map(t=>(
          <button key={t.id} style={S.tab(tab===t.id)} onClick={()=>setTab(t.id)}>
            {t.label}
            {t.id==="menu" && menuDishes.length>0 && (
              <span style={{marginLeft:6,background:"#4a7cf7",color:"#fff",borderRadius:10,fontSize:10,padding:"1px 6px",fontWeight:700}}>{menuDishes.length}</span>
            )}
          </button>
        ))}
      </div>
      {tab==="calc" && <CalcTab onAddToMenu={handleAddToMenu}/>}
      {tab==="menu" && <MenuTab dishes={menuDishes} setDishes={setMenuDishes} onToKP={handleToKP}/>}
      {tab==="kp"   && <KPTab initRows={kpData.rows} initEvent={kpData.event} initGuests={kpData.guests}/>}
    </div>
  );
}
