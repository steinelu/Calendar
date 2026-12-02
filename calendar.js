import {StorageManager} from "./storage_manager.js"

const dayCorrection = (d) => (d + 6) % 7


export class HTMLCalendar {
    idcnt
    color
    name

    static async fetch(config){
        let cal = new HTMLCalendar()
        cal.manager = await StorageManager.fetch(config)
        return cal
    }

    constructor() {
        
        console.log("HTMLCalender created")
        this.cal = document.getElementById("cal")
    
        this.currentDate = new Date()
        this.currentWeek = new Date()
        this.currentWeek.setDate(this.currentWeek.getDate() - this.currentWeek.getDay())
        
        this.weekOffset = 0
        this.current_weekdays = []
        this.populateWeek()

        this.addControlInputHandlers()
        //this.load()
        return this
    }

    

    reset(){
        this.cal.innerHTML = ""
        this.current_weekdays = []
    }

    async prev() {
        this.reset()
        this.weekOffset -= 1
        this.populateWeek()
        this.load()
    }

    async next() {
        this.reset()
        this.weekOffset += 1
        this.populateWeek()
        this.load()
    }

    async load(){
        console.log("calendar.load")
        let promises = []
        for (let dateid of this.current_weekdays){
            
            let batch = await this.manager.load(dateid)
            promises.push(batch)
        }
        let res = await Promise.all(promises)
        //console.log(res)
        for (let batch of res){

            for (let entry of batch.sort((a, b)=>b.pos - a.pos)) {
                if (entry.cmd == "del")
                    continue
                
                let input = this.populateEntry() // TODO make it nice , purt stuff in func
                input.eid = entry.id
                
                //input.shadowRoot.querySelector("textarea"). = entry.content
                let inputfield = input.shadowRoot.getElementById("inputfield")
                
                let day = document.getElementById(entry.dateid)
                
                day.prepend(input)
                inputfield.value = entry.content
            }
        }
    }

    push(){
        //this.manager.push()
        this.manager.do(StorageCommandPush())
    }

    fetch(){
        this.manager.do(StorageCommandFetch())
        //await this.manager.fetch()
        //await this.load()

        this.reset()
        
        this.populateWeek()
        this.load()
    }

    populateWeek(){
        let week = document.createElement("cal-week")
        for (let i = 0; i< 7; i++) {
            let day = document.createElement("cal-day")
            
            this.populateDay(day, i)
            week.appendChild(day)
        }
        this.cal.appendChild(week)
    }

    populateDay(day, day_offset){
        const months = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"]
        const days = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
        const curr = new Date()
        curr.setDate(curr.getDate() + this.weekOffset * 7 - dayCorrection(curr.getDay()) + day_offset);
        const dayid = HTMLCalendar.getDateId(curr)
        day.setAttribute("id", dayid)

        if (HTMLCalendar.getDateId(curr) == HTMLCalendar.getDateId(new Date())){
            day.classList.add("today")
        }

        this.current_weekdays.push(dayid)

        let weekday = document.createElement("p")
        weekday.classList.add("daynr")
        weekday.setAttribute("slot", "weekday")

        const wk = days[dayCorrection(curr.getDay())]
        weekday.innerText = wk + " " + curr.getDate()
        day.appendChild(weekday)

        let month = document.createElement("p")
        month.classList.add("month")
        month.setAttribute("slot", "month")
        month.innerText = curr.getDay() == 1 || curr.getDate() == 1? months[curr.getMonth()] : ""
        day.appendChild(month)

        day.appendChild(this.populateEntry())
    }

    populateEntry(){
        let calentry = document.createElement("cal-input")
        return calentry
    }

    static getDateId(date){
        return `${1900 + date.getYear()}${(date.getMonth() + 1).toString().padStart(2, "0")}${date.getDate().toString().padStart(2, "0")}`
    }

    addControlInputHandlers() {

        this.startX = undefined

        addEventListener('touchstart', (e) => {
            this.startX = e.touches[0].clientX
        })

        addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX
            const swipeThreshold = 50

            if (endX - this.startX > swipeThreshold) {
                this.prev()
            } else if (this.startX - endX > swipeThreshold) {
                this.next()
            } else {
                //alert('Swipe too short!');
            }
            this.startX=undefined
        })

        addEventListener("keyup", (event) => {
            if(!event.ctrlKey) return
            switch (event.key) {
                case "ArrowLeft":
                    this.prev()
                    break;
                case "ArrowRight":
                    this.next()
                    break;
                default:
                    break;
            }
        })
    }
}