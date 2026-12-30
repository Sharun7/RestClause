package in.restclause.mobile;

import android.app.*;
import android.os.Bundle;
import android.content.Intent;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;
import android.text.*;
import java.util.*;

public class Main extends Activity {
 static final int INK=0xff102344, JADE=0xff125b78, PAPER=0xffeff4fb, MINT=0xffd8f1ff, GOLD=0xffffbf73, WHITE=Color.WHITE, MUTED=0xff496362;
 LinearLayout page,root;
 int screen=0;
 boolean ml=false,demo=false;
 String[] a=new String[22];
 Map<Integer,View> inputs=new LinkedHashMap<>();
 String draft,generated;
 String t(String en,String mal){return ml?mal:en;}
 int dp(int v){return Math.round(v*getResources().getDisplayMetrics().density);}
 String price(int p){return "₹"+java.math.BigDecimal.valueOf(p,2).stripTrailingZeros().toPlainString();}
 GradientDrawable shape(int c,int r){GradientDrawable g=new GradientDrawable();g.setColor(c);g.setCornerRadius(dp(r));return g;}
 LinearLayout box(LinearLayout target,boolean horizontal,int color,int pad){
   LinearLayout v=new LinearLayout(this);v.setOrientation(horizontal?0:1);v.setGravity(Gravity.CENTER_VERTICAL);
   v.setPadding(dp(pad),dp(pad),dp(pad),dp(pad));v.setBackground(shape(color,20));target.addView(v,-1,-2);return v;
 }
 TextView label(LinearLayout parent,String str,int size,int col,boolean strong){
   TextView v=new TextView(this);v.setText(str);v.setTextSize(size);v.setTextColor(col);
   if(strong)v.setTypeface(Typeface.create("sans-serif-medium",Typeface.BOLD));
   v.setPadding(0,dp(4),0,dp(4));parent.addView(v,new LinearLayout.LayoutParams(parent.getOrientation()==0?0:-1,-2,parent.getOrientation()==0?1:0));return v;
 }
 Button btn(LinearLayout parent,String str,int bg,int fg,Runnable fn){
   Button b=new Button(this);b.setAllCaps(false);b.setText(str);b.setTextColor(fg);b.setTextSize(15);b.setBackground(new android.graphics.drawable.RippleDrawable(android.content.res.ColorStateList.valueOf(0x25006655),shape(bg,14),null));b.setMinWidth(dp(48));b.setMinimumHeight(dp(50));b.setPadding(dp(10),dp(9),dp(10),dp(9));
   b.setOnClickListener(x->fn.run());
   boolean h=parent.getOrientation()==0;
   LinearLayout.LayoutParams l=new LinearLayout.LayoutParams(h?0:-1,-2,h?1:0);l.setMargins(h?dp(3):0,h?0:dp(10),h?dp(3):0,0);parent.addView(b,l);return b;
 }
 void gap(){page.addView(new Space(this),-1,dp(16));}
 void info(String s){label(page,s,15,MUTED,false);}
 void title(String s){label(page,s,26,INK,true);}
 void save(){for(int k:inputs.keySet()){
   View v=inputs.get(k);String s=v instanceof EditText?((EditText)v).getText().toString().trim():String.valueOf(((Spinner)v).getSelectedItemPosition());
   if(k==22)draft=s;else a[k]=s;
 }}
 void open(int index){save();render(index);}
 void clear(){a=new String[22];demo=false;draft=null;render(0);}
 @Override public void onCreate(Bundle state){
   super.onCreate(state);getWindow().setStatusBarColor(INK);getWindow().setNavigationBarColor(WHITE);
   getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
   render(0);
 }
 void render(int index){
   screen=index;inputs.clear();
   if(!demo&&screen>=1&&screen<=4)getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
   root=new LinearLayout(this);root.setOrientation(1);root.setBackgroundColor(PAPER);
   if(android.os.Build.VERSION.SDK_INT>=35)root.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(0,i.getSystemWindowInsetTop(),0,i.getSystemWindowInsetBottom());return i;});
   LinearLayout head=box(root,true,PAPER,12);
   label(head,"  RestClause",21,INK,true);
   Button lang=btn(head,t("മലയാളം","English"),MINT,JADE,()->{save();if(Objects.equals(draft,generated))draft=null;ml=!ml;render(screen);});
   lang.setLayoutParams(new LinearLayout.LayoutParams(dp(105),-2));
   ScrollView scroll=new ScrollView(this);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
   page=new LinearLayout(this);page.setOrientation(1);page.setPadding(dp(18),dp(6),dp(18),dp(24));scroll.addView(page);
   if(index==0)home();else if(index<4)form();else if(index==4)result();else if(index==5)examples();else help();
   LinearLayout nav=box(root,true,WHITE,9);
   String[] labels={t("Check","ഷിഫ്റ്റ്"),t("Examples","മാതൃക"),t("Help","സഹായം")};
   int[] targets={0,5,6};
   for(int j=0;j<3;j++){int dst=targets[j];boolean active=screen==dst||(screen<5&&j==0);
     btn(nav,labels[j],active?MINT:WHITE,active?JADE:MUTED,()->open(dst));}
   setContentView(root);
   if(android.animation.ValueAnimator.areAnimatorsEnabled()){
     page.setAlpha(0f);page.setTranslationY(dp(12));
     page.animate().translationY(0).alpha(1f).setDuration(300).start();
   }
 }
 void home(){
   LinearLayout hero=box(page,false,INK,21);
   label(hero,t("KERALA    /    OFFLINE","റൈഡർ സഹായി    /    ഓഫ്‌ലൈൻ"),12,GOLD,true);
   label(hero,t("Did your break change your bonus?","ഇടവേള എടുത്തപ്പോൾ ബോണസ് മാറിയോ?"),ml?24:29,WHITE,true);
   ImageView art=new ImageView(this);
   art.setScaleType(ImageView.ScaleType.CENTER_CROP);
   art.setImageResource(getResources().getIdentifier("kerala","drawable",getPackageName()));
   art.setBackground(shape(INK,14));art.setClipToOutline(true);
   hero.addView(art,-1,dp(146));
   hero.setElevation(dp(5));
   if(android.animation.ValueAnimator.areAnimatorsEnabled()){
     art.setAlpha(0f);art.setRotationX(9f);art.setTranslationY(dp(10));
     art.animate().alpha(1f).rotationX(0f).translationY(0).setDuration(540).start();
   }
   btn(hero,t("Check my shift   →","പരിശോധിക്കാം   →"),GOLD,INK,()->{if(demo){a=new String[22];draft=null;demo=false;}render(1);});
   gap();label(page,t("Try a sample","ഉദാഹരണം"),18,INK,true);
   LinearLayout card=box(page,false,WHITE,16);
   label(card,t("Palakkad   ·   Fictional shift","പാലക്കാട്   ·   സാങ്കൽപ്പികം"),15,JADE,true);
   label(card,t("6 deliveries   /   195 min   /   ₹0","6 ഡെലിവറി   /   195 മിനിറ്റ്   /   ₹0"),18,INK,true);
   btn(card,t("See the calculation","കണക്ക് കാണുക"),MINT,JADE,()->sample(0));
   gap();info(t("Your shift stays in memory. Only share a question after checking its contents.","വിവരങ്ങൾ മെമ്മറിയിൽ മാത്രം. പരിശോധിച്ച ശേഷം മാത്രം പങ്കിടുക."));
   if(a[0]!=null)btn(page,t("Clear session","മായ്ക്കുക"),WHITE,JADE,this::clear);
 }

 void field(int k,String en,String mal,String hint,int type){
   TextView l=label(page,t(en,mal),14,INK,true);
   EditText e=new EditText(this);e.setId(View.generateViewId());l.setLabelFor(e.getId());
   e.setSingleLine(k!=22);e.setInputType(type|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);e.setHint(hint);e.setText(k==22?draft:a[k]);
   if(k==22){e.setSingleLine(false);e.setMinLines(4);}
   e.setTextColor(INK);e.setHintTextColor(MUTED);e.setBackground(shape(WHITE,12));e.setMinHeight(dp(52));e.setPadding(dp(13),dp(8),dp(13),dp(8));e.setTextSize(17);
   e.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
   e.setFilters(new InputFilter[]{new InputFilter.LengthFilter(k==22?1200:80)});
   page.addView(e,-1,-2);inputs.put(k,e);
 }
 void choice(int k,String name,String[] options){
   label(page,name,14,INK,true);Spinner v=new Spinner(this);v.setContentDescription(name);v.setMinimumHeight(dp(54));
   ArrayAdapter<String> adapter=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,options);v.setAdapter(adapter);
   v.setSelection(a[k]==null?0:Integer.parseInt(a[k]));page.addView(v,-1,-2);inputs.put(k,v);
 }
 void form(){
   LinearLayout progress=box(page,true,PAPER,0);
   for(int j=1;j<=3;j++){
     View segment=new View(this);
     segment.setBackground(shape(j<=screen?JADE:0xffdce5df,3));
     LinearLayout.LayoutParams bar=new LinearLayout.LayoutParams(0,dp(5),1);
     bar.setMargins(0,0,dp(5),dp(10));progress.addView(segment,bar);
   }
   label(page,t("STEP ","ഘട്ടം ")+screen+" / 3    ·    IST",13,JADE,true);
   if(screen==1){
    title(t("Your shift","ഷിഫ്റ്റ്"));info(t("One date in India. Use 24-hour times.","ഒരു ദിവസം മാത്രം. 24 മണിക്കൂർ സമയം."));
    field(0,"Offer ID","ഓഫർ ഐഡി","",1);field(1,"Version","പതിപ്പ്","",2);field(2,"District","ജില്ല","",1);field(3,"Date","തീയതി","YYYY-MM-DD",1);
    field(4,"Start","തുടക്കം","HH:MM",1);field(5,"End","അവസാനം","HH:MM",1);field(6,"Eligible deliveries","ഡെലിവറി","",2);field(7,"Online minutes","മിനിറ്റ്","",2);
    choice(8,t("Statement","സ്റ്റേറ്റ്മെന്റ്"),new String[]{t("Choose","തിരഞ്ഞെടുക്കുക"),t("Pending","വന്നിട്ടില്ല"),t("Final","അന്തിമം")});
    field(9,"Bonus line (₹)","രേഖയിലെ ബോണസ് (₹)","",8194);
   }else if(screen==2){
    title(t("Accepted offer","ഓഫർ"));info(t("Only for one fixed bonus with no other conditions. Leave missing terms blank.","മറ്റു വ്യവസ്ഥകളില്ലാത്ത സ്ഥിര ബോണസിന് മാത്രം."));
    field(10,"Required deliveries","ആവശ്യമായ ഡെലിവറി","",2);field(11,"Required minutes","ആവശ്യമായ മിനിറ്റ്","",2);field(12,"Bonus (₹)","ബോണസ് (₹)","",8194);field(13,"Offer record reference","രേഖ നമ്പർ","",1);
    choice(14,t("Time rule","സമയ വ്യവസ്ഥ"),new String[]{t("Unknown / other","അറിയില്ല"),t("No waiver","ഇളവില്ല"),t("Orange/red at start waives minutes","ഓറഞ്ച് / റെഡ് സമയ ഇളവ്")});
   }else{
    title(t("Heat evidence","മുന്നറിയിപ്പ്"));info(t("Use only a current heatwave record for the exact district. A daily colour is insufficient.","അതേ ജില്ലയിലെ ഉഷ്ണതരംഗ രേഖ മാത്രം. നിറം മാത്രം പോരാ."));
    field(15,"Bulletin ID","രേഖ നമ്പർ","",1);field(16,"District","ജില്ല","",1);field(17,"Issue date","തീയതി","YYYY-MM-DD",1);
    field(18,"Issued","പ്രസിദ്ധീകരണം","HH:MM",1);field(19,"Valid from","തുടക്കം","HH:MM",1);field(20,"Valid until","അവസാനം","HH:MM",1);
    choice(21,t("Heatwave severity","തീവ്രത"),new String[]{t("Unknown / mixed","അവ്യക്തം"),t("Yellow","മഞ്ഞ"),t("Orange","ഓറഞ്ച്"),t("Red","ചുവപ്പ്"),t("Explicit negative","ഇല്ലെന്ന് രേഖയുണ്ട്")});
   }
   btn(page,screen==3?t("Calculate","കണക്കാക്കുക"):t("Continue →","തുടരുക →"),JADE,WHITE,()->{
    save();draft=null;Rule r=new Rule(a);
    if(screen==1&&r.reason.equals("input")){Toast.makeText(this,t("Check the date, times, orders and final line.","തീയതി, സമയം, ഓർഡർ, തുക പരിശോധിക്കുക."),Toast.LENGTH_LONG).show();return;}
    render(screen==1&&!r.reason.equals("pending")?2:screen==2&&r.reason.equals("bulletin")?3:4);
   });
   btn(page,t("Back","പിന്നിലേക്ക്"),WHITE,JADE,()->open(screen-1));
 }
 void sample(int n){
   if(!demo&&a[0]!=null){
     new AlertDialog.Builder(this).setMessage(t("Replace this shift with a fictional example?", "ഈ ഷിഫ്റ്റിന് പകരം മാതൃക തുറക്കണോ?"))
       .setNegativeButton(android.R.string.cancel,null)
       .setPositiveButton(android.R.string.ok,(dlg,which)->loadSample(n)).show();
   } else loadSample(n);
 }
 void loadSample(int n){
   a=new String[]{"RC6","3","Palakkad","2026-05-15","12:00","16:00",n==1?"5":"6","195","2",n==3?"120":"0","6","210","120","RC6-v3","2",n==2?"B18":"B17","Palakkad","2026-05-15","10:00","11:00","16:30",n==2?"0":"2"};
   demo=true;draft=null;render(4);
 }
 void examples(){
   title(t("Palakkad examples","പാലക്കാട് മാതൃകകൾ"));info(t("Fictional offer RC6 v3 · 15 May 2026. Opening an example replaces your shift.","സാങ്കൽപ്പിക ഓഫർ. ഉദാഹരണം തുറന്നാൽ ഷിഫ്റ്റ് മാറും."));
   String[] list={t("RC01   Heat break","RC01   ഇടവേള"),t("RC02   Five orders","RC02   അഞ്ച് ഓർഡർ"),t("RC07   Mixed warning","RC07   അവ്യക്തം"),t("RC04   Revised bonus","RC04   പുതുക്കിയ തുക")};
   for(int i=0;i<4;i++){int j=i;btn(page,list[i],WHITE,JADE,()->sample(j));}
 }
 void result(){
   Rule r=new Rule(a);String why=r.reason;
   label(page,demo?t("FICTIONAL EXAMPLE","സാങ്കൽപ്പികം"):t("PRIVATE ESTIMATE","ഏകദേശ കണക്ക്"),13,JADE,true);
   title(r.known?r.delta==0?t("Amounts match","തുക തുല്യമാണ്"):t("Review this difference","വ്യത്യാസം പരിശോധിക്കുക"):why.equals("pending")?t("Statement pending","സ്റ്റേറ്റ്മെന്റ് വന്നിട്ടില്ല"):t("More evidence needed","രേഖ വേണം"));
   String explanation;
   switch(why){
    case "heat":explanation=t("The heat exception waives minutes only.","സമയത്തിന് മാത്രം ഇളവ്.");break;
    case "orders":explanation=t("Delivery target missed. No alert needed.","ഓർഡർ തികഞ്ഞില്ല. മുന്നറിയിപ്പ് ആവശ്യമില്ല.");break;
    case "normal":explanation=t("Both targets met.","രണ്ട് ലക്ഷ്യങ്ങളും നേടി.");break;
    case "none":case "below":explanation=t("Time test missed. No applicable waiver.","സമയം തികഞ്ഞില്ല. ഇളവ് ബാധകമല്ല.");break;
    case "bulletin":explanation=t("Check the heatwave level, district and validity at slot start.","ജില്ല, തീവ്രത, മുന്നറിയിപ്പ് സമയം പരിശോധിക്കുക.");break;
    case "pending":explanation=t("Wait for the final statement.","അന്തിമ രേഖ കാത്തിരിക്കുക.");break;
    default:explanation=t("Request the exact historical offer terms.","അന്നത്തെ ഓഫർ വ്യവസ്ഥ ചോദിക്കുക.");
   }
   info(explanation);gap();LinearLayout card=box(page,false,INK,18);
   label(card,a[0]+" v"+a[1]+"  ·  "+a[2]+"  ·  "+a[3],14,MINT,true);
   label(card,a[6]+t(" deliveries   ·   "," ഡെലിവറി   ·   ")+a[7]+t(" min"," മിനിറ്റ്"),16,WHITE,false);
   if(r.known){
    label(card,t("Ordinary   ","സാധാരണ   ")+price(r.normal)+t("    Adjusted   ","    ഇളവോടെ   ")+price(r.expected),15,WHITE,false);
    label(card,t("Posted   ","ലഭിച്ചത്   ")+price(r.paid),15,WHITE,false);
    if(r.delta<0)label(card,t("Extra credit. Ask for clarification only.","അധിക തുക. വിശദീകരണം മാത്രം ചോദിക്കുക."),15,WHITE,true);
    label(card,t("Difference  ","വ്യത്യാസം  ")+(r.delta>0?"+":"")+price(r.delta),22,GOLD,true);
   }
   if(a[13]!=null)label(card,a[13]+(why.equals("heat")||why.equals("below")?"   ·   "+a[15]:""),13,MINT,false);
   info(t("For review only. No payment confirmed.","പരിശോധനയ്ക്ക് മാത്രം. പണം ഉറപ്പാക്കിയിട്ടില്ല."));
   if(!why.equals("pending")){
    String detail=why.equals("heat")?t("Did the heatwave exception apply to my online time?","ഓൺലൈൻ സമയത്തിന് ഉഷ്ണതരംഗ ഇളവ് ബാധകമായിരുന്നോ?"):explanation;
    if(r.known)detail=a[6]+t(" deliveries, "," ഡെലിവറി, ")+a[7]+t(" minutes online, bonus "," മിനിറ്റ് ഓൺലൈൻ, ബോണസ് ")+price(r.paid)+". "+detail;
    if(draft==null)draft=generated=(demo?t("Fictional example. ","ഉദാഹരണം. "):"")+a[0]+" v"+a[1]+" · "+a[3]+t(" — Which conditions determined the bonus? "," — ബോണസ് തീരുമാനിച്ച വ്യവസ്ഥകൾ ഏതൊക്കെ? ")+detail;
    field(22,"Edit before sharing","പങ്കിടും മുമ്പ് തിരുത്തുക","",1);
    btn(page,t("Share question","ചോദ്യം പങ്കിടുക"),JADE,WHITE,()->{save();if(!draft.isEmpty())startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,draft),"RestClause"));});
   }
   btn(page,t("Edit shift","തിരുത്തുക"),WHITE,JADE,()->open(1));btn(page,t("Clear","മായ്ക്കുക"),WHITE,JADE,this::clear);
 }
 void help(){
   title(t("Before you check","ആദ്യം വായിക്കുക"));
   info(t("Use a completed shift, the accepted version of your offer, and its exact bonus line. Never enter customer details.","ഷിഫ്റ്റും അന്നത്തെ ഓഫറും അതിന്റെ ബോണസും നൽകുക. ഉപഭോക്തൃ വിവരം നൽകരുത്."));
   gap();info(t("The supported exception requires an orange or red heatwave at slot opening. Never delay rest for this app.","ഷിഫ്റ്റ് തുടങ്ങുമ്പോൾ ഓറഞ്ച് അല്ലെങ്കിൽ റെഡ് ഉഷ്ണതരംഗ മുന്നറിയിപ്പുള്ള ഇളവ് മാത്രം. വിശ്രമിക്കാൻ കാത്തിരിക്കരുത്."));
   gap();info(t("Offline. No network permission. Check the question before choosing a sharing app. Use the desktop edition for agent chat and case files.","ഓഫ്‌ലൈൻ. പങ്കിടും മുമ്പ് ചോദ്യം പരിശോധിക്കുക. AI ചാറ്റിനും ഫയലുകൾക്കും വെബ് പതിപ്പ് ഉപയോഗിക്കുക."));
   btn(page,t("Clear session","മായ്ക്കുക"),JADE,WHITE,this::clear);
 }
 @Override public void onBackPressed(){if(screen==0)super.onBackPressed();else open(screen>1&&screen<4?screen-1:0);}
}
