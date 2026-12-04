import React from "react";
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";

const colors = { ink: "#172B4D", gold: "#B58A35", paper: "#F7F5EF", muted: "#64748B", white: "#FFFFFF" };

function Feature({ title, subtitle, icon }: { title: string; subtitle: string; icon: string }) {
  return <View style={styles.feature}><Text style={styles.featureIcon}>{icon}</Text><View style={{flex:1}}><Text style={styles.featureTitle}>{title}</Text><Text style={styles.featureSubtitle}>{subtitle}</Text></View><Text style={styles.chevron}>›</Text></View>;
}

export default function App() {
  return <SafeAreaView style={styles.safe}><StatusBar barStyle="dark-content" backgroundColor={colors.paper}/><ScrollView contentContainerStyle={styles.container}>
    <View style={styles.brand}><View style={styles.logo}><Text style={styles.logoText}>EC</Text></View><View><Text style={styles.brandName}>EthioCompetence</Text><Text style={styles.brandCaption}>CIVIL SERVICE • LEARNING</Text></View></View>
    <View style={styles.hero}><Text style={styles.eyebrow}>YOUR PROFESSIONAL GROWTH</Text><Text style={styles.headline}>Build competence.{ "\n" }Serve with confidence.</Text><Text style={styles.heroBody}>A structured learning companion for Ethiopia’s civil servants.</Text><View style={styles.pill}><Text style={styles.pillText}>ANDROID FOUNDATION • PREVIEW</Text></View></View>
    <Text style={styles.sectionLabel}>LEARNING SPACE</Text>
    <Feature icon="▤" title="Competency Framework" subtitle="Explore the official framework and competency areas"/>
    <Feature icon="◉" title="Study Sections" subtitle="Learn in focused blocks and track your progress"/>
    <Feature icon="✓" title="Practice Assessment" subtitle="Prepare with quizzes and trusted score evaluation"/>
    <Feature icon="▧" title="My Learning Progress" subtitle="Review completed sections and achievements"/>
    <View style={styles.note}><Text style={styles.noteTitle}>Foundation build</Text><Text style={styles.noteBody}>This initial shell intentionally contains no fabricated framework content, authentication, or learner records. Those will be integrated behind verified data and access controls.</Text></View>
    <Text style={styles.footer}>Designed for focused, accessible learning.</Text>
  </ScrollView></SafeAreaView>;
}

const styles=StyleSheet.create({safe:{flex:1,backgroundColor:colors.paper},container:{padding:22,paddingBottom:36},brand:{flexDirection:"row",alignItems:"center",gap:12,marginTop:8,marginBottom:26},logo:{width:48,height:48,borderRadius:15,backgroundColor:colors.ink,alignItems:"center",justifyContent:"center",borderWidth:1.5,borderColor:colors.gold},logoText:{color:colors.white,fontWeight:"800",fontSize:18},brandName:{fontSize:19,fontWeight:"800",color:colors.ink},brandCaption:{fontSize:10,letterSpacing:1.4,color:colors.muted,marginTop:3},hero:{backgroundColor:colors.ink,borderRadius:24,padding:24,marginBottom:28},eyebrow:{color:"#E8C777",fontSize:10,fontWeight:"700",letterSpacing:1.5},headline:{color:colors.white,fontSize:30,fontWeight:"800",lineHeight:36,marginTop:12},heroBody:{color:"#D5DFEA",fontSize:14,lineHeight:21,marginTop:12},pill:{alignSelf:"flex-start",marginTop:18,borderColor:"#7C8CA4",borderWidth:1,borderRadius:20,paddingVertical:7,paddingHorizontal:10},pillText:{color:"#E8C777",fontSize:9,fontWeight:"700",letterSpacing:1},sectionLabel:{fontSize:11,fontWeight:"800",letterSpacing:1.5,color:colors.muted,marginBottom:12},feature:{backgroundColor:colors.white,borderRadius:17,padding:16,marginBottom:11,flexDirection:"row",alignItems:"center",gap:13,borderWidth:1,borderColor:"#E7E5DF"},featureIcon:{width:42,height:42,borderRadius:13,backgroundColor:"#F4EBD6",color:colors.ink,textAlign:"center",textAlignVertical:"center",fontSize:20,overflow:"hidden",paddingTop:8},featureTitle:{fontSize:15,fontWeight:"700",color:colors.ink},featureSubtitle:{fontSize:12,color:colors.muted,marginTop:5,lineHeight:17},chevron:{fontSize:26,color:colors.gold},note:{backgroundColor:"#EEEAE0",borderRadius:16,padding:17,marginTop:13},noteTitle:{fontWeight:"800",fontSize:13,color:colors.ink},noteBody:{fontSize:12,color:"#536174",lineHeight:18,marginTop:6},footer:{textAlign:"center",fontSize:11,color:colors.muted,marginTop:24}});
