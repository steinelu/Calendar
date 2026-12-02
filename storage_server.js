


export class StorageServerBuilder{
    constructor(manager){
        this.server = new StorageServer()
        this.server.manager = manager
    }

    default(){
        this.server.domain = "http://localhost"
        this.server.port = 5000
        return this
    }

    fromConfig(config){
        this.server.domain = config.domain
        this.server.port = config.port
        return this
    }

    setServer(domain, port){
        this.server.domain = domain
        this.server.port = port
        return this
    }

    build(){
        return this.server
    }
}


export class StorageServer {
    domain = undefined
    port = undefined

    static builder(){
        return new StorageServerBuilder()
    }

    getURL(){
        let url = new URL(this.domain)
        url.port = this.port
        return url
    }

    createUrl(cid, version){
        let url = this.config.getURL()
        url.pathname = `${cid}/${version}`
        return url
    }

    async fetch(cid, version){
        let url = this.createUrl(cid, version)
        let data = null
        //console.log("fetch", url.toString())
        await fetch(url, {
            method: "GET",
            cache: 'no-store',
            //headers:{},
            //body:""
        }).then((resp)=>{
            data = resp.json()
        }).catch((err)=>console.log(err))
        
        return data
    }

    async push(delta, cid, version) {
        let url = this.createUrl(cid, version)
        
        let r = fetch(url,  {
            method: "POST",
            //headers:{},
            body:JSON.stringify(delta),
            cache: 'no-store'
        })
        .then((data) => {
            return data
        }).catch((err)=>console.log(err))
        
        /*const res = await fetch(url, {
            method: "POST",
            //headers:{},
            body:delta
        })

        return await res.json()*/
    }
}