"use client";
import {useRef,useState} from "react";
import {createPublicClient} from "@/lib/supabase/public";
import { StatusAlert } from "@/components/status-alert";

// From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/dull-dragonfly-5
// MIT License, Copyright (c) vinodjangid07 (Vinod Jangid)

type Props={fieldName:string;bucket:"project-images"|"client-logos"|"site-assets";folder?:string};

type UploadTicket={path:string;token:string;value:string};

async function prepareUpload(file:File,bucket:Props["bucket"],folder:string):Promise<UploadTicket>{
  const response=await fetch("/api/admin/upload",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({bucket,folder,name:file.name,type:file.type,size:file.size}),
  });
  const raw=await response.text();
  let result:{path?:string;token?:string;value?:string;error?:string}={};
  try{result=JSON.parse(raw);}catch{throw new Error(response.status===413?"الصورة أكبر من الحد المسموح.":"تعذر تجهيز رفع الصورة.");}
  if(!response.ok||!result.path||!result.token||!result.value)throw new Error(result.error||"تعذر تجهيز رفع الصورة.");
  return result as UploadTicket;
}

export function AdminUploader({fieldName,bucket,folder="uploads"}:Props){
  const inputRef=useRef<HTMLInputElement>(null);
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[failed,setFailed]=useState(false);

  async function upload(files:FileList|null){
    if(!files?.length)return;
    const db=createPublicClient();
    if(!db){setMessage("Supabase is not configured.");setFailed(true);return;}
    setBusy(true);setMessage("");setFailed(false);
    const input=inputRef.current?.closest("form")?.querySelector<HTMLInputElement>(`[name="${fieldName}"]`);
    for(const file of Array.from(files)){
      try{
        const ticket=await prepareUpload(file,bucket,folder);
        const {data,error}=await db.storage.from(bucket).uploadToSignedUrl(ticket.path,ticket.token,file,{contentType:file.type,cacheControl:"3600"});
        if(error||!data)throw new Error(error?.message||"تعذر رفع الصورة.");
        if(input)input.value=ticket.value;
        setMessage(`تم رفع الصورة بنجاح.`);
      }catch(error){
        setMessage(error instanceof Error?error.message:"تعذر رفع الصورة.");setFailed(true);
        break;
      }
    }
    setBusy(false);
    if(inputRef.current)inputRef.current.value="";
  }

  return <div className="admin-uploader admin-upload-card" tabIndex={0}
    onDragOver={e=>e.preventDefault()}
    onDrop={e=>{e.preventDefault();void upload(e.dataTransfer.files);}}
    onPaste={e=>{const files=Array.from(e.clipboardData.files).filter(f=>f.type.startsWith("image/"));if(files.length){e.preventDefault();const transfer=new DataTransfer();files.forEach(f=>transfer.items.add(f));void upload(transfer.files);}}}>
    <input id={`upload-${fieldName}`} ref={inputRef} type="file" accept="image/*" multiple onChange={e=>void upload(e.target.files)}/>
    <label className="admin-upload-label" htmlFor={`upload-${fieldName}`}>
      <svg aria-hidden="true" viewBox="0 0 640 512"><path d="M144 480C64.5 480 0 415.5 0 336c0-62.8 40.2-116.2 96.2-135.9c-.1-2.7-.2-5.4-.2-8.1c0-88.4 71.6-160 160-160c59.3 0 111 32.2 138.7 80.2C409.9 102 428.3 96 448 96c53 0 96 43 96 96c0 12.2-2.3 23.8-6.4 34.6C596 238.4 640 290.1 640 352c0 70.7-57.3 128-128 128H144zm79-217c-9.4 9.4-9.4 24.6 0 33.9s24.6 9.4 33.9 0l39-39V392c0 13.3 10.7 24 24 24s24-10.7 24-24V257.9l39 39c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-80-80c-9.4-9.4-24.6-9.4-33.9 0l-80 80z" /></svg>
      <span>{busy ? "جارٍ رفع الصورة…" : "اسحب الصورة هنا أو اخترها"}</span><small>يمكنك أيضًا لصق صورة من الحافظة.</small><b>اختيار صورة</b>
    </label>
    {message&&<StatusAlert status={failed?"error":"success"}>{message}</StatusAlert>}
  </div>;
}
