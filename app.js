import {HTMLCalendar} from "./calendar.js"
import {CalWeek, CalDay, CalInput, HighlightedTextarea} from "./html-elements.js"

window.__calendar = await HTMLCalendar.fetch({})

customElements.define("cal-week", CalWeek)
customElements.define("cal-day", CalDay)
customElements.define("cal-input", CalInput)
customElements.define("cal-highlighted-textarea", HighlightedTextarea)

window.__calendar.load()