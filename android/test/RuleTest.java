package in.restclause.mobile;
public class RuleTest{
 public static void main(String[] args){
 int cases=0;
 String[] a={"RC6","3","Palakkad","2026-05-15","12:00","16:00","6","195","2","0","6","210","120","RC6-v3","2","B17","Palakkad","2026-05-15","10:00","11:00","16:30","2"};
 for(int orders=0;orders<=10;orders++)for(int mins=0;mins<=240;mins++)for(int paid:new int[]{0,120})for(int level:new int[]{1,3}){
 a[6]=""+orders;a[7]=""+mins;a[9]=""+paid;a[21]=""+level;
 Rule r=new Rule(a);
 int expected=(orders>=6&&(mins>=210||level==3)?120:0)-paid;
 if(!r.known||r.delta!=100*expected)throw new AssertionError("Case "+cases);
 cases++;
 }
 a[7]="195";a[21]="0";if(new Rule(a).known)throw new AssertionError();
 a[21]="2";a[18]="12:01";if(new Rule(a).known)throw new AssertionError();
 a[18]="10:00";a[20]="12:00";if(new Rule(a).known)throw new AssertionError();
 a[8]="1";if(!new Rule(a).reason.equals("pending"))throw new AssertionError();
 System.out.println(cases+" Android combinations and 4 edge tests passed");
 }
}
