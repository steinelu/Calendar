import {Entry} from "./entry.js";
import {StorageManager, StorageCommandFetch, StorageCommandPush, StorageCommandCommit} from "./storage_manager.js";


export class CalWeek extends HTMLElement{
    constructor() {
        super()
        let week = document.querySelector("#template-week")
        let shadow = this.attachShadow({mode:"open"})
        shadow.appendChild(week.content.cloneNode(true))
    }
}


export class CalDay extends HTMLElement{
    constructor() {
        super()
        let day = document.querySelector("#template-day")
        let shadow = this.attachShadow({mode:"open"})
        shadow.appendChild(day.content.cloneNode(true))
    }
}


function fromCalInput(elem){
    
    let ta = elem.shadowRoot.querySelector("cal-highlighted-textarea")
    //let ta = elem.shadowRoot.getElementById("inputfield")
    
    let content = ta.value
    
    let entry = Entry.builder().setDate(elem.parentNode.id)
                .setContent(content)
                .setEndDate(null)
                .setRepeat(false)
                .setId(elem.eid)
                .setPos(elem.calculatePosition())
    //console.log(elem, entry.build())
    return entry.build()
}


export class CalInput extends HTMLElement{
    constructor() {
        super()
        let entry = document.querySelector("#template-input")
        this.shadow = this.attachShadow({mode:"open"})
        this.shadow.appendChild(entry.content.cloneNode(true))

        //this.manager = calendar.manager
        this.eid = (Math.random() + 1).toString(36).substring(7)
        let input = this.shadow.querySelector("div > #inputfield")
        this.input = input
        // this.backdrop = this.shadow.querySelector("div > #backdrop")
        
        // input.addEventListener("scroll", (event) => {
        //     this.backdrop.scrollTop = this.input.scrollTop
        // })

        input.addEventListener("input", (event) => {
            let parent = event.target.parentNode.parentNode.host
            let entry = fromCalInput(parent)
            
            this.debouncedCommit(entry)
        })

        input.addEventListener("focusin", (event) =>  {
            //console.log(entry)
            //console.log(fromCalInput(event.target.parentNode.parentNode.host))//, event.target)
            if(event.target.value.trim() != "")
                return

            let day = event.target.parentNode.parentNode.host.parentNode
            let input = window.__calendar.populateEntry()
            window.day = day
            //console.log(day)
            //day.append(input)
            day.appendChild(input)
        })

        input.addEventListener("focusout", (event) =>  {
            let node =  event.target.parentNode.parentNode.host.parentNode
            
            //console.log(node.lastChild, event.target.innerText.trim())
            if(event.target.value.trim() == "")
                node.lastChild.remove()
            
            this.commitNow()
        })
        
        this.addEventListener("dragstart", (event) => {
            window.__calendar.before = fromCalInput(event.target)
            this.commitNow()

            event.target.classList.add("dragging")
        })

        this.addEventListener("drop", (event) => {
            event.preventDefault()
            let elem = document.querySelector(".dragging")
            
            let prev = event.target.closest("cal-input")
            
            prev.before(elem)
            
            let before = window.__calendar.before
            before.content = "" // TODO nicer
            this.commit(before)

            let day = event.target.closest("cal-day")
            let childs = day.querySelectorAll("cal-input")
            for (let input of [...childs]) {
                let elem = fromCalInput(input)
                this.commit(elem)
            }
            window.__calendar.before = undefined
        })
    
        this.addEventListener("dragend", (event) => {
            event.target.classList.remove("dragging")
        })

        this.addEventListener("dragover", (event) => {
            event.preventDefault()
        })

        return this
    }

    debouncedCommit(entry){
        this.tobecommit = entry

        clearTimeout(this.timer)
        this.timer = setTimeout(
            () => {
                this.commit(entry)
                this.timer = undefined
                this.entryToCommit = undefined
            },
            1000
        )
    }

    commit(entry){
        //console.log(entry, this)
        //this.manager.commit(entry)
        window.__calendar.manager.do(new StorageCommandCommit(entry))
    }

    commitNow(){
        clearTimeout(this.timer)
        this.timer = undefined
        if(this.tobecommit != undefined)
            this.commit(this.tobecommit)

        this.tobecommit = undefined
    }

    calculatePosition(){
        let children = this.shadowRoot.host.parentNode.children
        //console.log(children)
        const pos = [...children].indexOf(this)
        return pos -2
    }

    disconnectedCallback() {
        this.commitNow()
    }
}



export class HighlightedTextarea extends HTMLElement{
    constructor(){
        super()
        this.attachShadow({mode: "open"})

        this.shadowRoot.innerHTML = `
        <style>
        :host {
            display: block;
            --height: 100%;
        }

        .container {
            display: grid;
            grid-template-columns: 1fr;
            grid-template-rows: 1fr;
            --height: 50%;
        }

        .editor,
        .backdrop {
            font-familiy: monospace;
            font-size: 12pt;
            line-height: 1.2;
            padding: 4px 8px;
            border: none;
            white-space: pre-wrap;
            overflow-wrap: break-word;
            box-sizing: border-box;
            height: 100%;
            margin: 0;
        }

        .editor {
            grid-column-start: 1;
            grid-row-start: 1;
            z-index: 2;
            background-color: transparent;
            color: #555;
            caret-color: #333;
            resize: none;
            overflow: hidden;
        }

        .editor:focus {
            outline: none;
            --outline: 1px solid #333;
            --box-shadow: 0px 0px 0px 2px #333; 
            border-bottom: 1px solid;
            border-color: #045dd2;
        }

        .backdrop {
            grid-column-start: 1;
            grid-row-start: 1;
            z-index: 1;
            pointer-events: none;
            overflow: hidden;
        }
        </style>
        <div class="container">
                <textarea class="editor" rows="1"></textarea>
                <div class="backdrop" rows="1"></div>
        </div>`
    }

    connectedCallback(){
        // is called automatically
        this.editor = this.shadowRoot.querySelector('.editor');
        this.backdrop = this.shadowRoot.querySelector('.backdrop');

        this.editor.addEventListener('input', () => {
            this.sync()
        });
        this.editor.addEventListener('scroll', () => {
            if (this.backdrop) this.backdrop.scrollTop = this.editor.scrollTop;
        });

        this.sync()

        //this.dispatchEvent(new CustomEvent('textarea-ready', { 
        //    bubbles: true, 
        //    composed: true 
        //}));
    }

    sync(){
        const content = this.editor.value;

        if(this.highlighter){
            this.backdrop.innerHTML = this.highlighter(content)
        } else {
            this.backdrop.innerHTML = content;
        }
    }

    //setHighlighter(func) {
    //    this.highlighter = func
    //}

    highlighter(text){
        return text.replace(/(@\w+)/g, "<span style='background-color:red;'>$1</span>")
    }

    get value() {
        const editor = this.editor || this.shadowRoot.querySelector('.editor');
        return editor ? editor.value: ""
    }

    set value(v) {
        this.editor.value = v
        this.sync();
    }
}