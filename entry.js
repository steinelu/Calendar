export class Entry{
    id = undefined
    date = undefined
    end_date = undefined
    content = undefined
    repeat = undefined
    pos = undefined

    //version = undefined

    static builder(){
        return new EntryBuilder()
    }

    toDict() {
        return {
            id: this.id,
            dateid: this.date,
            end_date: this.end_date,
            content: this.content,
            repeat: this.repeat,
            version: this.version,
            pos: this.pos,
        }
    }

    copy() {
        return Entry.fromDict(this.toDict(), false).entry
    }

    isEmpty(){
        return this.content.trim().length == 0
    }

   
    static extractFromEditable(elem){
        console.log("unsed remove call!")
        return
        let raw = ""
        elem.childNodes.forEach(node =>{
            //console.log("node", node)
            if(node.tagName == "SPAN"){
                let content = node.innerText
                let color = node.dataset.color
                raw += content + "#" + color
            } else {
                raw += node.wholeText
            }
        })
        return raw
    }

    static fromCalInput(elem) {
        throw new Error("removed function")
    }

    static fromDict(repr, build=true){
        let entry = new EntryBuilder().setDate(repr.dateid)
                  .setEndDate(repr.end_date)
                  .setContent(repr.content)
                  .setRepeat(repr.repeat)
                  .setId(repr.id)
                  .setPos(repr.pos)
        if (build)
            return entry.build()
        return entry
    }

}


class EntryBuilder{
    constructor(){
        this.entry = new Entry()
    }
    
    setDate(date){
        this.entry.date = date
        return this
    }

    setEndDate(end_date){
        this.entry.end_date = end_date
        return this
    }

    setContent(content){
        this.entry.content = content
        return this
    }

    setRepeat(repeat) {
        this.entry.repeat = repeat
        return this
    }

    setPos(pos){
        this.entry.pos = pos
        return this
    }

    setId(id){
        this.entry.id = id
        return this
    }

    setVersion(v){
        throw new Error("removed func")
        this.entry.version = v
        return this
    }


    fromAttributes(id, dateid, end_date, content, repeat){
        this.entry.setDate(dateid)
                  .setEndDate(end_date)
                  .setContent(content)
                  .setRepeat(repeat)
                  .setId(id)
        return this
    }

    static hash(str) {
        const p = 821
        const m = 433024223
        // polynomial rolling hash
        return str.split("").map((c, i) => c.charCodeAt() * (p**i) % m).reduce((a, v)=> a+v % m)
    }

    build(){
        return this.entry.copy()
    }
}







/// OLD






export class EntryOriginal {

    // builder class ?
    id = undefined
    date = undefined
    end_date = undefined
    content = undefined
    repeat = undefined
    pos = undefined

    version = undefined

    setDate(date){
        this.date = date
        return this
    }

    setEndDate(end_date){
        this.end_date = end_date
        return this
    }

    setContent(content){
        this.content = content
        return this
    }

    setRepeat(repeat) {
        this.repeat = repeat
        return this
    }

    setPos(pos){
        this.pos = pos
        return this
    }

    static hash(str) {
        const p = 821
        const m = 433024223
        // polynomial rolling hash
        return str.split("").map((c, i) => c.charCodeAt() * (p**i) % m).reduce((a, v)=> a+v % m)
    }

    setId(id){
        this.id = id
        return this
    }

    setVersion(v){
        this.version = v
        return this
    }

    setUpdate(){
        this.cmd = "put"
        return this
    }

    setDelete(){
        this.cmd = "del"
        return this
    }

    build() {
        //this.id = Entry.hash(this.content)
        
        return this
    }
    
    repr() {
        return {
            id: this.id,
            dateid: this.date,
            end_date: this.end_date,
            content: this.content,
            repeat: this.repeat,
            version: this.version,
            cmd: this.cmd,
            pos: this.pos,
        }
    }

    static extractFromEditable(elem){
        let raw = ""
        elem.childNodes.forEach(node =>{
            console.log("node", node)
            if(node.tagName == "SPAN"){
                let content = node.innerText
                let color = node.dataset.color
                raw += content + "#" + color
            } else {
                raw += node.wholeText
            }
        })
        return raw
    }

    static fromCalInput(elem) {
        //let ta = elem.shadowRoot.querySelector("textarea")
        let ta = elem.shadowRoot.getElementById("inputfield")
        //console.log(ta.innerHTML, ta.innerText, ta.nodeValue, ta.value)
        let content = Entry.extractFromEditable(ta)
        console.log(content)
        let entry = new Entry().setDate(elem.parentNode.id)
                               .setContent(content)
                               .setEndDate(null)
                               .setRepeat(false)
                               .setId(elem.eid)
                               .setVersion(null)
                               .setPos(elem.calculatePosition())
                               .build()
      
        return entry
    }

    static fromRepr(repr){
        let loaded = new Entry().setDate(repr.dateid)
                                  .setEndDate(repr.end_date)
                                  .setContent(repr.content)
                                  .setRepeat(repr.repeat)
                                  .setId(repr.id)
                                  .setPos(repr.pos)
                                  .build()
        return loaded
    }


    fromAttributes(id, dateid, end_date, content, repeat){
        return new CalendarEntry().setDate(dateid)
                                  .setEndDate(end_date)
                                  .setContent(content)
                                  .setRepeat(repeat)
                                  .setId(id)
                                  .build()
    }
}
