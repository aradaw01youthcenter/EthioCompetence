import { createClient } from "npm:@supabase/supabase-js@2";
import { MAX_BODY_BYTES, validateSubmission } from "./validation.ts";
const allowedOrigins=(Deno.env.get("ALLOWED_ORIGINS")??"").split(",").map(v=>v.trim()).filter(Boolean);
function headersFor(req:Request):Headers { const h=new Headers({"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"}); const origin=req.headers.get("Origin"); if(origin&&allowedOrigins.includes(origin)){h.set("Access-Control-Allow-Origin",origin);h.set("Access-Control-Allow-Headers","authorization, apikey, content-type, x-client-info");h.set("Access-Control-Allow-Methods","POST, OPTIONS");} return h; }
function json(req:Request,status:number,body:unknown){return new Response(JSON.stringify(body),{status,headers:headersFor(req)});}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS"){const h=headersFor(req);if(req.headers.get("Origin")&&!h.has("Access-Control-Allow-Origin"))return new Response(null,{status:403});return new Response(null,{status:204,headers:h});}
 if(req.method!=="POST")return json(req,405,{error:"method_not_allowed"});
 const authorization=req.headers.get("Authorization")??"";const token=authorization.match(/^Bearer\s+(.+)$/i)?.[1];if(!token||token.length>8192)return json(req,401,{error:"authentication_required"});
 const length=Number(req.headers.get("Content-Length")??"0");if(Number.isFinite(length)&&length>MAX_BODY_BYTES)return json(req,413,{error:"payload_too_large"});
 let raw:string;try{raw=await req.text();if(new TextEncoder().encode(raw).byteLength>MAX_BODY_BYTES)return json(req,413,{error:"payload_too_large"});}catch{return json(req,400,{error:"invalid_body"});}
 let payload:unknown;try{payload=JSON.parse(raw);}catch{return json(req,400,{error:"invalid_json"});}if(!validateSubmission(payload))return json(req,400,{error:"invalid_submission_shape"});
 const url=Deno.env.get("SUPABASE_URL"),anonKey=Deno.env.get("SUPABASE_ANON_KEY"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!anonKey||!serviceKey)return json(req,500,{error:"server_configuration_error"});
 const authClient=createClient(url,anonKey,{auth:{persistSession:false,autoRefreshToken:false}});const {data:userData,error:authError}=await authClient.auth.getUser(token);if(authError||!userData.user)return json(req,401,{error:"invalid_session"});
 const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});const {data,error}=await admin.rpc("submit_section_quiz_trusted",{p_user_id:userData.user.id,p_section_id:payload.section_id,p_submission_key:payload.submission_id,p_answers:payload.answers});
 if(error){if(error.code==="42900"||error.message.includes("submission_rate_limit_exceeded"))return json(req,429,{error:"rate_limited"});if(error.code==="22023"||error.message.includes("question_not_available")||error.message.includes("choice_not_in_question")||error.message.includes("section_not_available"))return json(req,400,{error:"submission_rejected"});console.error("Trusted quiz RPC failed",error.code);return json(req,500,{error:"grading_unavailable"});}
 return json(req,200,data);
});
