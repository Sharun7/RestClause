package in.restclause.mobile;
import java.time.LocalDate;
import java.time.LocalTime;
import java.math.BigDecimal;
public final class Rule {
 public String reason="input";
 public int normal,expected,paid,delta;
 public boolean known;
 static int count(String v,int max){
   if(!v.matches("[0-9]{1,9}")) throw new IllegalArgumentException();
   int n=Integer.parseInt(v);
   if(n>max)throw new IllegalArgumentException();
   return n;
 }
 static int amount(String v){
   if(!v.matches("[0-9]{1,8}([.][0-9]{1,2})?"))throw new IllegalArgumentException();
   int x=new BigDecimal(v).movePointRight(2).intValueExact();
   if(x>1000000000)throw new IllegalArgumentException();
   return x;
 }
 static int time(String v){
   if(!v.matches("[0-9]{2}:[0-9]{2}"))throw new IllegalArgumentException();
   return LocalTime.parse(v).toSecondOfDay()/60;
 }
 static boolean present(String[] a,int... keys){
   for(int k:keys)if(a[k]==null||a[k].trim().isEmpty())return false;
   return true;
 }
 public Rule(String[] a){
   try{
     if("1".equals(a[8])){reason="pending";return;}
     if(!"2".equals(a[8])||!present(a,0,1,2,3,4,5,6,7,9)||count(a[1],999999999)==0)return;
     LocalDate.parse(a[3]);
     int start=time(a[4]),end=time(a[5]),orders=count(a[6],10000),minutes=count(a[7],end-start);
     if(start>=end)return;
     paid=amount(a[9]);reason="terms";
     if(!present(a,10,11,12,13)||!("1".equals(a[14])||"2".equals(a[14])))return;
     int min=count(a[10],10000),threshold=count(a[11],end-start),bonus=amount(a[12]);
     if(bonus==0)return;
     if(orders<min)reason="orders";
     else if(minutes>=threshold){reason="normal";normal=expected=bonus;}
     else if(a[14].equals("1"))reason="none";
     else{
       reason="bulletin";
       if(!present(a,15,16,17,18,19,20,21)||!a[16].equalsIgnoreCase(a[2])||!a[17].equals(a[3])||time(a[18])>start||time(a[19])>start||time(a[20])<=start)return;
       if(a[21].equals("2")||a[21].equals("3")){expected=bonus;reason="heat";}
       else if(a[21].equals("1")||a[21].equals("4"))reason="below";
       else return;
     }
     known=true;delta=expected-paid;
   }catch(RuntimeException invalid){known=false;}
 }
}
