// These gridded estimates never enter the incentive evaluator.
const districts = {
  Palakkad:[10.77,76.65], Thiruvananthapuram:[8.52,76.94], Kollam:[8.89,76.61],
  Pathanamthitta:[9.26,76.79], Alappuzha:[9.50,76.34], Kottayam:[9.59,76.52],
  Idukki:[9.85,76.97], Ernakulam:[9.98,76.28], Thrissur:[10.53,76.21],
  Malappuram:[11.05,76.07], Kozhikode:[11.26,75.78], Wayanad:[11.61,76.08],
  Kannur:[11.87,75.37], Kasaragod:[12.50,74.99]
};
export function describe(x,day,hour,lat,lon){
  const t=x.hourly?.temperature_2m;
  if(x.utc_offset_seconds!==19800 || x.hourly_units?.temperature_2m!=="°C" ||
    ![x.latitude,x.longitude].every(Number.isFinite) ||
    Math.abs(x.latitude-lat)>.35 || Math.abs(x.longitude-lon)>.35 ||
    !Array.isArray(t)||t.length!==24||!t.every((v,i)=>Number.isFinite(v)&&v>=-30&&v<=65&&
    x.hourly.time[i]===day+"T"+String(i).padStart(2,"0")+":00")) throw Error("Incomplete weather data");
  return t[hour].toFixed(1)+" °C at "+String(hour).padStart(2,"0")+":00 IST · Daily high "+Math.max(...t).toFixed(1)+" °C";
}
export function weather(box){
  box.innerHTML=`<details><summary>Check real weather history</summary>
  <p>On 29 April 2024, <a target="_blank" rel="noreferrer" href="https://www.onmanorama.com/news/kerala/2024/04/29/heatwave-in-kerala-orange-alert-in-palakkad.html">an orange heat alert was reported in Palakkad</a>. The report alone cannot establish its exact validity at shift start.</p>
  <p>Explore this event or another date. Hourly ERA5 estimates for a district reference point cannot establish an official warning or change the bonus.</p>
  <div class="fields"><label>District<select id="place">${Object.keys(districts).map(n=>"<option>"+n+"</option>").join("")}</select></label>
  <label>Date<input id="historical" type="date" min="1940-01-01" value="2024-04-29"></label>
  <label>Hour in IST<select id="hour">${Array.from({length:24},(_,i)=>'<option value="'+i+'" '+(i===12?'selected':'')+'>'+String(i).padStart(2,"0")+':00</option>').join("")}</select></label></div>
  <p>Allow <a target="_blank" rel="noreferrer" href="https://open-meteo.com/en/docs/historical-weather-api">Open-Meteo</a> to see the selected date, reference coordinates and your IP address. The archive can lag by several days. Pay and shift details stay here.</p>
  <button type="button" id="weather-read">Allow once and check weather</button>
  <p role="status"></p><small>ERA5 · Copernicus via Open-Meteo · CC BY 4.0</small></details>`;
  const [place,date,hour]=box.querySelectorAll("select,input");
  const status=box.querySelector('[role=status]'), button=box.querySelector("button");
  date.max=new Date().toISOString().slice(0,10);
  let current;
  box.oninput=()=>{current?.abort(); status.textContent="";button.disabled=false};
  button.onclick=async()=>{
    if(!date.value||!date.reportValidity())return;
    const [lat,lon]=districts[place.value],day=date.value;
    const q=new URLSearchParams({latitude:lat,longitude:lon,start_date:day,end_date:day,hourly:"temperature_2m",timezone:"Asia/Kolkata",models:"era5"});
    const ctrl=current=new AbortController();
    button.disabled=true;
    status.textContent="Reading the archive…";
    try{
      const res=await fetch("https://archive-api.open-meteo.com/v1/archive?"+q,{signal:AbortSignal.any([ctrl.signal,AbortSignal.timeout(12000)]),credentials:"omit",referrerPolicy:"no-referrer",redirect:"error"});
      if(!res.ok)throw Error();
      const data=await res.json();
      if(!ctrl.signal.aborted)status.textContent=place.value+" · "+day+" · "+describe(data,day,+hour.value,lat,lon)+" · Model estimate only";
    }catch{
      if(!ctrl.signal.aborted)status.textContent="No verified hourly series available. Try an earlier day or retry later. No warning inferred.";
    }finally{if(!ctrl.signal.aborted)button.disabled=false}
  };
}
