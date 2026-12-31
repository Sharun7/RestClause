// Public descriptions are context only. No amount, threshold or waiver is inferred.
const interviews="https://indianexpress.com/article/cities/mumbai/algorithms-cant-understand-our-pain-how-maharashtras-gig-workers-survive-the-heat-wave-10686477/lite/";
const platforms={
  swiggy:{
    name:"Swiggy",
    app:"https://play.google.com/store/apps/details?gl=IN&hl=en_IN&id=in.swiggy.deliveryapp",
    terms:"Swiggy lists daily incentives, peak-hour bonuses and surge pay. Its sustainability report describes heat-linked surge, hourly guarantees and paid rest. These are distinct payment types.",
    policy:"https://www.swiggy.com/corporate/wp-content/uploads/2026/12/Swiggy_Sustainability_Report.pdf#page=21",
    citation:"Swiggy sustainability report",
    account:"A Pune rider described a minimum working-time requirement for an afternoon incentive. Confirm whether your shift used working time or online time.",
    question:"Could you confirm which offer version applied, which minutes counted, and whether any paid rest or heat surge was credited separately?"
  },
  zomato:{
    name:"Zomato",
    app:"https://play.google.com/store/apps/details?hl=en-IN&id=com.zomato.delivery",
    terms:"Zomato lists delivery pay, bonuses and peak-hour extras. Eternal’s June 2025 heat advisory encourages voluntary ten-minute breaks each hour. It does not establish that break time counts towards an incentive.",
    policy:"https://www.prnewswire.com/in/news-releases/eternals-initiatives-to-support-delivery-partners-during-the-heatwave-302480238.html",
    citation:"Eternal heat advisory",
    account:"A Mumbai rider described cancellations and rejections affecting an incentive. Check your own offer for those conditions before using a time-only exception.",
    question:"Could you confirm how breaks, rejected orders and cancellations affected my incentive and share the version of the offer used?"
  }
};
export function policyMarkup(){
  return `<section class="policy">
    <label>Delivery platform<select name="platform">
      <option value="">Other or unspecified</option><option value="swiggy">Swiggy</option><option value="zomato">Zomato</option>
    </select></label>
    <div id="sources" aria-live="polite"></div>
    <label id="scopeLabel" hidden>What does your accepted offer confirm?
      <select name="scope">
        <option value="">I need to check the exact terms</option>
        <option value="fixed">One fixed bonus, order count and online minutes only</option>
        <option value="other">Additional conditions or another pay type</option>
      </select>
    </label>
    <p id="policyNotice" hidden>Recheck the values below against this exact offer. Only select a heat waiver if the accepted terms explicitly waive online minutes for an orange or red heatwave at shift start. Public statements cannot confirm this.</p>
  </section>`;
}
export function displayPolicy(form){
  const platform=platforms[form.elements.platform.value];
  const links=form.querySelector("#sources");
  if(links.dataset.platform===form.elements.platform.value)return;
  links.dataset.platform=form.elements.platform.value;
  links.innerHTML=platform?`<p>${platform.terms}</p>
  <a href="${platform.app}" target="_blank" rel="noreferrer">Partner app</a> · <a href="${platform.policy}" target="_blank" rel="noreferrer">${platform.citation}</a>
  <p><strong>Rider account</strong> · ${platform.account} <a href="${interviews}" target="_blank" rel="noreferrer">Indian Express interviews</a></p>`:"";
  form.querySelector("#scopeLabel").hidden=!platform;
  form.querySelector("#policyNotice").hidden=!platform;
}
export function checkPolicy(v){
  const platform=platforms[v.platform];
  if(!platform||v.statement==="pending"||v.scope==="fixed")return null;
  return {reason:v.scope==="other"?"complex":"unconfirmed",question:platform.question};
}
