(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const modal = $("#toolModal"), modalTitle=$("#modalTitle"), modalKicker=$("#modalKicker"), modalContent=$("#modalContent"), toastEl=$("#toast");
  $("#year").textContent = new Date().getFullYear();
  let toastTimer;
  function toast(message){toastEl.textContent=message;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2800)}
  function safeNum(v){if(v==null||String(v).trim()==="")return null;const n=Number(v);return Number.isFinite(n)?n:null}
  function fmt(n,d=2){return Number(n).toLocaleString("en-IN",{maximumFractionDigits:d})}
  function field(label,id,type="number",value="",extra=""){return '<div class="field"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" value="'+value+'" '+extra+'></div>'}
  function selectField(label,id,options){return '<div class="field"><label for="'+id+'">'+label+'</label><select id="'+id+'">'+options.map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join("")+'</select></div>'}
  function panel(label,value,note=""){return '<div class="result-panel"><div class="result-label">'+label+'</div><div class="result-value">'+value+'</div>'+(note?'<div class="result-note">'+note+'</div>':"")+'</div>'}
  function openTool(name,syncUrl=true){const tools={image:renderImage,imageConverter:renderImageConverter,pdf:renderPdf,age:renderAge,percentage:renderPercentage,emi:renderEmi,words:renderWords,qr:renderQr,units:renderUnits,gst:renderGst,invoice:renderInvoice};if(!tools[name])return;if(syncUrl){const route=toolRoutes[name];if(route&&location.pathname!==route)history.pushState({tool:name},"",route)}applyToolSeo(name);saveRecentTool(name);modalContent.innerHTML="";modalTitle.textContent=({image:"Image Tools",imageConverter:"Image Format Converter",pdf:"PDF Tools",age:"Age Calculator",percentage:"Percentage Calculator",emi:"EMI Calculator",words:"Word Counter",qr:"QR Code Generator",units:"Unit Converter",gst:"GST Calculator",invoice:"Invoice Generator"})[name];modalKicker.textContent="SMART TOOL / "+name.toUpperCase();modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";tools[name]();$("#closeModal").focus()}
  function closeTool(syncUrl=true){if(syncUrl&&location.pathname!=="/"){history.pushState({tool:null},"","/")}applyToolSeo(null);modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";modalContent.innerHTML=""}
  document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();openTool(b.dataset.tool)}));
  const recentToolsEl=$("#recentTools"),recentSection=$("#recentSection"),recentStorageKey="smarttools-recent-v1";
  const toolLabels={image:"Image Tools",imageConverter:"Image Format Converter",pdf:"PDF Tools",age:"Age Calculator",percentage:"Percentage Calculator",emi:"EMI Calculator",words:"Word Counter",qr:"QR Code Generator",units:"Unit Converter",gst:"GST Calculator",invoice:"Invoice Generator"};
  function readRecentTools(){try{const saved=JSON.parse(localStorage.getItem(recentStorageKey)||"[]");return Array.isArray(saved)?saved.filter(name=>Object.prototype.hasOwnProperty.call(toolLabels,name)).slice(0,5):[]}catch{return []}}
  function renderRecentTools(){const names=readRecentTools();recentSection.hidden=names.length===0;recentToolsEl.innerHTML="";names.forEach(name=>{const button=document.createElement("button");button.type="button";button.className="recent-tool";button.textContent=toolLabels[name];button.addEventListener("click",()=>openTool(name));recentToolsEl.appendChild(button)})}
  function saveRecentTool(name){const names=[name,...readRecentTools().filter(item=>item!==name)].slice(0,5);try{localStorage.setItem(recentStorageKey,JSON.stringify(names))}catch{}renderRecentTools()}
  $("#clearRecent").addEventListener("click",()=>{try{localStorage.removeItem(recentStorageKey)}catch{}renderRecentTools()});
  renderRecentTools();
  const smartSearch=$("#smartSearch"),searchStatus=$("#searchStatus"),searchEmpty=$("#searchEmpty");
  function filterTools(){
    const query=smartSearch.value.trim().toLowerCase();
    let shown=0,firstMatch=null;
    document.querySelectorAll(".tool-card[data-tool]").forEach(card=>{
      const toolName=(card.querySelector("strong")?.textContent||"").trim().toLowerCase();
      const match=!query||toolName.includes(query);
      card.hidden=!match;
      if(match){shown++;if(!firstMatch)firstMatch=card}
    });
    searchStatus.textContent=query?(shown+" tool"+(shown===1?"":"s")+" found"):"Showing all 11 tools";
    searchEmpty.hidden=shown!==0;
    return {shown,firstMatch};
  }
  smartSearch.addEventListener("input",filterTools);
  smartSearch.addEventListener("keydown",event=>{
    if(event.key==="Enter"){
      const result=filterTools();
      if(result.shown===1&&result.firstMatch)result.firstMatch.click();
    }
    if(event.key==="Escape"){smartSearch.value="";filterTools();smartSearch.blur()}
  });
  $("#closeModal").addEventListener("click",closeTool);modal.addEventListener("click",e=>{if(e.target===modal)closeTool()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeTool()});

  function renderAge(){
    modalContent.innerHTML='<div class="field-grid">'+field("Date of birth","birthDate","date","","required")+field("Calculate age on","asOfDate","date",localDate())+'</div><button class="tool-btn" id="calcAge">Calculate age ↗</button><div id="ageResult"></div><p class="hint">Choose a birth date and the date you want to calculate the age on.</p>';
    $("#asOfDate").value=localDate();
    $("#calcAge").onclick=()=>{const b=$("#birthDate").value,a=$("#asOfDate").value,out=$("#ageResult");if(!b){toast("Please choose your date of birth.");return}const birth=parseDate(b),asof=parseDate(a);if(!birth||!asof||birth>asof){out.innerHTML=panel("Check your dates","Invalid date","The calculation date must be on or after your date of birth.");return}
      let totalMonths=(asof.getFullYear()-birth.getFullYear())*12+asof.getMonth()-birth.getMonth();const monthAnniversary=count=>{const monthIndex=birth.getMonth()+count,year=birth.getFullYear()+Math.floor(monthIndex/12),month=monthIndex%12;return new Date(year,month,Math.min(birth.getDate(),daysInMonth(year,month)))};while(totalMonths>0&&monthAnniversary(totalMonths)>asof)totalMonths--;const anniversary=monthAnniversary(totalMonths),y=Math.floor(totalMonths/12),m=totalMonths%12,d=Math.floor((Date.UTC(asof.getFullYear(),asof.getMonth(),asof.getDate())-Date.UTC(anniversary.getFullYear(),anniversary.getMonth(),anniversary.getDate()))/86400000)
      const totalDays=Math.floor((Date.UTC(asof.getFullYear(),asof.getMonth(),asof.getDate())-Date.UTC(birth.getFullYear(),birth.getMonth(),birth.getDate()))/86400000);
      out.innerHTML=panel("Your age",y+" years, "+m+" months, "+d+" days")+'<div class="result-grid age-result-grid"><div class="result-chip"><span>Total months</span><b>'+fmt(y*12+m)+'</b></div><div class="result-chip"><span>Total weeks</span><b>'+fmt(Math.floor(totalDays/7))+'</b></div><div class="result-chip"><span>Total days</span><b>'+fmt(totalDays)+'</b></div></div>'};
    ["birthDate","asOfDate"].forEach(id=>$("#"+id).addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("#calcAge").click()}}));
  }
  function localDate(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
  function parseDate(s){if(!s)return null;const p=s.split("-").map(Number);if(p.length!==3)return null;const d=new Date(p[0],p[1]-1,p[2]);return d.getFullYear()===p[0]&&d.getMonth()===p[1]-1&&d.getDate()===p[2]?d:null}
  function daysInMonth(y,m){return new Date(y,m+1,0).getDate()}

  function renderPercentage(){
    modalContent.innerHTML=selectField("Calculation","pctMode",[["simple","What is X% of Y?"],["is","X is what percent of Y?"],["change","Percentage change from X to Y"],["discount","Discount: price after X% off"]])+'<div class="field-grid">'+field("X / Percentage","pctX","number","10",'step="any"')+field("Y / Value","pctY","number","500",'step="any"')+'</div><button class="tool-btn" id="calcPct">Calculate ↗</button><div id="pctResult"></div>';
    $("#calcPct").onclick=()=>{const x=safeNum($("#pctX").value),y=safeNum($("#pctY").value),mode=$("#pctMode").value;if(x===null||y===null){toast("Enter both numbers first.");return}if(mode==="discount"&&(x<0||x>100||y<0)){toast("Enter a discount from 0% to 100% and a non-negative original price.");return}let v,label,note="";if(mode==="simple"){v=x/100*y;label=fmt(x)+"% of "+fmt(y)}else if(mode==="is"){if(y===0){toast("Y cannot be zero for this calculation.");return}v=x/y*100;label=fmt(x)+" is "+fmt(v)+"% of "+fmt(y)}else if(mode==="change"){if(x===0){toast("Starting value cannot be zero.");return}v=(y-x)/Math.abs(x)*100;label="Percentage change";note=(v>0?"Increase: ":v<0?"Decrease: ":"No change: ")+fmt(Math.abs(v))+"%"}else{v=y-(y*x/100);label="Price after discount";note="You save "+fmt(y*x/100)}$("#pctResult").innerHTML=panel(label,fmt(v)+(mode==="is"||mode==="change"?"%":""),note)};
    $("#pctMode").onchange=()=>{const m=$("#pctMode").value;$("#pctX").previousElementSibling.textContent=m==="simple"?"Percentage (X)":m==="discount"?"Discount percentage / X":m==="is"?"Value / X":"Starting value / X";$("#pctY").previousElementSibling.textContent=m==="change"?"Ending value / Y":m==="discount"?"Original price / Y":m==="simple"?"Value (Y)":"Value / Y";if(m==="simple"){$("#pctX").value="10";$("#pctY").value="500"}};
  }
  function renderEmi(){
    modalContent.innerHTML='<div class="field-grid">'+field("Loan amount (₹)","loanAmount","number","500000",'min="0" step="any"')+field("Annual interest rate (%)","loanRate","number","9",'min="0" step="any"')+field("Loan tenure (years)","loanYears","number","5",'min="0.1" step="any"')+'</div><button class="tool-btn" id="calcEmi">Calculate EMI ↗</button><div id="emiResult"></div><p class="hint">Estimate only. Actual lender payments may include fees, insurance, and other charges.</p>';
    $("#calcEmi").onclick=()=>{const P=safeNum($("#loanAmount").value),annual=safeNum($("#loanRate").value),years=safeNum($("#loanYears").value);if(P===null||annual===null||years===null||P<=0||annual<0||years<=0){toast("Enter a positive loan amount and tenure, with a valid interest rate.");return}const n=Math.round(years*12);if(!Number.isSafeInteger(n)||n<1){toast("Loan tenure must be at least one month and within a valid range.");return}const r=annual/1200,emi=r===0?P/n:P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1),total=emi*n,interest=total-P;if(!Number.isFinite(emi)||!Number.isFinite(total)){toast("These values are too large to calculate. Please enter smaller values.");return}$("#emiResult").innerHTML=panel("Estimated monthly EMI","₹"+fmt(emi))+'<div class="result-grid emi-result-grid"><div class="result-chip"><span>Principal amount</span><b>₹'+fmt(P)+'</b></div><div class="result-chip"><span>Total interest</span><b>₹'+fmt(interest)+'</b></div><div class="result-chip"><span>Total repayment</span><b>₹'+fmt(total)+'</b></div></div>'};
  }
  function renderGst(){
    modalContent.innerHTML=selectField("GST calculation","gstMode",[["add","Add GST (price before GST)"],["remove","Remove GST (price includes GST)"]])+'<div class="field-grid">'+field("Amount before GST (₹)","gstAmount","number","1000",'min="0" step="any"')+selectField("GST rate","gstRate",[["0","0%"],["0.25","0.25%"],["3","3%"],["5","5%"],["12","12%"],["18","18%"],["28","28%"]])+'</div><button type="button" class="tool-btn" id="calcGst">Calculate GST ↗</button><div id="gstResult" aria-live="polite"></div><p class="hint">Choose the applicable GST rate for your goods or service. This calculator provides an estimate; confirm the correct rate and tax treatment for your transaction.</p>';
    const amountInput=$("#gstAmount"), modeSelect=$("#gstMode"), rateSelect=$("#gstRate"), result=$("#gstResult"), calcButton=$("#calcGst");
    rateSelect.value="18";
    function calculateGst(){
      const amountText=amountInput.value.trim(), amount=safeNum(amountText), rate=safeNum(rateSelect.value), mode=modeSelect.value;
      if(amountText===""||amount===null||amount<0||rate===null){
        result.innerHTML=panel("Check your amount","Enter a valid amount of ₹0 or more.");
        return;
      }
      const taxable=mode==="add"?amount:amount/(1+rate/100);
      const tax=mode==="add"?amount*rate/100:amount-taxable;
      const total=mode==="add"?amount+tax:amount;
      result.innerHTML=panel(mode==="add"?"Total including GST":"Taxable amount before GST","₹"+fmt(mode==="add"?total:taxable))+'<div class="result-grid"><div class="result-chip"><span>Taxable amount</span><b>₹'+fmt(taxable)+'</b></div><div class="result-chip"><span>GST ('+fmt(rate,2)+'%)</span><b>₹'+fmt(tax)+'</b></div><div class="result-chip"><span>Total amount</span><b>₹'+fmt(total)+'</b></div></div>';
    }
    calcButton.onclick=calculateGst;
    amountInput.addEventListener("input",calculateGst);
    amountInput.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();calculateGst()}});
    modeSelect.addEventListener("change",()=>{amountInput.previousElementSibling.textContent=modeSelect.value==="add"?"Amount before GST (₹)":"Amount including GST (₹)";calculateGst();});
    rateSelect.addEventListener("change",calculateGst);
    calculateGst();
  }

  function renderInvoice(){
    const today=localDate();
    const invoiceNo="INV-"+today.replace(/-/g,"")+"-001";
    modalContent.innerHTML =
      '<p class="hint invoice-intro">Create a clean invoice, calculate GST and discount automatically, then download it as a PDF or print it. Your entries stay in this browser.</p>'+
      '<div class="invoice-section-title">Your business</div>'+
      '<div class="field-grid">'+field("Business / shop name","invBusiness","text","","placeholder=\"e.g. Shree Enterprise\" required")+field("Business phone number","invContact","tel","","placeholder=\"10-digit phone number\" inputmode=\"numeric\" maxlength=\"10\" pattern=\"[0-9]{10}\"")+field("Business address","invAddress","text","","placeholder=\"Address\"")+field("GSTIN (optional)","invGstin","text","","placeholder=\"GST identification number\" maxlength=\"15\"")+'</div>'+
      '<div class="invoice-section-title">Bill to</div>'+
      '<div class="field-grid">'+field("Customer name","invCustomer","text","","placeholder=\"Customer / company name\" required")+field("Customer phone number","invCustomerContact","tel","","placeholder=\"10-digit phone number\" inputmode=\"numeric\" maxlength=\"10\" pattern=\"[0-9]{10}\"")+field("Customer address","invCustomerAddress","text","","placeholder=\"Billing address\"")+field("Invoice number","invNumber","text",invoiceNo,'maxlength="40"')+field("Invoice date","invDate","date",today)+field("Due date","invDue","date",today)+'</div>'+
      '<div class="invoice-section-title">Items / services</div>'+
      '<div class="invoice-items-wrap"><table class="invoice-items-table"><thead><tr><th>Item / service</th><th>Qty</th><th>Rate (₹)</th><th>Amount</th><th></th></tr></thead><tbody id="invItems"></tbody></table></div>'+
      '<div class="button-row invoice-controls"><button type="button" class="tool-btn secondary" id="invAddItem">+ Add item</button></div>'+
      '<div class="field-grid invoice-options">'+selectField("GST rate","invGstRate",[["0","No GST (0%)"],["0.25","0.25%"],["3","3%"],["5","5%"],["12","12%"],["18","18%"],["28","28%"]])+field("Discount (%)","invDiscount","number","0",'min="0" max="100" step="any"')+'</div>'+
      '<div class="field"><label for="invNotes">Notes / payment instructions (optional)</label><textarea id="invNotes" rows="3" placeholder="Thank you for your business. Payment details…"></textarea></div>'+
      '<div id="invTotals" class="invoice-totals"></div>'+
      '<div class="button-row invoice-actions"><button type="button" class="tool-btn" id="invDownload">Download PDF ↓</button><button type="button" class="tool-btn secondary" id="invPrint">Print invoice ↗</button></div>'+
      '<p class="hint">Before sending, verify your business details, invoice number, applicable GST rate and tax rules. This tool creates a basic invoice and does not verify tax compliance.</p>';
    const businessPhoneInput=$("#invContact");
    const customerContactInput=$("#invCustomerContact");
    [businessPhoneInput,customerContactInput].forEach(input=>{
      input.addEventListener("input",()=>{
        input.value=input.value.replace(/\D/g,"").slice(0,10);
      });
    });
    const itemsBody=$("#invItems");
    let nextItemId=0;
    function addItem(name,qty,rate){
      const id=++nextItemId, tr=document.createElement("tr");
      tr.dataset.itemId=String(id);
      tr.innerHTML='<td><input class="inv-item-name" aria-label="Item or service name" type="text" placeholder="Item / service" value="'+(name||"")+'"></td><td><input class="inv-item-qty" aria-label="Quantity" type="number" min="0" step="any" value="'+(qty||"1")+'"></td><td><input class="inv-item-rate" aria-label="Rate in rupees" type="number" min="0" step="any" value="'+(rate||"0")+'"></td><td class="inv-line-total">₹0.00</td><td><button type="button" class="inv-remove" aria-label="Remove item" title="Remove item">×</button></td>';
      itemsBody.appendChild(tr);
      tr.querySelectorAll("input").forEach(input=>input.addEventListener("input",updateInvoice));
      tr.querySelector(".inv-remove").addEventListener("click",()=>{if(itemsBody.children.length===1){tr.querySelector(".inv-item-name").value="";tr.querySelector(".inv-item-qty").value="1";tr.querySelector(".inv-item-rate").value="0"}else tr.remove();updateInvoice()});
      updateInvoice();
    }
    function esc(value){return String(value==null?"":value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
    function readInvoice(){
      const rows=Array.from(itemsBody.querySelectorAll("tr")).map(tr=>({
        name:tr.querySelector(".inv-item-name").value.trim(),
        qty:safeNum(tr.querySelector(".inv-item-qty").value),
        rate:safeNum(tr.querySelector(".inv-item-rate").value)
      })).map(item=>({...item,amount:item.name&&item.qty!==null&&item.rate!==null?item.qty*item.rate:0}));
      const subtotal=rows.reduce((sum,item)=>sum+item.amount,0);
      const discountInput=safeNum($("#invDiscount").value),discountPct=discountInput===null?0:discountInput;
      const discount=subtotal*discountPct/100;
      const taxable=Math.max(0,subtotal-discount);
      const gstRate=safeNum($("#invGstRate").value)||0;
      const tax=taxable*gstRate/100;
      return {business:$("#invBusiness").value.trim(),contact:$("#invContact").value.trim(),address:$("#invAddress").value.trim(),gstin:$("#invGstin").value.trim(),customer:$("#invCustomer").value.trim(),customerContact:$("#invCustomerContact").value.trim(),customerAddress:$("#invCustomerAddress").value.trim(),number:$("#invNumber").value.trim()||"INVOICE",date:$("#invDate").value,due:$("#invDue").value,notes:$("#invNotes").value.trim(),rows:rows,subtotal:subtotal,discountPct:discountPct,discount:discount,taxable:taxable,gstRate:gstRate,tax:tax,total:taxable+tax};
    }
    function updateInvoice(){
      const data=readInvoice();
      Array.from(itemsBody.querySelectorAll("tr")).forEach((tr,i)=>{const item=data.rows[i];tr.querySelector(".inv-line-total").textContent="₹"+fmt(item.amount,2)});
      $("#invTotals").innerHTML='<div class="invoice-total-row"><span>Subtotal</span><b>₹'+fmt(data.subtotal,2)+'</b></div>'+
        (data.discountPct>0?'<div class="invoice-total-row"><span>Discount ('+fmt(data.discountPct,2)+'%)</span><b>− ₹'+fmt(data.discount,2)+'</b></div>':'')+
        '<div class="invoice-total-row"><span>Taxable amount</span><b>₹'+fmt(data.taxable,2)+'</b></div>'+
        (data.gstRate>0?'<div class="invoice-total-row"><span>GST ('+fmt(data.gstRate,2)+'%)</span><b>₹'+fmt(data.tax,2)+'</b></div>':'')+
        '<div class="invoice-total-row invoice-grand-total"><span>Total due</span><b>₹'+fmt(data.total,2)+'</b></div>';
    }
    function validInvoice(){
      const data=readInvoice();
      if(!data.business){toast("Enter your business or shop name first.");$("#invBusiness").focus();return null}
      if(!data.customer){toast("Enter the customer name first.");$("#invCustomer").focus();return null}
      if(data.contact&&!/^\d{10}$/.test(data.contact)){toast("Enter a valid 10-digit business phone number or leave it blank.");businessPhoneInput.focus();return null}
      if(data.customerContact&&!/^\d{10}$/.test(data.customerContact)){toast("Enter a valid 10-digit customer phone number or leave it blank.");customerContactInput.focus();return null}
      if(!data.number){toast("Enter an invoice number.");$("#invNumber").focus();return null}
      if(!data.rows.some(item=>item.name&&item.qty>0)){toast("Add at least one named item with quantity above zero.");return null}
      if(data.rows.some(item=>item.name&&(item.qty===null||item.rate===null||item.qty<0||item.rate<0))||data.discountPct<0||data.discountPct>100){toast("Please check item quantities, rates and discount (0–100%).");return null}
      return data;
    }
    function buildInvoiceHtml(data){
      const rows=data.rows.filter(item=>item.name&&item.qty>0).map(item=>'<tr><td>'+esc(item.name)+'</td><td>'+fmt(item.qty,3)+'</td><td>₹'+fmt(item.rate,2)+'</td><td>₹'+fmt(item.amount,2)+'</td></tr>').join("");
      const detail=(label,value)=>value?'<p><strong>'+label+':</strong> '+esc(value)+'</p>':"";
      return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(data.number)+'</title><style>body{font:14px Arial,sans-serif;color:#222;margin:36px}h1{color:#d95e0b;margin-bottom:6px}h2{font-size:16px;margin-top:28px}p{margin:5px 0;line-height:1.45}.columns{display:flex;gap:40px;justify-content:space-between}.columns>div{flex:1}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border-bottom:1px solid #ddd;padding:10px 8px;text-align:left}th{background:#fff4eb}.totals{width:min(100%,340px);margin:20px 0 0 auto}.totals p{display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding:7px 0}.totals .grand{font-size:19px;font-weight:bold;color:#d95e0b}.notes{white-space:pre-wrap;margin-top:24px}@media print{body{margin:15mm}}</style></head><body><h1>INVOICE</h1><p><strong>Invoice #:</strong> '+esc(data.number)+'</p><p><strong>Date:</strong> '+esc(data.date||"—")+' &nbsp; <strong>Due:</strong> '+esc(data.due||"—")+'</p><div class="columns"><div><h2>From</h2><p><strong>'+esc(data.business)+'</strong></p>'+detail("Address",data.address)+detail("Contact",data.contact)+detail("GSTIN",data.gstin)+'</div><div><h2>Bill to</h2><p><strong>'+esc(data.customer)+'</strong></p>'+detail("Address",data.customerAddress)+detail("Contact",data.customerContact)+'</div></div><table><thead><tr><th>Item / service</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead><tbody>'+rows+'</tbody></table><div class="totals"><p><span>Subtotal</span><strong>₹'+fmt(data.subtotal,2)+'</strong></p>'+(data.discountPct>0?'<p><span>Discount ('+fmt(data.discountPct,2)+'%)</span><strong>− ₹'+fmt(data.discount,2)+'</strong></p>':"")+'<p><span>Taxable amount</span><strong>₹'+fmt(data.taxable,2)+'</strong></p>'+(data.gstRate>0?'<p><span>GST ('+fmt(data.gstRate,2)+'%)</span><strong>₹'+fmt(data.tax,2)+'</strong></p>':"")+'<p class="grand"><span>Total due</span><strong>₹'+fmt(data.total,2)+'</strong></p></div>'+(data.notes?'<div class="notes"><h2>Notes / payment instructions</h2>'+esc(data.notes)+'</div>':"")+'<p style="margin-top:32px;color:#777">Thank you for your business.</p></body></html>';
    }
    $("#invAddItem").onclick=()=>addItem("","1","0");
    ["invDiscount","invGstRate","invBusiness","invContact","invAddress","invGstin","invCustomer","invCustomerContact","invCustomerAddress","invNumber","invDate","invDue","invNotes"].forEach(id=>{const el=$("#"+id);el.addEventListener("input",updateInvoice);el.addEventListener("change",updateInvoice)});
    $("#invDownload").onclick=()=>{
      const data=validInvoice();if(!data)return;
      if(!window.jspdf||!window.jspdf.jsPDF){toast("PDF library did not load. Please check your internet and try Print invoice.");return}
      const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
      const left=15,right=195;let y=18;
      doc.setFont("helvetica","bold");doc.setFontSize(22);doc.setTextColor(217,94,11);doc.text("INVOICE",left,y);
      doc.setFontSize(10);doc.setTextColor(45,45,45);y+=9;doc.text("Invoice #: "+data.number,left,y);doc.text("Invoice date: "+(data.date||"-"),right,y,{align:"right"});y+=6;doc.text("Due date: "+(data.due||"-"),right,y,{align:"right"});
      y+=9;doc.setFont("helvetica","bold");doc.text("FROM",left,y);doc.text("BILL TO",110,y);y+=6;doc.setFont("helvetica","normal");
      const from=[data.business,data.address,data.contact,data.gstin?"GSTIN: "+data.gstin:""].filter(Boolean);
      const to=[data.customer,data.customerAddress,data.customerContact].filter(Boolean);
      const fromLines=doc.splitTextToSize(from.join("\n"),80),toLines=doc.splitTextToSize(to.join("\n"),75);
      doc.text(fromLines,left,y);doc.text(toLines,110,y);y+=Math.max(fromLines.length,toLines.length)*5+7;
      const tableRows=data.rows.filter(item=>item.name&&item.qty>0).map(item=>[item.name,fmt(item.qty,3),"Rs. "+fmt(item.rate,2),"Rs. "+fmt(item.amount,2)]);
      if(typeof doc.autoTable==="function"){
        doc.autoTable({startY:y,head:[["Item / service","Qty","Rate","Amount"]],body:tableRows,theme:"grid",styles:{fontSize:9,cellPadding:3},headStyles:{fillColor:[255,240,228],textColor:[80,55,40]},columnStyles:{1:{halign:"right"},2:{halign:"right"},3:{halign:"right"}}});
        y=doc.lastAutoTable.finalY+8;
      }else{
        doc.setFont("helvetica","bold");doc.text("Item / service",left,y);doc.text("Qty",120,y,{align:"right"});doc.text("Rate",153,y,{align:"right"});doc.text("Amount",right,y,{align:"right"});y+=6;doc.setFont("helvetica","normal");
        tableRows.forEach(row=>{const lines=doc.splitTextToSize(row[0],85);if(y+Math.max(lines.length*4,6)>270){doc.addPage();y=18}doc.text(lines,left,y);doc.text(row[1],120,y,{align:"right"});doc.text(row[2],153,y,{align:"right"});doc.text(row[3],right,y,{align:"right"});y+=Math.max(lines.length*4,6)+2});
        y+=3;
      }
      if(y>250){doc.addPage();y=18}
      doc.setFont("helvetica","normal");doc.setFontSize(10);
      const summaryRows=[["Subtotal","Rs. "+fmt(data.subtotal,2)]];if(data.discountPct>0)summaryRows.push(["Discount ("+fmt(data.discountPct,2)+"%)","- Rs. "+fmt(data.discount,2)]);summaryRows.push(["Taxable amount","Rs. "+fmt(data.taxable,2)]);if(data.gstRate>0)summaryRows.push(["GST ("+fmt(data.gstRate,2)+"%)","Rs. "+fmt(data.tax,2)]);summaryRows.forEach(pair=>{doc.text(pair[0],125,y);doc.text(pair[1],right,y,{align:"right"});y+=6});
      doc.setFont("helvetica","bold");doc.setFontSize(13);doc.setTextColor(217,94,11);doc.text("TOTAL DUE",125,y+2);doc.text("Rs. "+fmt(data.total,2),right,y+2,{align:"right"});y+=12;
      if(data.notes){doc.setFont("helvetica","bold");doc.setFontSize(10);doc.setTextColor(45,45,45);doc.text("Notes / payment instructions",left,y);y+=6;doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(doc.splitTextToSize(data.notes,175),left,y)}
      doc.save((data.number.replace(/[^a-z0-9_-]/gi,"-")||"invoice")+".pdf");
      toast("Invoice PDF downloaded.");
    };
    $("#invPrint").onclick=()=>{const data=validInvoice();if(!data)return;const win=window.open("","_blank");if(!win){toast("Please allow pop-ups to print the invoice.");return}win.document.open();win.document.write(buildInvoiceHtml(data));win.document.close();win.focus();setTimeout(()=>win.print(),350)};
    addItem("Product / service","1","1000");
    updateInvoice();
  }

  function renderWords(){
    modalContent.innerHTML='<div class="field"><label for="wordText">Paste or type your text</label><textarea id="wordText" placeholder="Start typing here…"></textarea></div><div class="result-grid"><div class="result-chip"><span>Words</span><b id="wordCount">0</b></div><div class="result-chip"><span>Characters</span><b id="charCount">0</b></div><div class="result-chip"><span>No spaces</span><b id="charNoSpace">0</b></div><div class="result-chip"><span>Sentences</span><b id="sentenceCount">0</b></div><div class="result-chip"><span>Paragraphs</span><b id="paragraphCount">0</b></div><div class="result-chip"><span>Reading time</span><b id="readTime">0 min</b></div></div><div class="button-row"><button class="tool-btn secondary" id="clearWords">Clear text</button><button class="tool-btn secondary" id="copyWords">Copy stats</button></div>';
    const input=$("#wordText");function count(){const s=input.value.trim(),words=s?s.split(/\s+/u).filter(Boolean):[],sentences=s?s.split(/[.!?]+(?:\s|$)/u).filter(x=>x.trim()).length:0,paragraphs=s?s.split(/\n\s*\n/u).filter(x=>x.trim()).length:0;$("#wordCount").textContent=fmt(words.length,0);const chars=Array.from(input.value);$("#charCount").textContent=fmt(chars.length,0);$("#charNoSpace").textContent=fmt(chars.filter(ch=>!/\s/u.test(ch)).length,0);$("#sentenceCount").textContent=fmt(sentences,0);$("#paragraphCount").textContent=fmt(paragraphs,0);$("#readTime").textContent=words.length?Math.max(1,Math.ceil(words.length/200))+" min":"0 min"}input.addEventListener("input",count);$("#clearWords").onclick=()=>{input.value="";count();input.focus()};$("#copyWords").onclick=()=>{const t="Words: "+$("#wordCount").textContent+"\nCharacters: "+$("#charCount").textContent+"\nCharacters (no spaces): "+$("#charNoSpace").textContent+"\nSentences: "+$("#sentenceCount").textContent+"\nParagraphs: "+$("#paragraphCount").textContent+"\nReading time: "+$("#readTime").textContent;copyText(t)};
  }
  function renderUnits(){
    const groups={Length:[["mm","Millimeters",.001],["cm","Centimeters",.01],["m","Meters",1],["km","Kilometers",1000],["in","Inches",.0254],["ft","Feet",.3048],["yd","Yards",.9144],["mi","Miles",1609.344]],Weight:[["mg","Milligrams",.000001],["g","Grams",.001],["kg","Kilograms",1],["t","Metric tonnes",1000],["oz","Ounces",.028349523125],["lb","Pounds",.45359237]],Volume:[["ml","Milliliters",.001],["l","Liters",1],["tsp","Teaspoons",.00492892],["tbsp","Tablespoons",.0147868],["cup","US cups",.236588]],Time:[["sec","Seconds",1],["min","Minutes",60],["hr","Hours",3600],["day","Days",86400],["week","Weeks",604800]]};
    const opts=arr=>arr.map(x=>[x[0],x[1]]);modalContent.innerHTML=selectField("Category","unitCategory",[["Length","Length"],["Weight","Weight"],["Volume","Volume"],["Time","Time"],["Temperature","Temperature"]])+'<div class="field-grid">'+field("Value","unitValue","number","1",'step="any"')+selectField("From","unitFrom",opts(groups.Length))+'</div>'+selectField("To","unitTo",opts(groups.Length))+'<div id="unitResult"></div>';
    function fill(){const cat=$("#unitCategory").value,arr=groups[cat]||[];const f=$("#unitFrom"),t=$("#unitTo");if(cat==="Temperature"){f.innerHTML=[["C","Celsius"],["F","Fahrenheit"],["K","Kelvin"]].map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("");t.innerHTML=f.innerHTML;t.value="F"}else{const o=opts(arr);f.innerHTML=o.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("");t.innerHTML=f.innerHTML;t.value=o[Math.min(1,o.length-1)][0]}convert()}
    function convert(){const n=safeNum($("#unitValue").value);if(n===null){$("#unitResult").innerHTML="";return}const cat=$("#unitCategory").value;let val;if(cat==="Temperature"){const from=$("#unitFrom").value,to=$("#unitTo").value,c=from==="C"?n:from==="F"?(n-32)*5/9:n-273.15;if(c< -273.15-1e-9){$("#unitResult").innerHTML=panel("Invalid temperature","Below absolute zero","Enter a physically valid temperature.");return}val=to==="C"?c:to==="F"?c*9/5+32:c+273.15}else{const arr=groups[cat],a=arr.find(x=>x[0]===$("#unitFrom").value),b=arr.find(x=>x[0]===$("#unitTo").value);val=n*a[2]/b[2]}if(!Number.isFinite(val)){$("#unitResult").innerHTML=panel("Invalid value","Please enter a smaller number.");return}$("#unitResult").innerHTML=panel("Converted value",fmt(val,6)+" "+$("#unitTo").value.toUpperCase())}
    $("#unitCategory").onchange=fill;["unitValue","unitFrom","unitTo"].forEach(id=>$("#"+id).addEventListener(id==="unitValue"?"input":"change",convert));fill();
  }
  function renderQr(){
    modalContent.innerHTML='<div class="field"><label for="qrText">Website URL or text</label><input id="qrText" type="text" placeholder="https://example.com" value="https://example.com"></div><div class="field-grid">'+selectField("QR size","qrSize",[["160","Small — 160px"],["220","Medium — 220px"],["300","Large — 300px"]]).replace('<option value="220">Medium — 220px</option>','<option value="220" selected>Medium — 220px</option>')+selectField("Error correction","qrLevel",[["L","Low"],["M","Medium"],["Q","Quartile"],["H","High"]]).replace('<option value="Q">Quartile</option>','<option value="Q" selected>Quartile</option>')+'</div><button class="tool-btn" id="makeQr">Generate QR code ↗</button><div id="qrResult" class="qr-output"></div><p class="hint">The QR code is generated in your browser. Check the encoded link before sharing.</p>';
    $("#makeQr").onclick=()=>{const text=$("#qrText").value.trim();if(!text){toast("Enter a link or some text first.");return}if(typeof QRCode==="undefined"){toast("QR library did not load. Check your internet connection.");return}const out=$("#qrResult");out.innerHTML="";const box=document.createElement("div");out.appendChild(box);try{new QRCode(box,{text,width:Number($("#qrSize").value),height:Number($("#qrSize").value),correctLevel:QRCode.CorrectLevel[$("#qrLevel").value]});const dl=document.createElement("button");dl.className="tool-btn secondary";dl.textContent="Download PNG";dl.onclick=()=>{const img=box.querySelector("img"),canvas=box.querySelector("canvas"),url=img&&img.src?img.src:canvas?canvas.toDataURL("image/png"):"";if(!url){toast("Could not create a downloadable image.");return}downloadUrl(url,"smarttools-qr.png")};out.appendChild(dl)}catch(e){toast("Could not generate this QR code.")}};
  }
  function renderImageConverter(){
    modalContent.innerHTML=
      '<div class="drop-zone"><strong>Choose images to convert</strong><p>Select one or more JPG, PNG or WebP images. Your files stay in this browser.</p><input type="file" id="formatImages" accept="image/*" multiple></div>'+
      '<div class="field-grid">'+selectField("Convert all images to","formatOutput", [["image/jpeg","JPG"],["image/png","PNG"],["image/webp","WebP"]])+'</div>'+
      '<div class="button-row"><button type="button" class="tool-btn" id="convertFormats">Convert images ↗</button></div>'+
      '<div id="formatFileList" class="file-list" aria-live="polite">No images selected yet.</div>'+
      '<div id="formatResults" aria-live="polite"></div>'+
      '<p class="hint">PNG and WebP preserve transparency. JPG does not support transparent backgrounds, so transparent areas become white.</p>';
    const input=$("#formatImages"),fileList=$("#formatFileList"),results=$("#formatResults"),convertButton=$("#convertFormats");
    let resultUrls=[];
    function clearResults(){
      results.innerHTML="";
      resultUrls.forEach(url=>URL.revokeObjectURL(url));
      resultUrls=[];
    }
    input.addEventListener("change",()=>{
      clearResults();
      const files=Array.from(input.files||[]);
      fileList.textContent=files.length?files.map((file,index)=>(index+1)+". "+file.name+" ("+fmt(file.size/1024)+" KB)").join(" • "):"No images selected yet.";
    });
    convertButton.onclick=async()=>{
      const files=Array.from(input.files||[]);
      if(!files.length){toast("Choose at least one image first.");return}
      if(files.some(file=>!file.type.startsWith("image/")||!file.size)){
        toast("One or more selected files are not valid images.");return;
      }
      clearResults();
      const format=$("#formatOutput").value;
      const ext=format==="image/jpeg"?"jpg":format==="image/png"?"png":"webp";
      convertButton.disabled=true;
      convertButton.textContent="Converting…";
      let converted=0;
      try{
        for(const file of files){
          let sourceUrl="";
          try{
            sourceUrl=URL.createObjectURL(file);
            const imageElement=new Image();
            await new Promise((resolve,reject)=>{
              imageElement.onload=resolve;
              imageElement.onerror=()=>reject(new Error("Could not open "+file.name));
              imageElement.src=sourceUrl;
            });
            if(!imageElement.naturalWidth||!imageElement.naturalHeight)throw new Error("Could not read "+file.name);
            const canvas=document.createElement("canvas");
            canvas.width=imageElement.naturalWidth;
            canvas.height=imageElement.naturalHeight;
            const context=canvas.getContext("2d");
            if(!context)throw new Error("Image conversion is not supported by this browser.");
            if(format==="image/jpeg"){
              context.fillStyle="#fff";
              context.fillRect(0,0,canvas.width,canvas.height);
            }
            context.drawImage(imageElement,0,0);
            const blob=await new Promise(resolve=>canvas.toBlob(resolve,format,0.92));
            if(!blob||blob.type!==format)throw new Error("This browser could not export "+ext.toUpperCase()+" format.");
            const outputUrl=URL.createObjectURL(blob);
            resultUrls.push(outputUrl);
            const row=document.createElement("div");
            row.className="result-chip";
            row.style.marginTop="10px";
            const details=document.createElement("span");
            details.textContent=file.name+" → "+fmt(blob.size/1024)+" KB";
            const download=document.createElement("button");
            download.type="button";
            download.className="tool-btn secondary";
            download.textContent="Download "+ext.toUpperCase()+" ↓";
            download.addEventListener("click",()=>downloadUrl(outputUrl,(file.name.replace(/\.[^.]+$/,"")||"image")+"."+ext));
            row.append(details,download);
            results.appendChild(row);
            converted++;
          }catch(error){
            const message=document.createElement("p");
            message.className="hint";
            message.textContent=String(error&&error.message||("Could not convert "+file.name));
            results.appendChild(message);
          }finally{
            if(sourceUrl)URL.revokeObjectURL(sourceUrl);
          }
        }
        if(converted)toast(converted+" image(s) converted successfully.");
      }finally{
        convertButton.disabled=false;
        convertButton.textContent="Convert images ↗";
      }
    };
  }

  function renderImage(){
    modalContent.innerHTML='<div class="drop-zone"><strong>Choose an image</strong><p>JPG, PNG, WebP and other browser-supported image formats</p><input type="file" id="imageFile" accept="image/*"></div><div id="imageControls" hidden><div class="field-grid">'+selectField("Output format","imageFormat",[["image/jpeg","JPG"],["image/png","PNG"],["image/webp","WebP"]])+'<div class="field-pair">'+field("Compress image to","targetSize","number","100",'min="1" step="any"')+selectField("Size unit","targetUnit",[["KB","KB"],["MB","MB"]])+'</div><div class="field-pair">'+field("Width (px)","imageWidth","number","",'min="1"')+field("Height (px)","imageHeight","number","",'min="1"')+'</div></div><label class="field-label"><input type="checkbox" id="keepRatio" checked> Keep aspect ratio</label><div class="button-row"><button class="tool-btn" id="processImage">Compress image ↗</button></div><div id="imageResult"></div></div><p class="hint">Set a target as low as 1 KB (for example, 5 KB). The tool first reduces encoding quality and, if needed, dimensions to get as close as possible. Very small sizes can noticeably reduce image quality; exact size is not guaranteed.</p>';
    let img=null,originalName="image";
    $("#imageFile").onchange=()=>{const file=$("#imageFile").files[0];if(!file)return;if(!file.type.startsWith("image/")){toast("Choose a valid image file.");return}if(img&&img.src.startsWith("blob:"))URL.revokeObjectURL(img.src);originalName=file.name.replace(/\.[^.]+$/,"")||"image";img=new Image();img.onload=()=>{$("#imageControls").hidden=false;$("#imageWidth").value=img.naturalWidth;$("#imageHeight").value=img.naturalHeight;$("#imageResult").innerHTML=panel("Original image",fmt(file.size/1024)+" KB",img.naturalWidth+" × "+img.naturalHeight+" px")};img.onerror=()=>toast("This image could not be opened.");img.src=URL.createObjectURL(file)};
    $("#imageWidth").addEventListener("input",()=>{if($("#keepRatio").checked&&img&&img.naturalWidth){const w=safeNum($("#imageWidth").value);if(w>0)$("#imageHeight").value=Math.max(1,Math.round(w*img.naturalHeight/img.naturalWidth))}});
    $("#imageHeight").addEventListener("input",()=>{if($("#keepRatio").checked&&img&&img.naturalHeight){const h=safeNum($("#imageHeight").value);if(h>0)$("#imageWidth").value=Math.max(1,Math.round(h*img.naturalWidth/img.naturalHeight))}});
    function canvasBlob(canvas,type,quality){return new Promise(resolve=>canvas.toBlob(resolve,type,quality))}
    $("#processImage").onclick=async()=>{if(!img)return;let w=safeNum($("#imageWidth").value),h=safeNum($("#imageHeight").value);const size=safeNum($("#targetSize").value),unit=$("#targetUnit").value,format=$("#imageFormat").value;
      if(!size||size<=0){toast("Enter the desired image size.");return}
      const targetBytes=size*(unit==="MB"?1024*1024:1024);
      if(targetBytes<1024){toast("Desired size must be at least 1 KB.");return}
      if(!w||!h||w<1||h<1||w>12000||h>12000){toast("Enter valid dimensions between 1 and 12000 pixels.");return}
      const btn=$("#processImage");btn.disabled=true;btn.textContent="Compressing…";
      try{
        const canvas=document.createElement("canvas");let ctx,blob=null,quality=0.92,attempt=0;
        const draw=()=>{canvas.width=Math.max(1,Math.round(w));canvas.height=Math.max(1,Math.round(h));ctx=canvas.getContext("2d");if(format==="image/jpeg"){ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height)}ctx.drawImage(img,0,0,canvas.width,canvas.height)};
        draw();blob=await canvasBlob(canvas,format,quality);
        if(!blob)throw new Error("Could not export image in this format.");
        while(blob.size>targetBytes&&attempt<45){
          attempt++;
          if(format!=="image/png"&&quality>0.12){
            quality=Math.max(0.1,quality-0.08);
          }else{
            const scale=Math.min(0.9,Math.sqrt(targetBytes/blob.size)*0.92);
            const nextW=Math.max(1,Math.floor(w*scale)),nextH=Math.max(1,Math.floor(h*scale));
            if(nextW===w&&nextH===h)break;
            w=nextW;h=nextH;draw();quality=format==="image/png"?undefined:Math.max(0.1,quality-0.03);
          }
          blob=await canvasBlob(canvas,format,quality);
          if(!blob)throw new Error("Could not export image in this format.");
          if(w===1&&h===1&&blob.size>targetBytes)break;
        }
        const url=URL.createObjectURL(blob),ext=format==="image/jpeg"?"jpg":format==="image/png"?"png":"webp",met=blob.size<=targetBytes;
        $("#imageWidth").value=canvas.width;$("#imageHeight").value=canvas.height;
        const note="Output resolution: "+canvas.width+" × "+canvas.height+" px • "+(met?"Target size reached":"Could not reach target exactly");
        $("#imageResult").innerHTML=panel("Compressed image",fmt(blob.size/1024)+" KB",note)+'<div class="button-row"><button class="tool-btn" id="downloadImage">Download image</button></div>';
        $("#downloadImage").onclick=()=>downloadUrl(url,originalName+"-smarttools."+ext);
        if(!met)toast("Could not reach that size exactly. Try JPG/WebP or a slightly larger target.");
      }catch(err){toast(String(err&&err.message||"Image processing failed."))}
      finally{btn.disabled=false;btn.textContent="Compress image ↗"}
    };
  }
  function renderPdf(){
    modalContent.innerHTML =
      '<div class="pdf-intro"><p>Choose what you want to do. Follow the short steps below.</p></div>'+
      '<div class="field"><label for="pdfAction">What would you like to do?</label><select id="pdfAction">'+
      '<option value="merge">Join PDF files (Merge)</option><option value="split">Save selected pages (Extract)</option>'+
      '<option value="separate">Split into separate PDFs</option><option value="rotate">Rotate PDF pages</option>'+
      '<option value="optimize">Save a cleaned PDF (Optimize)</option></select></div>'+
      '<div class="pdf-help" id="pdfHelp" aria-live="polite"></div>'+
      '<div class="drop-zone"><strong id="pdfSelectTitle">Step 1 — Select PDF files</strong>'+
      '<p id="pdfSelectHint">Choose at least 2 PDF files to join. You can select multiple files together.</p>'+
      '<input type="file" id="pdfFiles" accept=".pdf,application/pdf" multiple></div>'+
      '<div id="pdfExtra"></div><div id="pdfFileNames" class="file-list" aria-live="polite">No files selected yet.</div>'+
      '<button type="button" class="tool-btn" id="processPdf">Step 2 — Create PDF</button>'+
      '<div id="pdfResult" aria-live="polite"></div>'+
      '<p class="hint">Your files are processed in this browser. They are not uploaded to a server. Some password-protected or damaged PDFs may not open.</p>';

    const action=$("#pdfAction"),input=$("#pdfFiles"),extra=$("#pdfExtra"),names=$("#pdfFileNames");
    const help=$("#pdfHelp"),selectTitle=$("#pdfSelectTitle"),selectHint=$("#pdfSelectHint");
    const result=$("#pdfResult"),processButton=$("#processPdf");
    let outputUrls=[];
    function clearOutput(){
      result.innerHTML="";
      outputUrls.forEach(url=>URL.revokeObjectURL(url));
      outputUrls=[];
    }
    function updateAction(){
      const mode=action.value;
      input.multiple=mode==="merge";
      input.value="";
      names.textContent="No files selected yet.";
      clearOutput();
      if(mode==="merge"){
        help.textContent="Merge joins all pages from your selected PDFs in the same order shown below.";
        selectTitle.textContent="Step 1 — Select 2 or more PDF files";
        selectHint.textContent="Hold Ctrl to select multiple files, or select them together in the file picker.";
        extra.innerHTML="";
      }else if(mode==="split"){
        help.textContent="Extract saves the selected pages together in one new PDF. Example: 1, 3-5.";
        selectTitle.textContent="Step 1 — Select one PDF file";
        selectHint.textContent="Choose the PDF from which you want selected pages.";
        extra.innerHTML='<div class="field"><label for="pdfPages">Step 2 — Which pages do you need?</label><input id="pdfPages" type="text" inputmode="text" placeholder="Example: 1, 3-5"><small class="pdf-field-note">Use commas between pages and hyphens for ranges.</small></div>';
      }else if(mode==="separate"){
        help.textContent="Create a separate PDF for every page, or enter page ranges to create one PDF for each range. Download each result below.";
        selectTitle.textContent="Step 1 — Select one PDF file";
        selectHint.textContent="Choose the PDF you want to split into separate files.";
        extra.innerHTML=selectField("How should it split?","pdfSplitMode",[["pages","Each page as a separate PDF"],["ranges","One PDF for each page range"]])
          +'<div class="field" id="pdfSplitRangesWrap" hidden><label for="pdfSplitRanges">Page ranges</label><input id="pdfSplitRanges" type="text" inputmode="text" placeholder="Example: 1-2, 3-5"><small class="pdf-field-note">Each comma-separated page or range becomes its own PDF.</small></div>';
        $("#pdfSplitMode").addEventListener("change",()=>{$("#pdfSplitRangesWrap").hidden=$("#pdfSplitMode").value!=="ranges"});
      }else if(mode==="rotate"){
        help.textContent="Rotate every page, or enter specific page numbers. The chosen angle is added to each selected page's current rotation.";
        selectTitle.textContent="Step 1 — Select one PDF file";
        selectHint.textContent="Choose the PDF whose pages you want to rotate.";
        extra.innerHTML='<div class="field-grid">'+selectField("Rotate by","pdfRotateAngle",[["90","90° clockwise"],["180","180°"],["270","270° clockwise"]])
          +field("Pages to rotate (optional)","pdfRotatePages","text","","placeholder=\"Leave blank to rotate all pages\"")+'</div><small class="pdf-field-note">For selected pages, use a format like 1, 3-5. Leave blank to rotate every page.</small>';
      }else{
        help.textContent="Optimize re-saves the PDF in a cleaned structure. It may reduce file size, but a smaller file is not guaranteed.";
        selectTitle.textContent="Step 1 — Select one PDF file";
        selectHint.textContent="Choose the PDF you want to re-save.";
        extra.innerHTML="";
      }
    }
    action.addEventListener("change",updateAction);
    input.addEventListener("change",()=>{
      clearOutput();
      const files=Array.from(input.files||[]);
      names.textContent=files.length?files.map((file,index)=>(index+1)+". "+file.name+" ("+fmt(file.size/1024)+" KB)").join("  •  "):"No files selected yet.";
    });
    updateAction();

    function parsePageGroups(pageInput,pageCount){
      if(!pageInput.trim())throw new Error("Enter the page numbers or ranges you want.");
      const groups=[];
      for(const part of pageInput.split(",")){
        const match=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
        if(!match)throw new Error('Page format is not correct. Use a format like "1, 3-5".');
        const first=Number(match[1]),last=match[2]?Number(match[2]):first;
        if(first<1||last<first||last>pageCount)throw new Error("This PDF has "+pageCount+" pages. Enter page numbers between 1 and "+pageCount+".");
        groups.push(Array.from({length:last-first+1},(_,i)=>first+i-1));
      }
      return groups;
    }
    function addDownloads(items){
      const list=document.createElement("div");
      list.className="button-row";
      items.forEach(item=>{
        const url=URL.createObjectURL(item.blob);
        outputUrls.push(url);
        const button=document.createElement("button");
        button.type="button";
        button.className="tool-btn";
        button.textContent="Download "+item.filename+" ↓";
        button.addEventListener("click",()=>downloadUrl(url,item.filename));
        list.appendChild(button);
      });
      result.appendChild(list);
    }

    processButton.onclick=async()=>{
      clearOutput();
      if(typeof PDFLib==="undefined"){
        result.innerHTML=panel("PDF tool could not start","PDF processing library did not load","Check your internet connection, refresh the page, and try again.");
        return;
      }
      const files=Array.from(input.files||[]),mode=action.value;
      if(!files.length){result.innerHTML=panel("Select a PDF first","No file selected","Choose your PDF file using the button above.");return}
      if(mode==="merge"&&files.length<2){result.innerHTML=panel("Select at least 2 PDFs","Only one file is selected","Choose two or more PDFs to join them.");return}
      if(mode!=="merge"&&files.length!==1){result.innerHTML=panel("Select only 1 PDF","More than one file is selected","Change the action to Merge if you want to use multiple files.");return}
      if(files.some(file=>file.size===0||!file.name.toLowerCase().endsWith(".pdf"))){
        result.innerHTML=panel("Invalid file","Please select valid PDF files","The selected file must have a .pdf extension and cannot be empty.");return;
      }
      processButton.disabled=true;
      processButton.textContent="Working…";
      try{
        let outputs=[];
        if(mode==="merge"){
          const merged=await PDFLib.PDFDocument.create();
          for(const file of files){
            const buffer=await file.arrayBuffer();
            const header=new TextDecoder().decode(buffer.slice(0,1024));
            if(!header.includes("%PDF-"))throw new Error(file.name+" does not appear to be a valid PDF.");
            const source=await PDFLib.PDFDocument.load(buffer);
            const copied=await merged.copyPages(source,source.getPageIndices());
            copied.forEach(page=>merged.addPage(page));
          }
          if(merged.getPageCount()===0)throw new Error("The selected PDFs do not contain any pages.");
          outputs.push({bytes:await merged.save(),filename:"merged-pdf.pdf"});
        }else{
          const buffer=await files[0].arrayBuffer();
          const header=new TextDecoder().decode(buffer.slice(0,1024));
          if(!header.includes("%PDF-"))throw new Error("This file does not appear to be a valid PDF.");
          const source=await PDFLib.PDFDocument.load(buffer);
          const pageCount=source.getPageCount();
          if(pageCount<1)throw new Error("This PDF does not contain any pages.");
          if(mode==="split"){
            const groups=parsePageGroups($("#pdfPages").value.trim(),pageCount);
            const selected=new Set(groups.flat());
            const extracted=await PDFLib.PDFDocument.create();
            const copied=await extracted.copyPages(source,Array.from(selected).sort((a,b)=>a-b));
            copied.forEach(page=>extracted.addPage(page));
            outputs.push({bytes:await extracted.save(),filename:"extracted-pages.pdf"});
          }else if(mode==="separate"){
            const splitMode=$("#pdfSplitMode").value;
            const groups=splitMode==="pages"?Array.from({length:pageCount},(_,i)=>[i]):parsePageGroups($("#pdfSplitRanges").value,pageCount);
            if(groups.length>100)throw new Error("Please split into 100 files or fewer at a time.");
            for(let i=0;i<groups.length;i++){
              const part=await PDFLib.PDFDocument.create();
              const copied=await part.copyPages(source,groups[i]);
              copied.forEach(page=>part.addPage(page));
              const first=groups[i][0]+1,last=groups[i][groups[i].length-1]+1;
              const suffix=splitMode==="pages"?"page-"+first:"pages-"+first+"-"+last;
              outputs.push({bytes:await part.save(),filename:"split-"+suffix+".pdf"});
            }
          }else if(mode==="rotate"){
            const angle=Number($("#pdfRotateAngle").value),pageInput=$("#pdfRotatePages").value.trim();
            const selected=pageInput?new Set(parsePageGroups(pageInput,pageCount).flat()):new Set(Array.from({length:pageCount},(_,i)=>i));
            source.getPages().forEach((page,index)=>{
              if(selected.has(index)){
                const current=page.getRotation().angle||0;
                page.setRotation(PDFLib.degrees((current+angle)%360));
              }
            });
            outputs.push({bytes:await source.save(),filename:"rotated-pdf.pdf"});
          }else{
            outputs.push({bytes:await source.save({useObjectStreams:true}),filename:"optimized-pdf.pdf"});
          }
        }
        const ready=outputs.map(item=>({blob:new Blob([item.bytes],{type:"application/pdf"}),filename:item.filename}));
        if(ready.some(item=>!item.blob.size))throw new Error("The generated PDF is empty. Please try another source file.");
        if(mode==="separate")result.innerHTML=panel("Your PDFs are ready",ready.length+" separate PDF file(s)","Download each file using its button below.");
        else result.innerHTML=panel("Your PDF is ready",fmt(ready[0].blob.size/1024)+" KB","File name: "+ready[0].filename);
        addDownloads(ready);
      }catch(error){
        const message=String(error&&error.message||"");
        let friendly=message||"This PDF could not be processed.";
        if(/encrypted|password/i.test(message))friendly="This PDF may be password-protected. Remove its password first, then try again.";
        else if(/Invalid PDF|Failed to parse|No PDF header|does not appear to be a valid PDF/i.test(message))friendly="This file is damaged or is not a valid PDF. Please choose another PDF.";
        result.innerHTML=panel("Could not create the PDF","Please check your file",friendly);
      }finally{
        processButton.disabled=false;
        processButton.textContent="Step 2 — Create PDF";
      }
    };
  }
  function copyText(text){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(()=>toast("Copied to clipboard.")).catch(()=>fallbackCopy(text))}else fallbackCopy(text)}
  function fallbackCopy(text){const t=document.createElement("textarea");t.value=text;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();try{document.execCommand("copy");toast("Copied to clipboard.")}catch(e){toast("Copy failed. Please select and copy manually.")}t.remove()}
  function downloadUrl(url,name){const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}

  const toolRoutes={
    image:"/image-tools",
    imageConverter:"/image-converter",
    pdf:"/pdf-tools",
    age:"/age-calculator",
    percentage:"/percentage-calculator",
    emi:"/emi-calculator",
    words:"/word-counter",
    qr:"/qr-code-generator",
    units:"/unit-converter",
    gst:"/gst-calculator",
    invoice:"/invoice-generator"
  };
  const toolSeo={
    image:{title:"Free Online Image Tools – Compress & Resize Images | Smart Tool",description:"Compress and resize JPG and PNG images online with Smart Tool's free image tools. Quick image editing directly in your browser."},
    imageConverter:{title:"Free Image Converter – JPG, PNG & WebP | Smart Tool",description:"Convert images online between JPG, PNG and WebP formats with this free image format converter. Simple browser-based image conversion."},
    pdf:{title:"Free Online PDF Tools – Merge, Split & Compress PDF | Smart Tool",description:"Use free online PDF tools to merge PDF files, extract or rotate pages, split documents and reduce PDF file size."},
    age:{title:"Free Age Calculator – Calculate Age in Years, Months & Days | Smart Tool",description:"Calculate your exact age in years, months and days from your date of birth. Free online age calculator with an optional calculation date."},
    percentage:{title:"Free Percentage Calculator – Find Percentages & Change | Smart Tool",description:"Calculate a percentage of a number, find what percent one value is of another, calculate percentage change and discounts for free."},
    emi:{title:"Free EMI Calculator – Monthly Loan Payment Calculator | Smart Tool",description:"Calculate estimated monthly loan EMI, total interest and total repayment using loan amount, annual interest rate and tenure."},
    words:{title:"Free Word Counter – Count Words & Characters Online | Smart Tool",description:"Count words, characters and sentences, and estimate reading time with this free online word counter."},
    qr:{title:"Free QR Code Generator – Create & Download QR Codes | Smart Tool",description:"Create a downloadable QR code from a website link or text using this free online QR code generator."},
    units:{title:"Free Unit Converter – Length, Weight & Temperature | Smart Tool",description:"Convert common units for length, weight and temperature with this free online unit converter."},
    gst:{title:"Free GST Calculator – Add or Remove GST Online | Smart Tool",description:"Calculate GST amounts in India. Add GST to a base price or remove GST from an inclusive amount using common GST rates."},
    invoice:{title:"Free Invoice Generator – Create GST Invoices as PDF | Smart Tool",description:"Create a professional invoice online with items, quantities, GST and discounts, then download or print it as a PDF for free."}
  };
  function applyToolSeo(name){
    const data=name?toolSeo[name]:null;
    const title=data?data.title:"Free Image Converter, PDF Tools & Calculators | Smart Tool";
    const description=data?data.description:"Use free online tools from Smart Tool: image converter (JPG, PNG, WebP), image compressor, PDF tools, age and percentage calculators, EMI, QR code, unit converter, GST and invoice generator.";
    document.title=title;
    const desc=document.querySelector('meta[name="description"]');
    if(desc)desc.setAttribute("content",description);
    [["og:title",title],["og:description",description],["twitter:title",title],["twitter:description",description]].forEach(([key,value])=>{
      const meta=document.querySelector('meta[property="'+key+'"],meta[name="'+key+'"]');
      if(meta)meta.setAttribute("content",value);
    });
    let canonical=document.querySelector('link[rel="canonical"]');
    if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.appendChild(canonical)}
    canonical.href="https://smart-tool-5bece.web.app"+(data?toolRoutes[name]:"/");
  }
  function toolFromPath(){
    const path=location.pathname.replace(/\/$/,"")||"/";
    return Object.keys(toolRoutes).find(name=>toolRoutes[name]===path)||null;
  }
  window.addEventListener("popstate",()=>{
    const name=toolFromPath();
    if(name)openTool(name,false);
    else closeTool(false);
  });
  const initialTool=toolFromPath();
  if(initialTool)openTool(initialTool,false);
  else applyToolSeo(null);

})();