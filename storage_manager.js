import {StorageServer} from "./storage_server.js"
import {StorageLocal} from "./storage_local.js"
//import {StorageLocalBackup} from "./storage_backup.js"

export async function dump2download(){
    let mngr = await StorageManager.fetch({})
    let blob = await mngr.dump()
    let url = URL.createObjectURL(blob)

    Object.assign(document.createElement("a"), {
        href: url,
        download: "steinelu-calendar-backup.json"
    }).click();

    setTimeout(()=>URL.revokeObjectURL(url), 1000)
}

class StorageCommandEntryPut{
    constructor(entry){
        this.entry = entry
    }

    execute(manager){
        manager.storageLocal.insert(this.entry, "put")
    }
}


class StorageCommandEntryDelete{
    constructor(entry){
        this.entry = entry
    }

    execute(manager){
        manager.storageLocal.insert(this.entry, "del")
    }
}


export class StorageCommandFetch{
    async execute(manager){
        // fetch / get data from server
        // write them to localstorage

        let updates = await manager.storageServer.fetch(manager.cid, manager.version)

        for (let set of updates){
            for (let entry of set) {
                console.log(entry)
                manager.storageLocal.insert(Entry.fromRepr(entry))
            }
        }
    }
}


export class StorageCommandPush{
    async execute(manager){
        let delta = await manager.storageLocal.deltas(manager.version)
        console.log(delta)
        return manager.storageServer.push(delta, manager.cid, manager.version)
    }
}


export class StorageCommandCommit{
    constructor(entry){
        this.entry = entry
    }

    async execute(manager){
        if (this.entry.isEmpty()) {
            manager.do(new StorageCommandEntryDelete(this.entry))
            //manager.storageLocal.insert(this.entry.setDelete())
        } else {
            manager.do(new StorageCommandEntryPut(this.entry))
            //manager.storageLocal.insert(this.entry.setUpdate())
        }
    }
}


export class StorageManager {
    static async fetch(config){
        let mngr = new StorageManager()
        mngr.storageLocal = await StorageLocal.fetch(this)
        mngr.storageServer = StorageServer.builder(this).default().build()
        //mngr.storageLocalBackup = StorageLocalBackup(this)
        return mngr
    }


    constructor(){
        this.version = 0
        this.cid = "temp"
    }


    do(command){
        Promise.resolve(command.execute(this))
        //await command.execute(this)
    }


    async dump(){
        let hist = await this.storageLocal.dump()
        let H = []
        for (let h of hist) {
            if (h.cmd != "del") {
                H.push(h)
            }
        }
        let j = JSON.stringify(H, null, 4)
        let b = new Blob([j], {type:"application/json"})
        return b
    }


    async load(dateid){
        return this.storageLocal.load(dateid)
    }
}
