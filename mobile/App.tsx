import React, { useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native";

const C = { ink:"#203247", gold:"#A9823D", paper:"#F5F2EA", muted:"#6B737B", white:"#FFFFFF", pale:"#EAE3D4", line:"#DCD7CD", green:"#536B5B", soft:"#ECE8DF" };
type Screen = "home" | "framework" | "study" | "practice" | "progress";
const units = [
 {n:1,cluster:"Work",name:"Strategic Thinking",desc:"Align work with institutional mission, goals and longer-term priorities; analyze context and use evidence."},
 {n:2,cluster:"Work",name:"Innovation and Creativity",desc:"Generate and test context-appropriate improvements, learn from pilots and address operational gaps."},
 {n:3,cluster:"Work",name:"Market Building",desc:"Understand market needs, support economically relevant initiatives and encourage job creation."},
 {n:4,cluster:"Work",name:"Stakeholder / Role-Based Leadership",desc:"Clarify goals and roles, mobilize resources and build productive stakeholder relationships."},
 {n:5,cluster:"People",name:"Communication and Influence",desc:"Communicate clearly, listen actively, exchange feedback and influence constructively."},
 {n:6,cluster:"People",name:"Teamwork",desc:"Coordinate contributions, cooperate, share information and resolve conflict constructively."},
 {n:7,cluster:"People",name:"Emotional Maturity",desc:"Regulate emotions, understand others’ perspectives and maintain constructive relationships under pressure."},
 {n:8,cluster:"People",name:"Ethics and Exemplariness",desc:"Apply public-service values and rules, act impartially, avoid conflicts of interest and model integrity."},
 {n:9,cluster:"People",name:"Diversity and Inclusion",desc:"Respect differences, prevent discrimination and enable fair participation."},
 {n:10,cluster:"People",name:"Empowerment and Motivation",desc:"Coach, recognize contributions, provide supported delegation and encourage development."},
 {n:11,cluster:"Results",name:"Serving Others",desc:"Prioritize service users, provide reliable information, uphold service standards and respond to grievances."},
 {n:12,cluster:"Results",name:"Time Management",desc:"Plan, prioritize, coordinate and deliver responsibilities on time."},
 {n:13,cluster:"Results",name:"Value-Added Work",desc:"Improve the value, quality and effectiveness of work rather than focusing only on activity."},
 {n:14,cluster:"Results",name:"Fulfilling Responsibility",desc:"Own commitments, report accurately, acknowledge mistakes and take corrective action."},
 {n:15,cluster:"Results",name:"Leadership",desc:"Provide direction and support that helps people and teams achieve institutional outcomes."}
];
const clusters = ["Work","People","Results"] as const;
function Card({title,subtitle,icon,onPress}:{title:string;subtitle:string;icon:string;onPress:()=>void}) {
 return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.card,pressed&&s.pressed]}><View style={s.icon}><Text style={s.iconText}>{icon}</Text></View><View style={{flex:1}}><Text style={s.cardTitle}>{title}</Text><Text style={s.cardSub}>{subtitle}</Text></View><Text style={s.chev}>›</Text></Pressable>;
}
function Unit({item}:{item:typeof units[number]}) {
 return <View style={s.unit}><Text style={s.unitNo}>{String(item.n).padStart(2,"0")}</Text><View style={{flex:1}}><Text style={s.unitTitle}>{item.name}</Text><Text style={s.unitDesc}>{item.desc}</Text></View></View>;
}
export default function App() {
 const [screen,setScreen]=useState<Screen>("home");
 const [cluster,setCluster]=useState<string>("All");
 const title:Record<Screen,string>={home:"Home",framework:"Competency Framework",study:"Study Sections",practice:"Practice Assessment",progress:"My Learning Progress"};
 const goFramework=()=>{setCluster("All");setScreen("framework");};
 return <SafeAreaView style={s.safe}><StatusBar barStyle="dark-content"/><ScrollView contentContainerStyle={s.container}>
  <View style={s.brand}><View style={s.logo}><Text style={s.logoText}>EC</Text></View><View><Text style={s.brandName}>EthioCompetence</Text><Text style={s.brandCaption}>CIVIL SERVICE • LEARNING</Text></View></View>
  {screen!=="home"&&<Pressable onPress={()=>setScreen("home")} style={s.back}><Text style={s.backText}>‹  Back to Home</Text></Pressable>}
  {screen==="home"?<>
   <View style={s.welcome}><Text style={s.welcomeKicker}>ETHIOPIAN PUBLIC SERVICE</Text><Text style={s.headline}>Learn your craft. Serve people well.</Text><Text style={s.heroBody}>A practical companion for growing your professional skills, one competency at a time.</Text><View style={s.rule}/><Text style={s.welcomeFoot}>YOUR LEARNING JOURNEY</Text></View>
   <View style={s.sectionHead}><Text style={s.section}>LEARNING</Text><Text style={s.sectionNote}>Choose where to begin</Text></View>
   <Card icon="▤" title="Competency Framework" subtitle="Browse 15 competency units in Work, People and Results" onPress={goFramework}/>
   <Card icon="◉" title="Study Sections" subtitle="Explore structured competency learning" onPress={()=>setScreen("study")}/>
   <Card icon="✓" title="Practice Assessment" subtitle="Scenario-based practice is planned for the next phase" onPress={()=>setScreen("practice")}/>
   <Card icon="▧" title="My Learning Progress" subtitle="Progress persistence is not yet enabled" onPress={()=>setScreen("progress")}/>
   <Text style={s.homeFoot}>Built around the Ethiopian Civil Service competency framework.</Text>
  </>:screen==="framework"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text><Text style={s.intro}>Explore the framework’s 15 competency areas. Filter by cluster to focus your reading.</Text>
   <View style={s.filters}>{["All",...clusters].map(x=><Pressable key={x} onPress={()=>setCluster(x)} style={[s.filter,cluster===x&&s.filterActive]}><Text style={[s.filterText,cluster===x&&s.filterTextActive]}>{x}</Text></Pressable>)}</View>
   {clusters.filter(x=>cluster==="All"||cluster===x).map(x=><View key={x}><Text style={s.cluster}>{x.toUpperCase()} · {units.filter(u=>u.cluster===x).length} UNITS</Text>{units.filter(u=>u.cluster===x).map(item=><Unit key={item.n} item={item}/>)}</View>)}
   <Text style={s.source}>Source: Federal Civil Service Commission, Behavioral Competency Framework, Meskerem 2017. A concise learning summary of the framework.</Text>
  </>:screen==="study"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text><Text style={s.intro}>The learning catalogue is organized by the framework clusters. Detailed lesson text, observable indicators and role-specific levels are being built as structured content in Phase 4.</Text>
   {clusters.map(x=><Card key={x} icon="▤" title={x} subtitle={units.filter(u=>u.cluster===x).length+" competency units"} onPress={()=>{setCluster(x);setScreen("framework");}}/>)}
   <Pressable onPress={goFramework} style={s.primary}><Text style={s.primaryText}>Browse all competency units</Text></Pressable>
  </>:screen==="practice"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text><View style={s.note}><Text style={s.noteTitle}>Not enabled yet</Text><Text style={s.noteBody}>The assessment engine, question provenance, answer feedback and scoring safeguards are scheduled after the framework content model. No mock score or unsupported exam claims are shown in this build.</Text></View><Pressable onPress={goFramework} style={s.primary}><Text style={s.primaryText}>Study the framework first</Text></Pressable>
  </>:<>
   <Text style={s.pageTitle}>{title[screen]}</Text><View style={s.note}><Text style={s.noteTitle}>Progress tracking is a later milestone</Text><Text style={s.noteBody}>This release does not persist learner completion, streaks or scores. Local-first progress storage and privacy-safe migration will be implemented only after the content and data model are validated.</Text></View><Pressable onPress={goFramework} style={s.primary}><Text style={s.primaryText}>Browse competencies</Text></Pressable>
  </>}
  <Text style={s.footer}>EthioCompetence · Android learning companion</Text>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.paper},
 container:{paddingHorizontal:22,paddingTop:12,paddingBottom:32},
 brand:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:24},
 logo:{width:42,height:42,borderRadius:8,backgroundColor:C.ink,alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:C.gold},
 logoText:{color:C.white,fontWeight:"800",fontSize:16},
 brandName:{fontSize:18,fontWeight:"700",color:C.ink,letterSpacing:-0.3},
 brandCaption:{fontSize:10,letterSpacing:1,color:C.muted,marginTop:3},
 welcome:{backgroundColor:C.ink,padding:23,borderRadius:12,marginBottom:28},
 welcomeKicker:{fontSize:10,fontWeight:"700",letterSpacing:1.4,color:"#D8BD82"},
 headline:{color:C.white,fontSize:27,fontWeight:"700",lineHeight:34,marginTop:13,letterSpacing:-0.6},
 heroBody:{color:"#E1E4E5",fontSize:15,lineHeight:23,marginTop:12},
 rule:{height:1,backgroundColor:"#536174",marginTop:22,marginBottom:13},
 welcomeFoot:{fontSize:10,letterSpacing:1.2,fontWeight:"700",color:"#D8BD82"},
 sectionHead:{marginBottom:13},
 section:{fontSize:11,fontWeight:"800",letterSpacing:1.5,color:C.green},
 sectionNote:{fontSize:14,color:C.muted,marginTop:5},
 card:{backgroundColor:C.white,borderRadius:10,padding:15,marginBottom:10,flexDirection:"row",alignItems:"center",gap:13,borderWidth:1,borderColor:C.line,minHeight:78},
 pressed:{backgroundColor:C.soft},
 icon:{width:38,height:38,borderRadius:8,backgroundColor:C.soft,alignItems:"center",justifyContent:"center"},
 iconText:{color:C.green,fontSize:19,fontWeight:"600"},
 cardTitle:{fontSize:15,fontWeight:"700",color:C.ink},
 cardSub:{fontSize:13,color:C.muted,marginTop:4,lineHeight:19},
 chev:{fontSize:24,color:C.gold},
 note:{backgroundColor:C.soft,borderRadius:10,padding:16,marginTop:12},
 noteTitle:{fontWeight:"700",fontSize:13,color:C.ink},
 noteBody:{fontSize:13,color:"#536174",lineHeight:19,marginTop:6},
 homeFoot:{fontSize:12,color:C.muted,lineHeight:18,marginTop:18},
 footer:{textAlign:"center",fontSize:11,color:C.muted,marginTop:28},
 back:{marginBottom:12,alignSelf:"flex-start",paddingVertical:5},
 backText:{color:C.green,fontWeight:"700",fontSize:14},
 pageTitle:{fontSize:25,fontWeight:"700",color:C.ink,marginBottom:8},
 intro:{fontSize:14,color:C.muted,lineHeight:21,marginBottom:16},
 filters:{flexDirection:"row",flexWrap:"wrap",gap:8,marginBottom:14},
 filter:{borderWidth:1,borderColor:"#CFC9BD",borderRadius:8,paddingVertical:8,paddingHorizontal:15,backgroundColor:"#FAF8F3"},
 filterActive:{backgroundColor:C.ink,borderColor:C.ink},
 filterText:{fontSize:13,color:C.ink,fontWeight:"600"},
 filterTextActive:{color:C.white},
 cluster:{fontSize:11,letterSpacing:1.1,fontWeight:"800",color:C.green,marginTop:15,marginBottom:9},
 unit:{backgroundColor:C.white,borderRadius:9,padding:15,marginBottom:9,flexDirection:"row",gap:12,borderWidth:1,borderColor:C.line},
 unitNo:{color:C.gold,fontSize:13,fontWeight:"800",width:25},
 unitTitle:{fontSize:15,fontWeight:"700",color:C.ink,lineHeight:21},
 unitDesc:{fontSize:13,lineHeight:20,color:C.muted,marginTop:5},
 source:{fontSize:11,lineHeight:16,color:C.muted,marginTop:15},
 primary:{backgroundColor:C.green,padding:15,borderRadius:9,alignItems:"center",marginTop:16},
 primaryText:{color:C.white,fontWeight:"700"},
});
// CI refresh: validate this PR against the merged Android lockfile/audit baseline (PR #6).

// CI trigger after syncing the exact committed npm lockfile from the merged base.
