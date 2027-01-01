(function () {
  const calendarElement=document.getElementById("bookingCalendar");
  if(!calendarElement||!window.FullCalendar) return;
  const titleElement=document.getElementById("bookingSelectionTitle");
  const hintElement=document.getElementById("bookingSelectionHint");
  const slotsElement=document.getElementById("bookingTimeSlots");
  const form=document.getElementById("bookingRequestForm");
  const summary=document.getElementById("selectedSlotSummary");
  const status=document.getElementById("bookingStatus");
  let selectedDate="",selectedTime="";

  function localDateString(date) {
    return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
  }
  function todayString(){return localDateString(new Date());}
  function dateFromString(value){
    const p=value.split("-").map(Number);
    return new Date(p[0],p[1]-1,p[2],12,0,0);
  }
  function formatDate(value){
    return new Intl.DateTimeFormat("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(dateFromString(value));
  }
  function isWeekend(value){const d=dateFromString(value).getDay();return d===0||d===6;}
  function makeSlots(){
    const slots=[];
    for(let minute=600;minute<960;minute+=30){
      const hour=Math.floor(minute/60),mins=minute%60,period=hour>=12?"PM":"AM";
      slots.push((hour%12||12)+":"+String(mins).padStart(2,"0")+" "+period);
    }
    return slots;
  }
  function clearSelection(){
    selectedTime="";form.hidden=true;summary.textContent="";slotsElement.replaceChildren();
  }
  function selectDate(dateString){
    if(!dateString||dateString<todayString()){status.textContent="Please choose a future date.";return;}
    if(!isWeekend(dateString)){status.textContent="Connect sessions are available on Saturdays and Sundays only.";return;}
    selectedDate=dateString;clearSelection();status.textContent="";
    titleElement.textContent=formatDate(dateString);
    hintElement.textContent="Choose a 30-minute time slot between 10:00 AM and 4:00 PM IST.";
    makeSlots().forEach(time=>{
      const button=document.createElement("button");
      button.type="button";button.className="booking-time-button";button.textContent=time;
      button.addEventListener("click",()=>selectTime(time,button));
      slotsElement.append(button);
    });
  }
  function selectTime(time,button){
    selectedTime=time;
    slotsElement.querySelectorAll("button").forEach(item=>item.classList.remove("selected"));
    button.classList.add("selected");
    summary.textContent=formatDate(selectedDate)+" · "+selectedTime+" IST · 30 minutes";
    form.hidden=false;status.textContent="";
  }

  const calendar=new FullCalendar.Calendar(calendarElement,{
    initialView:"dayGridMonth",height:"auto",firstDay:1,fixedWeekCount:false,showNonCurrentDates:false,
    validRange:{start:todayString()},
    headerToolbar:{left:"prev,next",center:"title",right:"today"},
    buttonText:{today:"Today"},dayHeaderFormat:{weekday:"short"},
    dayCellClassNames:function(arg){
      const d=arg.date.getDay(),value=localDateString(arg.date);
      if(value<todayString()) return ["past-date"];
      return d===0||d===6?["available-weekend"]:["weekday-unavailable"];
    },
    events:function(fetchInfo,successCallback){
      const events=[];
      const cursor=new Date(fetchInfo.start.getFullYear(),fetchInfo.start.getMonth(),fetchInfo.start.getDate(),12);
      const end=new Date(fetchInfo.end.getFullYear(),fetchInfo.end.getMonth(),fetchInfo.end.getDate(),12);
      while(cursor<end){
        const value=localDateString(cursor),day=cursor.getDay();
        if((day===0||day===6)&&value>=todayString()){
          events.push({id:value,title:"Connect · 10 AM–4 PM",start:value,allDay:true,classNames:["available-day-event"]});
        }
        cursor.setDate(cursor.getDate()+1);
      }
      successCallback(events);
    },
    dateClick:info=>selectDate(info.dateStr),
    eventClick:info=>selectDate(info.event.startStr.slice(0,10)),
    eventDisplay:"block",dayMaxEventRows:1,selectable:false
  });
  calendar.render();

  form.addEventListener("submit",function(event){
    event.preventDefault();
    if(!selectedDate||!selectedTime){status.textContent="Please select a date and time first.";return;}
    if(!form.reportValidity()) return;
    const name=document.getElementById("bookingName").value.trim();
    const email=document.getElementById("bookingEmail").value.trim();
    const purpose=document.getElementById("bookingPurpose").value;
    const subject="Connect session request — "+selectedDate+" "+selectedTime+" IST";
    const body=["Hello Swaroop,","","I would like to request a 30-minute connect session.","","Name: "+name,"Email: "+email,"Date: "+formatDate(selectedDate),"Time: "+selectedTime+" IST","Purpose: "+purpose,"","I understand this is a booking request and the session is confirmed only after your reply."].join("\\n");
    status.textContent="Your email app will open with the request. Please send the email to complete your request.";
    window.location.href="mailto:snaik303@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
  });
})();