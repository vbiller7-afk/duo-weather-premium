const $=id=>document.getElementById(id);
const defaultPlace={name:"Армавир, Краснодарский край",lat:44.9892,lon:41.1234};
let place={...defaultPlace};
const codes={0:["Ясно","☀️"],1:["Преимущественно ясно","🌤️"],2:["Переменная облачность","⛅"],3:["Облачно","☁️"],45:["Туман","🌫️"],48:["Изморозь","🌫️"],51:["Морось","🌦️"],53:["Морось","🌦️"],55:["Сильная морось","🌧️"],61:["Небольшой дождь","🌦️"],63:["Дождь","🌧️"],65:["Сильный дождь","🌧️"],71:["Небольшой снег","🌨️"],73:["Снег","❄️"],75:["Сильный снег","❄️"],80:["Ливень","🌧️"],81:["Ливень","🌧️"],82:["Сильный ливень","⛈️"],95:["Гроза","⛈️"],96:["Гроза с градом","⛈️"],99:["Сильная гроза","⛈️"]};
function weather(code){return codes[code]||["Переменная облачность","⛅"]}
function dayName(s,i){if(i===0)return "Сегодня";if(i===1)return "Завтра";return new Date(s+"T12:00:00").toLocaleDateString("ru-RU",{weekday:"short",day:"numeric"})}
function advice(code,temp,rain){if(rain>=50)return "Захвати зонт — дождь может испортить прогулку. Duo предупреждает заранее!";if(temp<=0)return "На улице морозно. Надень тёплую куртку и не забудь перчатки!";if(temp<8)return "Прохладно — пригодится тёплая куртка. Береги себя!";if(code===0||code===1)return "Отличный день для прогулки. Duo одобряет солнечную активность!";return "Погода спокойная. Хорошего дня, и пусть планы идут по расписанию!"}
async function load(){
  $("updated").textContent="Обновляем прогноз…";
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=6&timezone=auto`;
  try{
    const r=await fetch(url);if(!r.ok)throw Error("Weather API error");const d=await r.json();const c=d.current,di=d.daily;
    const [desc,ico]=weather(c.weather_code);
    $("place").textContent=place.name;$("condition").textContent=desc;$("temp").textContent=Math.round(c.temperature_2m)+"°";$("feels").textContent="Ощущается как "+Math.round(c.apparent_temperature)+"°";
    $("weatherIcon").textContent=ico;$("wind").textContent=Math.round(c.wind_speed_10m)+" км/ч";$("humidity").textContent=c.relative_humidity_2m+"%";$("rain").textContent=Math.round(c.precipitation)+" мм";
    $("duoMood").textContent=c.temperature_2m<0?"Duo утеплился!":c.weather_code>=61?"Duo взял зонт!":"Duo на связи!";
    $("advice").textContent=advice(c.weather_code,c.temperature_2m,di.precipitation_probability_max[0]||0);
    const now=new Date(c.time);$("updated").textContent="Обновлено: "+now.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});
    const start=d.hourly.time.findIndex(t=>t>=c.time);$("hours").innerHTML="";
    for(let i=Math.max(0,start);i<Math.min(start+24,d.hourly.time.length);i++){const dt=new Date(d.hourly.time[i]);const [w,icon]=weather(d.hourly.weather_code[i]);const el=document.createElement("div");el.className="hour";el.innerHTML=`<small>${dt.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})}</small><i>${icon}</i><b>${Math.round(d.hourly.temperature_2m[i])}°</b>`;$("hours").append(el)}
    $("days").innerHTML="";for(let i=0;i<5;i++){const [w,icon]=weather(di.weather_code[i]);const el=document.createElement("div");el.className="day";el.innerHTML=`<strong>${dayName(di.time[i],i)}</strong><i>${icon}</i><small>${w} · осадки ${di.precipitation_probability_max[i]??0}%</small><b class="range">${Math.round(di.temperature_2m_max[i])}° / ${Math.round(di.temperature_2m_min[i])}°</b>`;$("days").append(el)}
  }catch(e){$("updated").textContent="Нет соединения. Проверь интернет и обнови прогноз.";$("advice").textContent="Duo пока не может получить свежую погоду."}
}
$("refresh").addEventListener("click",load);
$("locate").addEventListener("click",()=>{if(!navigator.geolocation){alert("Геолокация не поддерживается.");return}navigator.geolocation.getCurrentPosition(p=>{place={name:"Ваше местоположение",lat:p.coords.latitude,lon:p.coords.longitude};load()},()=>alert("Не удалось получить геолокацию. Разреши доступ в настройках Safari."),{enableHighAccuracy:true,timeout:10000})});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
load();setInterval(load,30*60*1000);