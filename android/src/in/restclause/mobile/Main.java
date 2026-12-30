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
 static final int INK=0xff161719, JADE=0xff88471c, PAPER=0xfff5f3ee, MINT=0xffffe3c5, GOLD=0xffffbf73, WHITE=Color.WHITE, MUTED=0xff496362;
 LinearLayout page,root;
 int screen=0;
 boolean demo=false;
 String[] a=new String[22];
 Map<Integer,View> inputs=new LinkedHashMap<>();
 String draft,generated;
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
   ScrollView scroll=new ScrollView(this);root.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
   page=new LinearLayout(this);page.setOrientation(1);page.setPadding(dp(18),dp(6),dp(18),dp(24));scroll.addView(page);
   if(index==0)home();else if(index<4)form();else if(index==4)result();else if(index==5)examples();else help();
   LinearLayout nav=box(root,true,WHITE,9);
   String[] labels={"Check","Examples","Help"};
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
   label(hero,"KERALA    /    OFFLINE",12,GOLD,true);
   label(hero,"Did your break change your bonus?",29,WHITE,true);
   ImageView art=new ImageView(this);
   art.setScaleType(ImageView.ScaleType.FIT_CENTER);
   art.setImageResource(getResources().getIdentifier("token","drawable",getPackageName()));
   art.setBackground(shape(INK,14));art.setClipToOutline(true);
   hero.addView(art,-1,dp(176));
   hero.setElevation(dp(5));
   if(android.animation.ValueAnimator.areAnimatorsEnabled()){
     art.setAlpha(0f);art.setRotationX(9f);art.setTranslationY(dp(10));
     art.animate().alpha(1f).rotationX(0f).translationY(0).setDuration(540).start();
   }
   btn(hero,"Check my shift   →",GOLD,INK,()->{if(demo){a=new String[22];draft=null;demo=false;}render(1);});
   gap();label(page,"Try a sample",18,INK,true);
   LinearLayout card=box(page,false,WHITE,16);
   label(card,"Palakkad   ·   Fictional shift",15,JADE,true);
   label(card,"6 deliveries   /   195 min   /   ₹0",18,INK,true);
   btn(card,"See the calculation",MINT,JADE,()->sample(0));
   gap();info("Your shift stays in memory. Only share a question after checking its contents.");
   if(a[0]!=null)btn(page,"Clear session",WHITE,JADE,this::clear);
 }

 void field(int k,String en,String hint,int type){
   TextView l=label(page,en,14,INK,true);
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
   label(page,"STEP "+screen+" / 3    ·    IST",13,JADE,true);
   if(screen==1){
    title("Your shift");info("One date in India. Use 24-hour times.");
    field(0,"Offer ID","",1);field(1,"Version","",2);field(2,"District","",1);field(3,"Date","YYYY-MM-DD",1);
    field(4,"Start","HH:MM",1);field(5,"End","HH:MM",1);field(6,"Eligible deliveries","",2);field(7,"Online minutes","",2);
    choice(8,"Statement",new String[]{"Choose","Pending","Final"});
    field(9,"Bonus line (₹)","",8194);
   }else if(screen==2){
    title("Accepted offer");info("Only for one fixed bonus with no other conditions. Leave missing terms blank.");
    field(10,"Required deliveries","",2);field(11,"Required minutes","",2);field(12,"Bonus (₹)","",8194);field(13,"Offer record reference","",1);
    choice(14,"Time rule",new String[]{"Unknown / other","No waiver","Orange/red at start waives minutes"});
   }else{
    title("Heat evidence");info("Use only a current heatwave record for the exact district. A daily colour is insufficient.");
    field(15,"Bulletin ID","",1);field(16,"District","",1);field(17,"Issue date","YYYY-MM-DD",1);
    field(18,"Issued","HH:MM",1);field(19,"Valid from","HH:MM",1);field(20,"Valid until","HH:MM",1);
    choice(21,"Heatwave severity",new String[]{"Unknown / mixed","Yellow","Orange","Red","Explicit negative"});
   }
   btn(page,screen==3?"Calculate":"Continue →",JADE,WHITE,()->{
    save();draft=null;Rule r=new Rule(a);
    if(screen==1&&r.reason.equals("input")){Toast.makeText(this,"Check the date, times, orders and final line.",Toast.LENGTH_LONG).show();return;}
    render(screen==1&&!r.reason.equals("pending")?2:screen==2&&r.reason.equals("bulletin")?3:4);
   });
   btn(page,"Back",WHITE,JADE,()->open(screen-1));
 }
 void sample(int n){
   if(!demo&&a[0]!=null){
     new AlertDialog.Builder(this).setMessage("Replace this shift with a fictional example?")
       .setNegativeButton(android.R.string.cancel,null)
       .setPositiveButton(android.R.string.ok,(dlg,which)->loadSample(n)).show();
   } else loadSample(n);
 }
 void loadSample(int n){
   a=new String[]{"RC6","3","Palakkad","2026-05-15","12:00","16:00",n==1?"5":"6","195","2",n==3?"120":"0","6","210","120","RC6-v3","2",n==2?"B18":"B17","Palakkad","2026-05-15","10:00","11:00","16:30",n==2?"0":"2"};
   demo=true;draft=null;render(4);
 }
 void examples(){
   title("Palakkad examples");info("Fictional offer RC6 v3 · 15 May 2026. Opening an example replaces your shift.");
   String[] list={"RC01   Heat break","RC02   Five orders","RC07   Mixed warning","RC04   Revised bonus"};
   for(int i=0;i<4;i++){int j=i;btn(page,list[i],WHITE,JADE,()->sample(j));}
 }
 void result(){
   Rule r=new Rule(a);String why=r.reason;
   label(page,demo?"FICTIONAL EXAMPLE":"PRIVATE ESTIMATE",13,JADE,true);
   title(r.known?r.delta==0?"Amounts match":"Review this difference":why.equals("pending")?"Statement pending":"More evidence needed");
   String explanation;
   switch(why){
    case "heat":explanation="The heat exception waives minutes only.";break;
    case "orders":explanation="Delivery target missed. No alert needed.";break;
    case "normal":explanation="Both targets met.";break;
    case "none":case "below":explanation="Time test missed. No applicable waiver.";break;
    case "bulletin":explanation="Check the heatwave level, district and validity at slot start.";break;
    case "pending":explanation="Wait for the final statement.";break;
    default:explanation="Request the exact historical offer terms.";
   }
   info(explanation);gap();LinearLayout card=box(page,false,INK,18);
   label(card,a[0]+" v"+a[1]+"  ·  "+a[2]+"  ·  "+a[3],14,MINT,true);
   label(card,a[6]+" deliveries   ·   "+a[7]+" min",16,WHITE,false);
   if(r.known){
    label(card,"Ordinary   "+price(r.normal)+"    Adjusted   "+price(r.expected),15,WHITE,false);
    label(card,"Posted   "+price(r.paid),15,WHITE,false);
    if(r.delta<0)label(card,"Extra credit. Ask for clarification only.",15,WHITE,true);
    label(card,"Difference  "+(r.delta>0?"+":"")+price(r.delta),22,GOLD,true);
   }
   if(a[13]!=null)label(card,a[13]+(why.equals("heat")||why.equals("below")?"   ·   "+a[15]:""),13,MINT,false);
   info("For review only. No payment confirmed.");
   if(!why.equals("pending")){
    String detail=why.equals("heat")?"Did the heatwave exception apply to my online time?":explanation;
    if(r.known)detail=a[6]+" deliveries, "+a[7]+" minutes online, bonus "+price(r.paid)+". "+detail;
    if(draft==null)draft=generated=(demo?"Fictional example. ":"")+a[0]+" v"+a[1]+" · "+a[3]+" — Which conditions determined the bonus? "+detail;
    field(22,"Edit before sharing","",1);
    btn(page,"Share question",JADE,WHITE,()->{save();if(!draft.isEmpty())startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,draft),"RestClause"));});
   }
   btn(page,"Edit shift",WHITE,JADE,()->open(1));btn(page,"Clear",WHITE,JADE,this::clear);
 }
 void help(){
   title("Before you check");
   info("Use a completed shift, the accepted version of your offer, and its exact bonus line. Never enter customer details.");
   gap();info("The supported exception requires an orange or red heatwave at slot opening. Never delay rest for this app.");
   gap();info("Offline. No network permission. Check the question before choosing a sharing app. Use the desktop edition for agent chat and case files.");
   btn(page,"Clear session",JADE,WHITE,this::clear);
 }
 @Override public void onBackPressed(){if(screen==0)super.onBackPressed();else open(screen>1&&screen<4?screen-1:0);}
}
