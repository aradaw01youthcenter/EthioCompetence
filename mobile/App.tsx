import React, { useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const C = { ink:"#172B4D", gold:"#B58A35", paper:"#F7F5EF", muted:"#64748B", white:"#FFFFFF", pale:"#F4EBD6", line:"#E7E5DF" };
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
 return <SafeAreaProvider><SafeAreaView style={s.safe} edges={["top","bottom"]}><StatusBar barStyle="dark-content"/><ScrollView contentContainerStyle={s.container}>
  <View style={s.brand}><View style={s.logo}><Text style={s.logoText}>EC</Text></View><View><Text style={s.brandName}>EthioCompetence</Text><Text style={s.brandCaption}>CIVIL SERVICE • LEARNING</Text></View></View>
  {screen!=="home"&&<Pressable onPress={()=>setScreen("home")} style={s.back}><Text style={s.backText}>‹  Back to Home</Text></Pressable>}
  {screen==="home"?<>
   <View style={s.hero}><Text style={s.eyebrow}>YOUR PROFESSIONAL GROWTH</Text><Text style={s.headline}>Build competence.{"\n"}Serve with confidence.</Text><Text style={s.heroBody}>A structured learning companion for Ethiopia’s civil servants.</Text><View style={s.pill}><Text style={s.pillText}>PHASE 4 • FRAMEWORK LEARNING</Text></View></View>
   <Text style={s.section}>LEARNING SPACE</Text>
   <Card icon="▤" title="Competency Framework" subtitle="Browse 15 competency units in Work, People and Results" onPress={goFramework}/>
   <Card icon="◉" title="Study Sections" subtitle="Explore structured competency learning" onPress={()=>setScreen("study")}/>
   <Card icon="✓" title="Practice Assessment" subtitle="Scenario-based practice is planned for the next phase" onPress={()=>setScreen("practice")}/>
   <Card icon="▧" title="My Learning Progress" subtitle="Progress persistence is not yet enabled" onPress={()=>setScreen("progress")}/>
   <View style={s.note}><Text style={s.noteTitle}>Content integrity</Text><Text style={s.noteBody}>Framework overview is mapped from the uploaded Ethiopian Civil Service Commission Behavioral Competency Framework (Meskerem 2017). Full indicator-level content is being structured and reviewed before publication.</Text></View>
  </>:screen==="framework"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text><Text style={s.intro}>15 behavioral competency units grouped into three broad clusters. Select a cluster to filter.</Text>
   <View style={s.filters}>{["All",...clusters].map(x=><Pressable key={x} onPress={()=>setCluster(x)} style={[s.filter,cluster===x&&s.filterActive]}><Text style={[s.filterText,cluster===x&&s.filterTextActive]}>{x}</Text></Pressable>)}</View>
   {clusters.filter(x=>cluster==="All"||cluster===x).map(x=><View key={x}><Text style={s.cluster}>{x.toUpperCase()} · {units.filter(u=>u.cluster===x).length} UNITS</Text>{units.filter(u=>u.cluster===x).map(item=><Unit key={item.n} item={item}/>)}</View>)}
   <Text style={s.source}>Source: Federal Civil Service Commission, Behavioral Competency Framework, Meskerem 2017. This is a concise app summary, not a verbatim reproduction of the full framework.</Text>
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
 </ScrollView></SafeAreaView></SafeAreaProvider>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:C.paper},container:{paddingHorizontal:20,paddingTop:8,paddingBottom:48},brand:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:22},logo:{width:48,height:48,borderRadius:15,backgroundColor:C.ink,alignItems:"center",justifyContent:"center",borderWidth:1.5,borderColor:C.gold},logoText:{color:C.white,fontWeight:"800",fontSize:18},brandName:{fontSize:19,fontWeight:"800",color:C.ink},brandCaption:{fontSize:10,letterSpacing:1.4,color:C.muted,marginTop:3},hero:{backgroundColor:C.ink,borderRadius:24,padding:24,marginBottom:26},eyebrow:{color:"#E8C777",fontSize:10,fontWeight:"700",letterSpacing:1.5},headline:{color:C.white,fontSize:30,fontWeight:"800",lineHeight:36,marginTop:12},heroBody:{color:"#D5DFEA",fontSize:14,lineHeight:21,marginTop:12},pill:{alignSelf:"flex-start",marginTop:18,borderColor:"#7C8CA4",borderWidth:1,borderRadius:20,paddingVertical:7,paddingHorizontal:10},pillText:{color:"#E8C777",fontSize:9,fontWeight:"700",letterSpacing:1},section:{fontSize:11,fontWeight:"800",letterSpacing:1.5,color:C.muted,marginBottom:12},card:{backgroundColor:C.white,borderRadius:17,padding:16,marginBottom:11,flexDirection:"row",alignItems:"center",gap:13,borderWidth:1,borderColor:C.line,minHeight:82},pressed:{opacity:0.75},icon:{width:42,height:42,borderRadius:13,backgroundColor:C.pale,alignItems:"center",justifyContent:"center"},iconText:{color:C.ink,fontSize:20},cardTitle:{fontSize:15,fontWeight:"700",color:C.ink},cardSub:{fontSize:12,color:C.muted,marginTop:5,lineHeight:17},chev:{fontSize:26,color:C.gold},note:{backgroundColor:"#EEEAE0",borderRadius:16,padding:17,marginTop:13},noteTitle:{fontWeight:"800",fontSize:13,color:C.ink},noteBody:{fontSize:12,color:"#536174",lineHeight:18,marginTop:6},footer:{textAlign:"center",fontSize:11,color:C.muted,marginTop:24},back:{marginBottom:12,alignSelf:"flex-start"},backText:{color:C.gold,fontWeight:"700"},pageTitle:{fontSize:25,fontWeight:"800",color:C.ink,marginBottom:8},intro:{fontSize:14,color:C.muted,lineHeight:21,marginBottom:16},filters:{flexDirection:"row",flexWrap:"wrap",gap:8,marginBottom:14},filter:{borderWidth:1,borderColor:"#D9D5CB",borderRadius:22,paddingVertical:8,paddingHorizontal:15},filterActive:{backgroundColor:C.ink,borderColor:C.ink},filterText:{fontSize:12,color:C.ink,fontWeight:"600"},filterTextActive:{color:C.white},cluster:{fontSize:11,letterSpacing:1.3,fontWeight:"800",color:C.gold,marginTop:12,marginBottom:8},unit:{backgroundColor:C.white,borderRadius:14,padding:14,marginBottom:9,flexDirection:"row",gap:12,borderWidth:1,borderColor:C.line},unitNo:{color:C.gold,fontSize:14,fontWeight:"800",width:25},unitTitle:{fontSize:14,fontWeight:"700",color:C.ink},unitDesc:{fontSize:12,lineHeight:18,color:C.muted,marginTop:5},source:{fontSize:10,lineHeight:15,color:C.muted,marginTop:15},primary:{backgroundColor:C.ink,padding:15,borderRadius:14,alignItems:"center",marginTop:16},primaryText:{color:C.white,fontWeight:"700"}});
