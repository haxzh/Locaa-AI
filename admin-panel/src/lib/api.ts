export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5000";
export type AdminUser = { id:number; email:string; username:string; first_name?:string|null; last_name?:string|null; subscription_tier:string; subscription_status:string; is_email_verified:boolean; is_active:boolean; videos_processed:number; clips_generated:number; created_at:string };
export type ActivityEvent = { id:string; user_id:number; kind:"job"|"api"|"audit"|string; action:string; description:string; status:string; created_at:string|null; metadata?:Record<string,unknown> };
export async function api<T>(path:string, options:RequestInit={}, token?:string|null):Promise<T>{
 const headers=new Headers(options.headers); headers.set("Accept","application/json");
 if(options.body&&!headers.has("Content-Type")) headers.set("Content-Type","application/json");
 if(token) headers.set("Authorization",`Bearer ${token}`);
 const response=await fetch(`${API_BASE}/api/admin${path}`,{...options,headers,cache:"no-store"});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(typeof payload?.error==="string"?payload.error:response.status===403?"Administrator access is required.":`Request failed (${response.status})`);
 return payload as T;
}
export async function publicAuth<T>(path:string,body:Record<string,unknown>):Promise<T>{
 const response=await fetch(`${API_BASE}/api/auth${path}`,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body),cache:"no-store"});
 const payload=await response.json().catch(()=>({})); if(!response.ok) throw new Error(payload?.error||`Authentication failed (${response.status})`); return payload as T;
}
export function readToken(){return typeof window==="undefined"?null:window.localStorage.getItem("access_token");}
