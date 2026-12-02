

function handleError(error){
    console.log("Error", error)
}


export class StorageLocal {
    static async fetch(manager) {
        let storage = new StorageLocal()
        await storage.init()
        storage.manager = manager
        return storage
    }

    init(){
        const request = window.indexedDB.open("calendar", 1)
        return new Promise((resolve, reject) => {
                request.onupgradeneeded = (event) => {
                this.db = event.target.result
                const store = this.db.createObjectStore("appointments", {keyPath: "id"})

                store.createIndex("dateIndex", "dateid", {unique:false, multiEntry:true})
                store.createIndex("entryIndex", "id", {unique:true})
                store.createIndex("versionIndex", "version", {unique:false, multiEntry:true})

                this.db.createObjectStore("keyvalue", {keyPath: "key"})
            }

            request.onsuccess = (event) => {
                this.db = event.target.result
                resolve(request.result)
            }

            request.onerror = (event) => {
                PromiseRejectionEvent(event.target.error)
            }})
    }

    insert(entry, cmd) {
        return new Promise((resolve, reject) => {
            const tnx = this.db.transaction(["appointments"], "readwrite")
            tnx.onerror = (event) => reject(event.target.error)
            const store = tnx.objectStore("appointments")
            let dict = entry.toDict()
            dict["cmd"] = cmd
            dict["version"] = this.manager.version
            const res = store.put(dict)
            
            res.onsuccess = () => resolve(res.result)
            res.onerror = (event) => reject(event.target.error)
        })
    }

    load(dateid) {
        return new Promise((resolve, reject) => {
            const tnx = this.db.transaction(["appointments"], "readonly")
            tnx.onerror = (event) => reject(handleError(event.target.error))
            const store = tnx.objectStore("appointments")
            const index = store.index("dateIndex")
            
            const request = index.getAll(IDBKeyRange.only(dateid))
            request.onsuccess = (event) => {
                resolve(request.result)
            }
            request.onerror = (event) => reject(handleError(event.target.error))
        })
    }

    delete(entry) { // TODO needed? could be an undo
        return new Promise((resolve, reject) => {
            const tnx = this.db.transaction(["appointments"], "readwrite")
            tnx.onerror = (event) => reject(event.target.error)
            const store = tnx.objectStore("appointments")
            const res = store.delete(entry.id)
            
            res.onsuccess = () => resolve(res.result)
            res.onerror = (event) => reject(event.target.error)
        })
    }


    deltas(version){
        return new Promise((resolve, reject) => {
            const tnx = this.db.transaction(["appointments"], "readonly")
            tnx.onerror = (event) => reject(handleError(event.target.error))
            const store = tnx.objectStore("appointments")
            const index = store.index("dateIndex")
            
            const request = index.getAll(IDBKeyRange.lowerBound(version))
            request.onsuccess = () => {
                resolve(request.result)
            }
            request.onerror = (event) => reject(handleError(event.target.error))
        })
    }


    dump(){
        return new Promise((resolve, reject) => {
            const tnx = this.db.transaction(["appointments"], "readonly")
            tnx.onerror = event => reject(handleError(event.target.error))
            const store = tnx.objectStore("appointments")
            const values = []
            const cursor = store.openCursor()

            cursor.onerror = (event) => reject(handleError(event.target.error))
            cursor.onsuccess = (event) => {
                const cur = event.target.result
                if (cur) {
                    values.push(cur.value)
                    cur.continue()
                    
                } else {
                    resolve(values)
                }
            }
        })
    }
}

