import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_KEY
export const supabase=url&&key?createClient(url,key):null
export async function getProducts(){
 if(!supabase)return[]
 const{data,error}=await supabase.from('products').select('*').eq('published',true).order('created_at',{ascending:false})
 if(error)throw error
 return data.map(p=>({...p,name:{ar:p.name_ar,en:p.name_en},oldPrice:p.old_price,isNew:p.is_new}))
}
