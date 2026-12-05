import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native";
import { fetchPublishedFrameworkSections, FrameworkContentError, PublishedSection } from "./src/data/frameworkRepository";

const C = { ink:"#203247", gold:"#A9823D", paper:"#F5F2EA", muted:"#6B737B", white:"#FFFFFF", pale:"#EAE3D4", line:"#DCD7CD", green:"#536B5B", soft:"#ECE8DF" };
type Screen = "home" | "framework" | "study" | "unit" | "practice" | "progress";
const units = [
 {n:1,cluster:"Work",name:"Strategic Thinking",nameAm:"ስትራቴጂያዊ አስተሳሰብ",desc:"Align work with institutional mission, goals and longer-term priorities; analyze context and use evidence.",descAm:"ሥራን ከተቋሙ ተልዕኮ፣ ግቦችና የረጅም ጊዜ ቅድሚያዎች ጋር ማጣጣም፤ ሁኔታን መተንተንና ማስረጃን መጠቀም።"},
 {n:2,cluster:"Work",name:"Innovation and Creativity",nameAm:"ፈጠራና አዲስ ሀሳብ",desc:"Generate and test context-appropriate improvements, learn from pilots and address operational gaps.",descAm:"ለአካባቢው የሚስማሙ ማሻሻያዎችን ማመንጨትና መፈተሽ፤ ከሙከራዎች መማርና የአፈጻጸም ክፍተቶችን መፍታት።"},
 {n:3,cluster:"Work",name:"Market Building",nameAm:"ገበያን ማሳደግ",desc:"Understand market needs, support economically relevant initiatives and encourage job creation.",descAm:"የገበያ ፍላጎቶችን መረዳት፣ ኢኮኖሚያዊ ጠቀሜታ ያላቸውን እርምጃዎች መደገፍና የሥራ ዕድል ፈጠራን ማበረታታት።"},
 {n:4,cluster:"Work",name:"Stakeholder / Role-Based Leadership",nameAm:"ባለድርሻ አካላትና በሚና ላይ የተመሠረተ አመራር",desc:"Clarify goals and roles, mobilize resources and build productive stakeholder relationships.",descAm:"ግቦችንና ሚናዎችን ግልጽ ማድረግ፣ ሀብቶችን ማሰባሰብና ውጤታማ የባለድርሻ ግንኙነቶችን መገንባት።"},
 {n:5,cluster:"People",name:"Communication and Influence",nameAm:"ግንኙነትና ተጽዕኖ",desc:"Communicate clearly, listen actively, exchange feedback and influence constructively.",descAm:"በግልጽ መግባባት፣ በትኩረት ማዳመጥ፣ ግብረመልስ መለዋወጥና በገንቢ መንገድ ተጽዕኖ ማሳደር።"},
 {n:6,cluster:"People",name:"Teamwork",nameAm:"የቡድን ሥራ",desc:"Coordinate contributions, cooperate, share information and resolve conflict constructively.",descAm:"አስተዋጽኦዎችን ማስተባበር፣ መተባበር፣ መረጃ መጋራትና ግጭቶችን በገንቢ መንገድ መፍታት።"},
 {n:7,cluster:"People",name:"Emotional Maturity",nameAm:"ስሜታዊ ብስለት",desc:"Regulate emotions, understand others’ perspectives and maintain constructive relationships under pressure.",descAm:"ስሜቶችን መቆጣጠር፣ የሌሎችን አመለካከት መረዳትና በጫና ጊዜም ገንቢ ግንኙነቶችን ማስቀጠል።"},
 {n:8,cluster:"People",name:"Ethics and Exemplariness",nameAm:"ሥነ-ምግባርና አርአያነት",desc:"Apply public-service values and rules, act impartially, avoid conflicts of interest and model integrity.",descAm:"የሕዝብ አገልግሎት እሴቶችንና ደንቦችን መተግበር፣ ገለልተኛ መሆን፣ የጥቅም ግጭትን ማስወገድና ታማኝነትን በአርአያነት ማሳየት።"},
 {n:9,cluster:"People",name:"Diversity and Inclusion",nameAm:"ብዝሃነትና አካታችነት",desc:"Respect differences, prevent discrimination and enable fair participation.",descAm:"ልዩነቶችን ማክበር፣ አድሎአዊነትን መከላከልና ፍትሃዊ ተሳትፎን ማስቻል።"},
 {n:10,cluster:"People",name:"Empowerment and Motivation",nameAm:"ማብቃትና ማበረታታት",desc:"Coach, recognize contributions, provide supported delegation and encourage development.",descAm:"መምራትና ማሠልጠን፣ አስተዋጽኦን ማወቅ፣ በድጋፍ ሥልጣን መወከልና እድገትን ማበረታታት።"},
 {n:11,cluster:"Results",name:"Serving Others",nameAm:"ሌሎችን ማገልገል",desc:"Prioritize service users, provide reliable information, uphold service standards and respond to grievances.",descAm:"አገልግሎት ተጠቃሚዎችን ቅድሚያ መስጠት፣ ታማኝ መረጃ መስጠት፣ የአገልግሎት መስፈርቶችን ማክበርና ቅሬታዎችን መመለስ።"},
 {n:12,cluster:"Results",name:"Time Management",nameAm:"የጊዜ አስተዳደር",desc:"Plan, prioritize, coordinate and deliver responsibilities on time.",descAm:"ማቀድ፣ ቅድሚያ መስጠት፣ ማስተባበርና ኃላፊነቶችን በጊዜው ማስፈጸም።"},
 {n:13,cluster:"Results",name:"Value-Added Work",nameAm:"ተጨማሪ እሴት የሚያመጣ ሥራ",desc:"Improve the value, quality and effectiveness of work rather than focusing only on activity.",descAm:"በተግባር ብቻ ሳይሆን በሥራ እሴት፣ ጥራትና ውጤታማነት ላይ ማሻሻያ ማድረግ።"},
 {n:14,cluster:"Results",name:"Fulfilling Responsibility",nameAm:"ኃላፊነትን መወጣት",desc:"Own commitments, report accurately, acknowledge mistakes and take corrective action.",descAm:"ቃል የተገባውን መፈጸም፣ በትክክል ሪፖርት ማድረግ፣ ስህተቶችን መቀበልና የማስተካከያ እርምጃ መውሰድ።"},
 {n:15,cluster:"Results",name:"Leadership",nameAm:"አመራር",desc:"Provide direction and support that helps people and teams achieve institutional outcomes.",descAm:"ሰዎችና ቡድኖች የተቋሙን ውጤቶች እንዲያሳኩ አቅጣጫና ድጋፍ መስጠት።"}
];
const clusters = ["Work","People","Results"] as const;
function Card({title,subtitle,icon,onPress}:{title:string;subtitle:string;icon:string;onPress:()=>void}) {
 return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>[s.card,pressed&&s.pressed]}><View style={s.icon}><Text style={s.iconText}>{icon}</Text></View><View style={{flex:1}}><Text style={s.cardTitle}>{title}</Text><Text style={s.cardSub}>{subtitle}</Text></View><Text style={s.chev}>›</Text></Pressable>;
}
function Unit({item,lang,onPress}:{item:typeof units[number];lang:"en"|"am";onPress:()=>void}) {
 return <Pressable accessibilityRole="button" accessibilityLabel={lang==="am"?item.nameAm:item.name} onPress={onPress} style={({pressed})=>[s.unit,pressed&&s.pressed]}><Text style={s.unitNo}>{String(item.n).padStart(2,"0")}</Text><View style={{flex:1}}><Text style={s.unitTitle}>{lang==="am"?item.nameAm:item.name}</Text><Text style={s.unitDesc}>{lang==="am"?item.descAm:item.desc}</Text><Text style={s.unitOpen}>{lang==="am"?"የጥናት ማጠቃለያ ይክፈቱ ›":"Open learning summary ›"}</Text></View></Pressable>;
}
export default function App() {
 const [screen,setScreen]=useState<Screen>("home");
 const [cluster,setCluster]=useState<string>("All");
 const [selectedUnit,setSelectedUnit]=useState<typeof units[number]|null>(null);
 const [lang,setLang]=useState<"en"|"am">("am");
 const [publishedSections,setPublishedSections]=useState<PublishedSection[]>([]);
 const [contentState,setContentState]=useState<"loading"|"ready"|"error">("loading");
 const [contentError,setContentError]=useState("");
 const loadPublishedContent=async()=>{
  setContentState("loading");setContentError("");
  try { const sections=await fetchPublishedFrameworkSections({frameworkVersion:"Meskerem 2017"});setPublishedSections(sections);setContentState("ready"); }
  catch(error){setContentError(error instanceof FrameworkContentError?error.message:"Unable to load published learning content.");setContentState("error");}
 };
 useEffect(()=>{void loadPublishedContent();},[]);
 const am=lang==="am";
 const title:Record<Screen,string>={home:am?"መነሻ":"Home",framework:am?"የብቃት ማዕቀፍ":"Competency Framework",study:am?"የጥናት ክፍሎች":"Study Sections",practice:am?"የልምምድ ምዘና":"Practice Assessment",progress:am?"የደረስኩበት ደረጃ":"My Learning Progress",unit:am?"የብቃት ማጠናከሪያ":"Competency Study"};
 const goFramework=()=>{setCluster("All");setScreen("framework");};
 return <SafeAreaView style={s.safe}><StatusBar barStyle="dark-content"/><ScrollView contentContainerStyle={s.container}>
  <View style={s.brand}><View style={s.logo}><Text style={s.logoText}>EC</Text></View><View><Text style={s.brandName}>EthioCompetence</Text><Text style={s.brandCaption}>CIVIL SERVICE • LEARNING</Text></View></View>
  <Pressable onPress={()=>setLang(am?"en":"am")} style={s.lang}><Text style={s.langText}>{am?"English":"አማርኛ"}</Text></Pressable>
  {screen!=="home"&&<Pressable onPress={()=>setScreen("home")} style={s.back}><Text style={s.backText}>{am?"‹  ወደ መነሻ":"‹  Back to Home"}</Text></Pressable>}
  {screen==="home"?<>
   <View style={s.welcome}><Text style={s.welcomeKicker}>{am?"የኢትዮጵያ ሕዝብ አገልግሎት":"ETHIOPIAN PUBLIC SERVICE"}</Text><Text style={s.headline}>{am?"በሙያዎ ይዳብሩ፤ ሕዝብን በብቃት ያገልግሉ።":"Learn your craft. Serve people well."}</Text><Text style={s.heroBody}>{am?"የሙያ ብቃትዎን በየደረጃው ለማሳደግ የሚረዳ መመሪያ።":"A practical companion for growing your professional skills, one competency at a time."}</Text><View style={s.rule}/><Text style={s.welcomeFoot}>{am?"የእርስዎ የትምህርት ጉዞ":"YOUR LEARNING JOURNEY"}</Text></View>
   <View style={s.sectionHead}><Text style={s.section}>{am?"ትምህርት":"LEARNING"}</Text><Text style={s.sectionNote}>{am?"ከየት እንደሚጀምሩ ይምረጡ":"Choose where to begin"}</Text></View>
   <Card icon="▤" title={am?"የብቃት ማዕቀፍ":"Competency Framework"} subtitle={am?"በሥራ፣ በሰዎችና በውጤት 15 የብቃት ክፍሎችን ይመልከቱ":"Browse 15 competency units in Work, People and Results"} onPress={goFramework}/>
   <Card icon="◉" title={am?"የጥናት ክፍሎች":"Study Sections"} subtitle={am?"የተደራጀ የብቃት ትምህርትን ይመልከቱ":"Explore structured competency learning"} onPress={()=>setScreen("study")}/>
   <Card icon="✓" title={am?"የልምምድ ምዘና":"Practice Assessment"} subtitle={am?"በሁኔታዎች ላይ የተመሠረተ ልምምድ በቀጣይ ደረጃ ይዘጋጃል":"Scenario-based practice is planned for the next phase"} onPress={()=>setScreen("practice")}/>
   <Card icon="▧" title={am?"የደረስኩበት ደረጃ":"My Learning Progress"} subtitle={am?"የእድገት መዝገብ ገና አልተነቃም":"Progress persistence is not yet enabled"} onPress={()=>setScreen("progress")}/>
   <Text style={s.homeFoot}>{am?"በኢትዮጵያ የሲቪል ሰርቪስ የብቃት ማዕቀፍ ላይ የተመሠረተ።":"Built around the Ethiopian Civil Service competency framework."}</Text>
  </>:screen==="framework"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text><Text style={s.intro}>{am?"የማዕቀፉን 15 የብቃት ዘርፎች ይመልከቱ። በቡድን በመምረጥ ያተኩሩ።":"Explore the framework’s 15 competency areas. Filter by cluster to focus your reading."}</Text>
   <View style={s.filters}>{["All",...clusters].map(x=><Pressable key={x} onPress={()=>setCluster(x)} style={[s.filter,cluster===x&&s.filterActive]}><Text style={[s.filterText,cluster===x&&s.filterTextActive]}>{am?({All:"ሁሉም",Work:"ሥራ",People:"ሰዎች",Results:"ውጤቶች"} as Record<string,string>)[x]:x}</Text></Pressable>)}</View>
   {clusters.filter(x=>cluster==="All"||cluster===x).map(x=><View key={x}><Text style={s.cluster}>{am?({Work:"ሥራ",People:"ሰዎች",Results:"ውጤቶች"} as Record<string,string>)[x]:x.toUpperCase()} · {units.filter(u=>u.cluster===x).length} {am?"ክፍሎች":"UNITS"}</Text>{units.filter(u=>u.cluster===x).map(item=><Unit key={item.n} item={item} lang={lang} onPress={()=>{setSelectedUnit(item);setScreen("unit");}}/>)}</View>)}
   <Text style={s.source}>{am?"ማስታወሻ፦ እነዚህ የብቃት መግለጫዎች ከይፋዊው ሰነድ ጋር በመስመር ደረጃ ገና አልተረጋገጡም፤ የኮሚሽኑ ይፋዊ ቃላት አይደሉም።":"Editorial draft: these competency descriptions have not yet been verified line-by-line against the supplied official framework. They are not official Commission wording."}</Text>
  </>:screen==="unit"?<>
   <Text style={s.pageTitle}>{selectedUnit?(am?selectedUnit.nameAm:selectedUnit.name):title.unit}</Text><Text style={s.cluster}>{selectedUnit?((am?({Work:"ሥራ",People:"ሰዎች",Results:"ውጤቶች"} as Record<string,string>)[selectedUnit.cluster]:selectedUnit.cluster.toUpperCase())+" · "+String(selectedUnit.n).padStart(2,"0")):""}</Text>
   <View style={s.note}><Text style={s.noteTitle}>{am?"የብቃት ማጠናከሪያ":"Competency in practice"}</Text><Text style={s.noteBody}>{selectedUnit?(am?selectedUnit.descAm:selectedUnit.desc):(am?"ይዘት አልተገኘም":"No content selected")}</Text></View>
   <Text style={s.cluster}>{am?"በራስዎ ላይ ያስቡ":"REFLECTION"}</Text><View style={s.note}><Text style={s.noteBody}>{am?"በዚህ ብቃት የሚጠይቅ የሥራ ሁኔታ ያስቡ። ምን እርምጃ ወሰዱ? ምን ማስረጃ ውጤቱን ያሳያል? በቀጣይ ጊዜ ምን ያሻሽላሉ?":"Think of a real work situation requiring this competency. What action did you take? What evidence showed the result? What would you improve next time?"}</Text></View>
   <Text style={s.source}>{am?"ይህ የአሁኑ ስሪት የአጭር ማጠናከሪያ ማጠቃለያ ነው፤ የኮሚሽኑን ሙሉ ይፋዊ የትምህርት ጽሑፍ አይደለም።":"This is a concise learning summary, not the Commission’s full authoritative instructional text."}</Text><Pressable onPress={()=>setScreen("framework")} style={s.primary}><Text style={s.primaryText}>{am?"ወደ የብቃት ዝርዝር":"Back to competency list"}</Text></Pressable>
  </>:screen==="study"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text>
   <Text style={s.intro}>{am?"የተፈቀደና የታተመ የትምህርት ይዘት ከደህንነቱ የተጠበቀ የይዘት ማከማቻ ይጫናል።":"Published, editorially approved learning material is retrieved securely from the content repository."}</Text>
   {contentState==="loading"?<View style={s.note}><Text style={s.noteTitle}>{am?"ይዘት በመጫን ላይ…":"Loading published lessons…"}</Text><Text style={s.noteBody}>{am?"እባክዎ ይጠብቁ።":"Please wait while the app checks for published sections."}</Text></View>:null}
   {contentState==="error"?<View style={s.note}><Text style={s.noteTitle}>{am?"የይዘት አገልግሎት አልተገኘም":"Learning content unavailable"}</Text><Text style={s.noteBody}>{contentError}</Text><Pressable accessibilityRole="button" onPress={()=>void loadPublishedContent()} style={s.primary}><Text style={s.primaryText}>{am?"እንደገና ይሞክሩ":"Retry"}</Text></Pressable></View>:null}
   {contentState==="ready"&&publishedSections.length===0?<View style={s.note}><Text style={s.noteTitle}>{am?"ገና የታተመ ትምህርት የለም":"No published lessons yet"}</Text><Text style={s.noteBody}>{am?"የተረጋገጠ ይዘት እስኪጸድቅና እስኪታተም ድረስ ይህ ክፍል ባዶ ይቆያል።":"Verified material appears here only after editorial approval and publication."}</Text></View>:null}
   {contentState==="ready"&&publishedSections.map(section=><View key={section.id} style={s.note}>
    <Text style={s.cluster}>{section.sectionCode} · {section.frameworkVersion}</Text><Text style={s.noteTitle}>{am?section.titleAm:(section.titleEn||section.titleAm)}</Text>
    {section.contentBlocks.map((block,index)=><View key={block.id||String(index)} style={{marginTop:12}}>
     {(block.type==="heading"||block.type==="callout"||block.type==="reflection")&&(am?block.titleAm:block.titleEn)?<Text style={s.noteTitle}>{am?block.titleAm:block.titleEn}</Text>:null}
     {(am?block.bodyAm:block.bodyEn)||(am?block.bodyEn:block.bodyAm)?<Text style={s.noteBody}>{(am?block.bodyAm:block.bodyEn)||(am?block.bodyEn:block.bodyAm)}</Text>:null}
     {block.type==="bullet_list"?((am?block.bulletsAm:block.bulletsEn)||(am?block.bulletsEn:block.bulletsAm)||[]).map((bullet,j)=><Text key={j} style={s.noteBody}>• {bullet}</Text>):null}
    </View>)}
   </View>)}
   <Text style={s.cluster}>{am?"የብቃት ማጠናከሪያዎች":"COMPETENCY SUMMARY FALLBACK"}</Text>
   <Text style={s.intro}>{am?"ይህ የአጭር ማጠናከሪያ ማጠቃለያ ነው፤ የተሟላ ይፋዊ የትምህርት ጽሑፍ አይደለም።":"These locally bundled concise summaries are distinct from full authoritative instructional content."}</Text>
   {clusters.map(x=><Card key={x} icon="▤" title={am?({Work:"ሥራ",People:"ሰዎች",Results:"ውጤቶች"} as Record<string,string>)[x]:x} subtitle={units.filter(u=>u.cluster===x).length+(am?" የብቃት ክፍሎች":" competency units")} onPress={()=>{setCluster(x);setScreen("framework");}}/> )}
   <Pressable onPress={goFramework} style={s.primary}><Text style={s.primaryText}>{am?"ሁሉንም የብቃት ክፍሎች ይመልከቱ":"Browse all competency units"}</Text></Pressable>
  </>:screen==="practice"?<>
   <Text style={s.pageTitle}>{title[screen]}</Text><View style={s.note}><Text style={s.noteTitle}>{am?"ገና አልተነቃም":"Not enabled yet"}</Text><Text style={s.noteBody}>{am?"የምዘና ሞተር፣ የጥያቄዎች ምንጭ፣ የመልስ ግብረመልስና የውጤት ጥበቃዎች የይዘት ሞዴሉ ከተረጋገጠ በኋላ ይተገበራሉ። በዚህ ስሪት ሐሰተኛ ውጤት አይታይም።":"The assessment engine, question provenance, answer feedback and scoring safeguards are scheduled after the framework content model. No mock score or unsupported exam claims are shown in this build."}</Text></View><Pressable onPress={goFramework} style={s.primary}><Text style={s.primaryText}>{am?"መጀመሪያ ማዕቀፉን ያጥኑ":"Study the framework first"}</Text></Pressable>
  </>:<>
   <Text style={s.pageTitle}>{title[screen]}</Text><View style={s.note}><Text style={s.noteTitle}>{am?"የእድገት ክትትል በቀጣይ ደረጃ ይመጣል":"Progress tracking is a later milestone"}</Text><Text style={s.noteBody}>{am?"ይህ ስሪት የተጠናቀቁ ትምህርቶችን፣ ተከታታይ ቀናትን ወይም ውጤቶችን አያስቀምጥም። የግላዊነት ጥበቃ ያለው የአካባቢ ማከማቻ የይዘትና የውሂብ ሞዴሉ ከተረጋገጠ በኋላ ይተገበራል።":"This release does not persist learner completion, streaks or scores. Local-first progress storage and privacy-safe migration will be implemented only after the content and data model are validated."}</Text></View><Pressable onPress={goFramework} style={s.primary}><Text style={s.primaryText}>{am?"ብቃቶችን ይመልከቱ":"Browse competencies"}</Text></Pressable>
  </>}
  <Text style={s.footer}>{am?"EthioCompetence · የAndroid የትምህርት መሳሪያ":"EthioCompetence · Android learning companion"}</Text>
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
 back:{marginBottom:12,alignSelf:"flex-start",paddingVertical:5}, lang:{alignSelf:"flex-end",borderWidth:1,borderColor:C.gold,borderRadius:7,paddingHorizontal:12,paddingVertical:7,marginTop:-16,marginBottom:10}, langText:{fontWeight:"700",color:C.ink,fontSize:12},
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
 unitOpen:{fontSize:12,fontWeight:"700",color:C.green,marginTop:8},
 source:{fontSize:11,lineHeight:16,color:C.muted,marginTop:15},
 primary:{backgroundColor:C.green,padding:15,borderRadius:9,alignItems:"center",marginTop:16},
 primaryText:{color:C.white,fontWeight:"700"},
});
// CI refresh: rerun validation after PR #7 was squash-merged and PR #8 retargeted to the integrated foundation.

// Conflict resolution: preserve Amharic-first localization and English switching atop the foundation UI.

// CI refresh: validate rebased PR #8 against the Phase 4 base.
