export type AnnotationAnchor={blockId:string;start:number|null;end:number|null;excerpt:string|null;sourceTextHash:string|null};
export type AnchorResolution={status:'exact'|'relocated';start:number;end:number}|{status:'needs-review'};
/** Trust offsets only for same-version text; relocate excerpt only when unique. */
export function resolveAnchor(a:AnnotationAnchor,text:string,hash:string):AnchorResolution {
 if(a.sourceTextHash===hash&&a.start!==null&&a.end!==null&&a.start>=0&&a.end>=a.start&&a.end<=text.length)return {status:'exact',start:a.start,end:a.end};
 const excerpt=a.excerpt?.trim(); if(!excerpt)return {status:'needs-review'};
 const at=text.indexOf(excerpt); if(at<0||text.indexOf(excerpt,at+1)>=0)return {status:'needs-review'};
 return {status:'relocated',start:at,end:at+excerpt.length};
}
