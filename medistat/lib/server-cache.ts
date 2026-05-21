const store = new Map<string, { data:any; expiredAt:number }>();

export function getCache(key : string){
    const entry = store.get(key);
    if (!entry || Date.now() > entry.expiredAt) {
        store.delete(key);
        return null;
    }
    return entry.data;
}

export function setCache(key : string, data : any, ttlMinutes = 5){
    store.set(key, { data, expiredAt: Date.now() + ttlMinutes*60*1000 });

}