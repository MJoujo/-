
/* ================================================================
   ボキバトル 1級  —  タイムアタック / スコアアタック / 対戦(CPU・オンライン)
   ================================================================ */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const yen=n=>Number(n).toLocaleString("ja-JP");
const sgn=n=>(n>0?"+":n<0?"−":"±")+yen(Math.abs(n));
const OFF=(n)=>{const a=[];for(let i=-n;i<=n;i++)if(i)a.push(i);return a};

/* ---------- 問題を作るための乱数コンテキスト ----------
   構造(比率・方向など)は sr、数字の「細かさ」だけ mr で変える。
   → 端数地獄で同じ問題のまま数字だけ細かくできる */
function ctx(seed,messySeed,mu){
  const sr=mulberry32(seed),mr=messySeed?mulberry32(messySeed):null;
  const c={
    messy:!!mr,
    ri:(a,b)=>a+Math.floor(sr()*(b-a+1)),
    pick:a=>a[Math.floor(sr()*a.length)],
    rnd:()=>sr(),
    M:(a,b,k)=>{const base=a+Math.floor(sr()*(b-a+1));if(!mr)return base*k;
      let v=base*k+Math.round((mr()-.5)*Math.abs(k)*.9);v=Math.round(v/mu)*mu;return v===0?mu:v},
    R:(x,u)=>mr?Math.round(x):Math.round(x/u)*u,
    ok:true
  };
  return c;
}
const K=(...a)=>a;

/* ---------- 問題ジェネレーター ----------
   blank: {t:"num",ans,g:[電卓ガイド]} / {t:"ch",opts,ans} */
const GENS=[
function consA(c){
  const r=c.pick([60,70,75,80,90]),C=c.M(5,15,1000),E=c.M(1,6,1000),T=C+E,g=c.M(1,10,100),PI=T*r/100,P=PI+g,nci=T*(100-r)/100;
  return{cat:"連結会計",title:`P社はS社の発行済株式の${r}%を${yen(P)}で取得し、支配を獲得した。\n支配獲得日の連結修正について答えなさい。`,
  data:[["S社 資本金",C],["S社 利益剰余金",E],["取得原価(S社株式)",P],["P社の持分比率",r+"%"]],
  lines:[["のれん",0],["非支配株主持分",1]],
  blanks:[{t:"num",ans:g,g:K("AC",T,"*",r,"%","NEG","+",P,"=")},{t:"num",ans:nci,g:K("AC",T,"*",100-r,"%")}],
  ex:`S社資本 ${yen(T)}\nP社持分 ${yen(T)}×${r}%=${yen(PI)}\nのれん ${yen(P)}−${yen(PI)}=${yen(g)}\n非支配株主持分 ${yen(T)}×${100-r}%=${yen(nci)}`,chk:[PI]};
},
function consB(c){
  const r=c.pick([60,70,75,80,90]),C=c.M(5,15,1000),E=c.M(1,6,1000),T=C+E,g=c.M(1,10,200),P=T*r/100+g,NI=c.M(4,30,100);
  const am=g/20,ncNI=NI*(100-r)/100,nci=(T+NI)*(100-r)/100;
  return{cat:"連結会計",title:`前期末にP社はS社株式の${r}%を${yen(P)}で取得した。\n当期のS社の当期純利益は${yen(NI)}(配当なし)。のれんは20年で定額償却する。`,
  data:[["取得時 S社資本金",C],["取得時 S社利益剰余金",E],["取得原価",P],["S社 当期純利益",NI]],
  lines:[["のれん償却額",0],["非支配株主に帰属する当期純利益",1],["当期末の非支配株主持分",2]],
  blanks:[{t:"num",ans:am,g:K("AC",T,"*",r,"%","NEG","+",P,"=","/",20,"=")},{t:"num",ans:ncNI,g:K("AC",NI,"*",100-r,"%")},{t:"num",ans:nci,g:K("AC",T,"+",NI,"=","*",100-r,"%")}],
  ex:`のれん ${yen(P)}−${yen(T)}×${r}%=${yen(g)} → ÷20=${yen(am)}\n非支配株主に帰属 ${yen(NI)}×${100-r}%=${yen(ncNI)}\n期末非支配株主持分 (${yen(T)}+${yen(NI)})×${100-r}%=${yen(nci)}`,chk:[P]};
},
function consC(c){
  const r=c.pick([60,70,75,80]),S=c.M(1,10,2000),p=c.pick([20,25,30]),up=c.rnd()<.6,U=S*p/100,nc=up?U*(100-r)/100:0;
  return{cat:"連結会計",title:`${up?"S社(子会社)がP社(親会社)":"P社(親会社)がS社(子会社)"}に商品を販売している。\n売上総利益率は売価の${p}%。P社のS社に対する持分比率は${r}%。`,
  data:[[up?"P社の期末商品(S社から仕入)":"S社の期末商品(P社から仕入)",S],["売上総利益率",p+"%"],["期首商品の未実現利益","なし"]],
  lines:[["期末商品に含まれる未実現利益",0],["非支配株主持分への負担額",1]],
  blanks:[{t:"num",ans:U,g:K("AC",S,"*",p,"%")},{t:"num",ans:nc,g:up?K("AC",S,"*",p,"%","*",100-r,"%"):K("AC",0)}],
  ex:`未実現利益 ${yen(S)}×${p}%=${yen(U)}\n${up?`アップストリームなので非支配株主も負担:${yen(U)}×${100-r}%=${yen(nc)}`:"ダウンストリームなので全額親会社負担。非支配株主の負担は0"}`};
},
function taxA(c){
  const X=c.M(5,30,1000),Kx=c.M(1,9,100),A=c.M(1,9,100),tax=(X+Kx+A)*30/100,adj=A*30/100,NI=X-tax+adj;
  return{cat:"税効果会計",title:"次の資料から、損益計算書の金額を求めなさい。\n法定実効税率は30%。",
  data:[["税引前当期純利益",X],["交際費の損金不算入額",Kx],["貸倒引当金の繰入限度超過額(当期発生)",A]],
  lines:[["法人税、住民税及び事業税",0],["法人税等調整額(△で表示)",1],["当期純利益",2]],
  blanks:[{t:"num",ans:tax,g:K("AC",X,"+",Kx,"+",A,"=","*",30,"%")},{t:"num",ans:-adj,g:K("AC",A,"*",30,"%","NEG")},{t:"num",ans:NI,g:K("AC",X,"+",Kx,"=","*",30,"%","NEG","+",X,"=")}],
  ex:`課税所得 ${yen(X)}+${yen(Kx)}+${yen(A)}=${yen(X+Kx+A)} → ×30%=${yen(tax)}\n法人税等調整額 ${yen(A)}×30%=△${yen(adj)}(交際費は永久差異なので対象外)\n当期純利益 ${yen(X)}−${yen(tax)}+${yen(adj)}=${yen(NI)}`,note:"△はマイナス(電卓の +/−)で入力"};
},
function taxB(c){
  const s=c.rnd()<.65?1:-1,cost=s>0?c.M(10,50,100):c.M(20,50,100),dm=s>0?c.M(1,15,100):c.M(1,6,100),d=dm*s,fv=cost+d,dt=dm*30/100,oci=d*70/100;
  if(fv<=0||dm<=0)c.ok=false;
  return{cat:"税効果会計",title:"その他有価証券を期末に時価評価する(全部純資産直入法)。\n法定実効税率は30%。",
  data:[["取得原価",cost],["期末時価",fv]],
  lines:[["計上する繰延税金",0],["その金額",1],["その他有価証券評価差額金(借方なら−)",2]],
  blanks:[{t:"ch",opts:["資産","負債"],ans:d>0?"負債":"資産"},{t:"num",ans:dt,g:d>0?K("AC",fv,"-",cost,"=","*",30,"%"):K("AC",cost,"-",fv,"=","*",30,"%")},{t:"num",ans:oci,g:K("AC",fv,"-",cost,"=","*",70,"%")}],
  ex:`評価差額 ${yen(fv)}−${yen(cost)}=${d>0?"":"△"}${yen(dm)}\n${d>0?"評価差益→将来加算一時差異→繰延税金負債":"評価差損→将来減算一時差異→繰延税金資産"} ${yen(dm)}×30%=${yen(dt)}\n評価差額金 ${sgn(oci)}(70%分)`};
},
function ret(c){
  const PBO=c.M(10,50,1000),dr=c.pick([1,1.5,2]),PA=c.M(5,9,1000),er=c.pick([2,2.5,3]),SC=c.M(5,20,100),Kc=c.M(3,15,100);
  const it=PBO*dr/100,ex=PA*er/100,cost=SC+it-ex,end=PBO-PA+cost-Kc;
  if(PA>=PBO)c.ok=false;
  return{cat:"退職給付会計",title:"次の資料から当期の金額を求めなさい。\n未認識の差異はない。",
  data:[["期首 退職給付債務",PBO],["期首 年金資産",PA],["勤務費用",SC],["割引率",dr+"%"],["長期期待運用収益率",er+"%"],["年金掛金の拠出額",Kc]],
  lines:[["利息費用",0],["期待運用収益",1],["退職給付費用",2],["期末 退職給付引当金",3]],
  blanks:[{t:"num",ans:it,g:K("AC",PBO,"*",dr,"%")},{t:"num",ans:ex,g:K("AC",PA,"*",er,"%")},
    {t:"num",ans:cost,g:K("MC","AC",PBO,"*",dr,"%","M+",SC,"M+",PA,"*",er,"%","M-","MR")},
    {t:"num",ans:end,g:K("MC","AC",PBO,"M+",PA,"M-",PBO,"*",dr,"%","M+",SC,"M+",PA,"*",er,"%","M-",Kc,"M-","MR")}],
  ex:`利息費用 ${yen(PBO)}×${dr}%=${yen(it)}\n期待運用収益 ${yen(PA)}×${er}%=${yen(ex)}\n退職給付費用 ${yen(SC)}+${yen(it)}−${yen(ex)}=${yen(cost)}\n期末引当金 (${yen(PBO)}−${yen(PA)})+${yen(cost)}−${yen(Kc)}=${yen(end)}`};
},
function imp(c){
  const BV=c.M(10,60,1000),impd=c.rnd()<.75;
  let a,b,d;if(impd){a=c.ri(70,95);b=c.ri(35,65);d=c.ri(40,68)}else{a=c.ri(102,130);b=c.ri(50,85);d=c.ri(55,90)}
  if(d===b)d++;
  const CF=c.R(BV*a/100,100),N=c.R(BV*b/100,100),V=c.R(BV*d/100,100),RA=Math.max(N,V),loss=CF<BV?BV-RA:0;
  return{cat:"減損会計",title:"減損の兆候がある固定資産について答えなさい。",
  data:[["帳簿価額",BV],["割引前将来キャッシュ・フロー",CF],["正味売却価額",N],["使用価値",V]],
  lines:[["回収可能価額",0],["減損損失",1]],
  blanks:[{t:"num",ans:RA,g:K("AC",RA)},{t:"num",ans:loss,g:CF<BV?K("AC",BV,"-",RA,"="):K("AC",0)}],
  ex:`回収可能価額=max(${yen(N)}, ${yen(V)})=${yen(RA)}\n${CF<BV?`割引前CF ${yen(CF)}<帳簿価額 ${yen(BV)} → 認識\n減損損失 ${yen(BV)}−${yen(RA)}=${yen(loss)}`:`割引前CF ${yen(CF)}≧帳簿価額 ${yen(BV)} → 認識しない(減損損失0)`}`};
},
function fx(c){
  const D=c.M(1,20,100),HR=c.ri(100,150),CR=HR+c.pick(OFF(10)),ar=c.rnd()<.5,item=ar?"売掛金":"買掛金";
  const yenCR=D*CR,diff=(CR-HR)*D,gain=ar?diff>0:diff<0;
  return{cat:"外貨換算",title:`決算にあたり、外貨建の${item}を換算替えする。`,
  data:[[item,yen(D)+"ドル"],["取引時の為替相場",HR+"円"],["決算時の為替相場",CR+"円"]],
  lines:[["貸借対照表価額",0],["為替差",1],["その金額",2]],
  blanks:[{t:"num",ans:yenCR,g:K("AC",D,"*",CR,"=")},{t:"ch",opts:["益","損"],ans:gain?"益":"損"},{t:"num",ans:Math.abs(diff),g:K("AC",Math.max(CR,HR),"-",Math.min(CR,HR),"=","*",D,"=")}],
  ex:`B/S価額 ${yen(D)}ドル×${CR}=${yen(yenCR)}\n差額 ${yen(D)}×(${CR}−${HR})=${sgn(diff)}\n${item}が${diff>0?"増える":"減る"}→${ar?(diff>0?"資産増=差益":"資産減=差損"):(diff>0?"負債増=差損":"負債減=差益")}`};
},
function mat(c){
  const SP=c.M(10,50,10),AP=SP+c.pick(OFF(5))*10,SQ=c.M(5,20,100),AQ=SQ+c.pick(OFF(10))*10;
  const pv=(SP-AP)*AQ,qv=(SQ-AQ)*SP,tv=pv+qv;
  if(AP<=0)c.ok=false;
  return{cat:"標準原価計算",title:"直接材料費の差異を分析しなさい。",
  data:[["標準価格(kg)",SP],["実際価格(kg)",AP],["標準消費量",yen(SQ)+"kg"],["実際消費量",yen(AQ)+"kg"]],
  lines:[["価格差異",0],["数量差異",1],["直接材料費差異(合計)",2]],
  blanks:[{t:"num",ans:pv,g:K("AC",SP,"-",AP,"=","*",AQ,"=")},{t:"num",ans:qv,g:K("AC",SQ,"-",AQ,"=","*",SP,"=")},
    {t:"num",ans:tv,g:K("MC","AC",SP,"-",AP,"=","*",AQ,"=","M+",SQ,"-",AQ,"=","*",SP,"=","M+","MR")}],
  note:"有利差異は+、不利差異は−(電卓の +/−)で入力",
  ex:`価格差異 (${SP}−${AP})×${yen(AQ)}=${sgn(pv)}\n数量差異 (${yen(SQ)}−${yen(AQ)})×${SP}=${sgn(qv)}\n合計 ${sgn(tv)}`};
},
function oh(c){
  const N=c.M(8,20,100),v=c.pick([200,300,400,500]),f=c.pick([300,400,500,600]),F=f*N,A=N+c.pick([-4,-3,-2,-1,0,1,2])*50,S=A+c.pick([-4,-3,-2,-1,0,1,2])*25,AC=v*A+F+c.M(-10,10,1000);
  const bv=v*A+F-AC,ev=(S-A)*(v+f),vv=(A-N)*f;
  return{cat:"標準原価計算",title:"製造間接費の差異を分析しなさい(公式法変動予算)。\n能率差異は変動費と固定費の両方から計算する。",
  data:[["基準操業度",yen(N)+"h"],["変動費率",v],["固定費予算額",F],["実際操業度",yen(A)+"h"],["標準操業度",yen(S)+"h"],["実際発生額",AC]],
  lines:[["予算差異",0],["能率差異",1],["操業度差異",2]],
  blanks:[{t:"num",ans:bv,g:K("AC",v,"*",A,"=","+",F,"=","-",AC,"=")},{t:"num",ans:ev,g:K("AC",S,"-",A,"=","*",v+f,"=")},{t:"num",ans:vv,g:K("AC",A,"-",N,"=","*",f,"=")}],
  note:"有利差異は+、不利差異は−(電卓の +/−)で入力",
  ex:`固定費率 ${yen(F)}÷${yen(N)}h=@${f}\n予算差異 (${v}×${yen(A)}+${yen(F)})−${yen(AC)}=${sgn(bv)}\n能率差異 (${yen(S)}−${yen(A)})×@${v+f}=${sgn(ev)}\n操業度差異 (${yen(A)}−${yen(N)})×@${f}=${sgn(vv)}`};
},
function cvp(c){
  const p=c.M(5,30,100),vr=c.pick([40,50,60,70]),vc=p*vr/100,cm=p-vc,q=c.M(2,20,100),FC=cm*q,j=c.M(1,10,100),TP=cm*j;
  return{cat:"CVP分析",title:"次の資料から答えなさい。",
  data:[["販売単価",p],["単位あたり変動費",vc],["固定費",FC],["目標営業利益",TP]],
  lines:[["損益分岐点販売量(個)",0],["損益分岐点売上高",1],["目標営業利益を達成する販売量(個)",2]],
  blanks:[{t:"num",ans:q,g:K("MC","AC",p,"-",vc,"=","M+",FC,"/","MR","=")},{t:"num",ans:q*p,g:K("MC","AC",p,"-",vc,"=","M+",FC,"/","MR","=","*",p,"=")},{t:"num",ans:q+j,g:K("MC","AC",p,"-",vc,"=","M+",FC,"+",TP,"=","/","MR","=")}],
  ex:`単位貢献利益 ${yen(p)}−${yen(vc)}=${yen(cm)}\n損益分岐点 ${yen(FC)}÷${yen(cm)}=${yen(q)}個 → 売上高 ${yen(q*p)}\n目標 (${yen(FC)}+${yen(TP)})÷${yen(cm)}=${yen(q+j)}個`,chk:[vc]};
},
function mix(c){
  const ha=c.pick([1,2,3,4]),hb=c.pick([1,2,3,4]),ra=c.ri(10,40)*10;let rb=c.ri(10,40)*10;if(rb===ra)rb+=10;
  const cmA=ha*ra,cmB=hb*rb,dA=c.M(2,8,100),dB=c.M(2,8,100),firstA=ra>rb,fr=c.ri(1,3);
  const [hX,dX,hY,dY]=firstA?[ha,dA,hb,dB]:[hb,dB,ha,dA];
  const qY=c.messy?Math.round(dY*fr/4):fr*50,cap=dX*hX+qY*hY;
  if(qY<=0||qY>=dY)c.ok=false;
  const qA=firstA?dX:qY,qB=firstA?qY:dX,mx=qA*cmA+qB*cmB;
  const gX=K("AC",dX),gY=K("AC",dX,"*",hX,"=","NEG","+",cap,"=","/",hY,"=");
  return{cat:"最適セールスミックス",title:"機械作業時間に制約がある。\n貢献利益が最大になる生産量を求めなさい。",
  data:[["製品A 単位貢献利益",cmA],["製品A 機械時間/個",ha+"h"],["製品A 需要上限",yen(dA)+"個"],["製品B 単位貢献利益",cmB],["製品B 機械時間/個",hb+"h"],["製品B 需要上限",yen(dB)+"個"],["機械時間の上限",yen(cap)+"h"]],
  lines:[["製品Aの生産量(個)",0],["製品Bの生産量(個)",1],["最大の貢献利益",2]],
  blanks:[{t:"num",ans:qA,g:firstA?gX:gY},{t:"num",ans:qB,g:firstA?gY:gX},{t:"num",ans:mx,g:K("MC","AC",qA,"*",cmA,"=","M+",qB,"*",cmB,"=","M+","MR")}],
  ex:`1hあたり貢献利益 A:${yen(cmA)}÷${ha}=${ra} / B:${yen(cmB)}÷${hb}=${rb}\n→${firstA?"A":"B"}を優先して需要上限${yen(dX)}個(${yen(dX*hX)}h)\n残り${yen(cap-dX*hX)}h÷${hY}h=${firstA?"B":"A"} ${yen(qY)}個\n貢献利益 ${yen(qA)}×${yen(cmA)}+${yen(qB)}×${yen(cmB)}=${yen(mx)}`};
}
];

/* ---------- 対戦用 速攻問題(1欄だけ・短い計算) ---------- */
const QGENS=[
function qGoodwill(c){const r=c.pick([60,70,75,80,90]),C=c.M(5,15,1000),E=c.M(1,6,1000),T=C+E,g=c.M(1,10,100),PI=T*r/100,P=PI+g;
  return{quick:1,cat:"連結会計",title:`S社株式の${r}%を${yen(P)}で取得した。のれんは?`,data:[["S社 資本金",C],["S社 利益剰余金",E],["取得原価",P]],
  lines:[["のれん",0]],blanks:[{t:"num",ans:g,g:K("AC",T,"*",r,"%","NEG","+",P,"=")}],ex:`${yen(P)}−(${yen(C)}+${yen(E)})×${r}%=${yen(g)}`,chk:[PI]}},
function qNci(c){const r=c.pick([60,70,75,80,90]),C=c.M(5,15,1000),E=c.M(1,6,1000),T=C+E,n=T*(100-r)/100;
  return{quick:1,cat:"連結会計",title:`P社のS社に対する持分比率は${r}%。非支配株主持分は?`,data:[["S社 資本金",C],["S社 利益剰余金",E]],
  lines:[["非支配株主持分",0]],blanks:[{t:"num",ans:n,g:K("AC",T,"*",100-r,"%")}],ex:`(${yen(C)}+${yen(E)})×${100-r}%=${yen(n)}`}},
function qUnreal(c){const S=c.M(1,10,2000),p=c.pick([20,25,30]),U=S*p/100;
  return{quick:1,cat:"連結会計",title:`期末商品のうち連結会社から仕入れた分に含まれる未実現利益は?(売上総利益率は売価の${p}%)`,data:[["連結会社から仕入れた期末商品",S]],
  lines:[["未実現利益",0]],blanks:[{t:"num",ans:U,g:K("AC",S,"*",p,"%")}],ex:`${yen(S)}×${p}%=${yen(U)}`}},
function qFx(c){const D=c.M(1,20,100),HR=c.ri(100,150),CR=HR+c.pick(OFF(10)),a=Math.abs((CR-HR)*D);
  return{quick:1,cat:"外貨換算",title:"売掛金の換算替えで生じる為替差損益の金額は?",data:[["売掛金",yen(D)+"ドル"],["取引時の為替相場",HR+"円"],["決算時の為替相場",CR+"円"]],
  lines:[["為替差損益の金額",0]],blanks:[{t:"num",ans:a,g:K("AC",Math.max(CR,HR),"-",Math.min(CR,HR),"=","*",D,"=")}],ex:`${yen(D)}×|${CR}−${HR}|=${yen(a)}(${CR>HR?"差益":"差損"})`}},
function qInt(c){const PBO=c.M(10,50,1000),dr=c.pick([1,1.5,2]),it=PBO*dr/100;
  return{quick:1,cat:"退職給付会計",title:"利息費用は?",data:[["期首 退職給付債務",PBO],["割引率",dr+"%"]],
  lines:[["利息費用",0]],blanks:[{t:"num",ans:it,g:K("AC",PBO,"*",dr,"%")}],ex:`${yen(PBO)}×${dr}%=${yen(it)}`}},
function qExp(c){const PA=c.M(5,40,1000),er=c.pick([2,2.5,3]),ex=PA*er/100;
  return{quick:1,cat:"退職給付会計",title:"期待運用収益は?",data:[["期首 年金資産",PA],["長期期待運用収益率",er+"%"]],
  lines:[["期待運用収益",0]],blanks:[{t:"num",ans:ex,g:K("AC",PA,"*",er,"%")}],ex:`${yen(PA)}×${er}%=${yen(ex)}`}},
function qImp(c){const BV=c.M(10,60,1000),a=c.ri(70,95),b=c.ri(35,65);let d=c.ri(40,68);if(d===b)d++;
  const CF=c.R(BV*a/100,100),N=c.R(BV*b/100,100),V=c.R(BV*d/100,100),RA=Math.max(N,V),loss=BV-RA;if(CF>=BV)c.ok=false;
  return{quick:1,cat:"減損会計",title:"減損損失は?",data:[["帳簿価額",BV],["割引前将来CF",CF],["正味売却価額",N],["使用価値",V]],
  lines:[["減損損失",0]],blanks:[{t:"num",ans:loss,g:K("AC",BV,"-",RA,"=")}],ex:`CF<帳簿価額→認識。${yen(BV)}−max(${yen(N)},${yen(V)})=${yen(loss)}`}},
function qBep(c){const cm=c.M(2,15,100),q=c.M(2,20,100),FC=cm*q;
  return{quick:1,cat:"CVP分析",title:"損益分岐点販売量(個)は?",data:[["単位あたり貢献利益",cm],["固定費",FC]],
  lines:[["損益分岐点販売量(個)",0]],blanks:[{t:"num",ans:q,g:K("AC",FC,"/",cm,"=")}],ex:`${yen(FC)}÷${yen(cm)}=${yen(q)}個`}},
function qBepS(c){const p=c.M(5,30,100),vr=c.pick([40,50,60,70]),q=c.M(2,20,100),FC=p*(100-vr)/100*q,S=p*q;
  return{quick:1,cat:"CVP分析",title:"損益分岐点売上高は?",data:[["変動費率",vr+"%"],["固定費",FC]],
  lines:[["損益分岐点売上高",0]],blanks:[{t:"num",ans:S,g:K("AC",FC,"/",100-vr,"%")}],ex:`${yen(FC)}÷(1−${vr}%)=${yen(S)}`,chk:[FC]}},
function qPrice(c){const SP=c.M(10,50,10),AP=SP+c.pick(OFF(5))*10,AQ=c.M(5,20,100),pv=(SP-AP)*AQ;if(AP<=0)c.ok=false;
  return{quick:1,cat:"標準原価計算",title:"直接材料費の価格差異は?",data:[["標準価格(kg)",SP],["実際価格(kg)",AP],["実際消費量",yen(AQ)+"kg"]],
  lines:[["価格差異",0]],blanks:[{t:"num",ans:pv,g:K("AC",SP,"-",AP,"=","*",AQ,"=")}],note:"有利は+、不利は−(+/−)",ex:`(${SP}−${AP})×${yen(AQ)}=${sgn(pv)}`}},
function qVol(c){const N=c.M(8,20,100),f=c.pick([300,400,500,600]),A=N+c.pick([-4,-3,-2,-1,1,2])*50,vv=(A-N)*f;
  return{quick:1,cat:"標準原価計算",title:"製造間接費の操業度差異は?",data:[["基準操業度",yen(N)+"h"],["固定費率",f],["実際操業度",yen(A)+"h"]],
  lines:[["操業度差異",0]],blanks:[{t:"num",ans:vv,g:K("AC",A,"-",N,"=","*",f,"=")}],note:"有利は+、不利は−(+/−)",ex:`(${yen(A)}−${yen(N)})×@${f}=${sgn(vv)}`}},
function qDta(c){const A=c.M(1,30,100),d=A*30/100;
  return{quick:1,cat:"税効果会計",title:"計上する繰延税金資産は?(実効税率30%)",data:[["将来減算一時差異(当期発生)",A]],
  lines:[["繰延税金資産",0]],blanks:[{t:"num",ans:d,g:K("AC",A,"*",30,"%")}],ex:`${yen(A)}×30%=${yen(d)}`}}
];
/* ================= 2級バトルの問題 =================
   ch: 2級ロードの章(ロード連動で使う) / ind: 工業簿記 */
const G2GENS=[
function g2Cons(c){const r=c.pick([60,70,80]),C=c.M(10,30,100000),E=c.M(2,10,100000),T=C+E,PI=T*r/100,g=c.M(2,8,100000),P=PI+g,nci=T*(100-r)/100,am=g/10;
  return{ch:"k12",cat:"連結会計",title:`P社はS社の発行済株式の${r}%を${yen(P)}で取得し、支配を獲得した。のれんは10年で定額償却する。`,
  data:[["S社 資本金",C],["S社 利益剰余金",E],["S社株式の取得原価",P]],lines:[["のれん",0],["非支配株主持分",1],["のれん償却額(1年分)",2]],
  blanks:[{t:"num",ans:g,g:K("AC",T,"*",r,"%","NEG","+",P,"=")},{t:"num",ans:nci,g:K("AC",T,"*",100-r,"%")},{t:"num",ans:am,g:K("AC",g,"/",10,"=")}],
  ex:`P社持分 ${yen(T)}×${r}%=${yen(PI)}\nのれん ${yen(P)}−${yen(PI)}=${yen(g)}\n非支配 ${yen(T)}×${100-r}%=${yen(nci)}\n償却 ${yen(g)}÷10=${yen(am)}`,chk:[PI]}},
function g2Sec(c){const pr=c.M(5,30,10),n=c.pick([100,200,500,1000]),fee=c.M(1,9,100),cost=pr*n+fee,u=cost/n,sn=n/2,sp=Math.ceil(u)+c.M(1,8,10),gl=(sp-u)*sn;
  return{ch:"k3",cat:"有価証券",title:`売買目的でA社株式 ${n}株を @${yen(pr)}円で購入し、手数料 ${yen(fee)}円を支払った。その後 ${sn}株を @${yen(sp)}円で売却した。`,
  data:[["購入単価",pr],["株数",n+"株"],["手数料",fee],["売却単価",sp]],lines:[["取得原価",0],["1株あたりの帳簿価額",1],["有価証券売却益",2]],
  blanks:[{t:"num",ans:cost,g:K("AC",pr,"*",n,"+",fee,"=")},{t:"num",ans:u,g:K("AC",cost,"/",n,"=")},{t:"num",ans:gl,g:K("AC",sp,"-",u,"=","*",sn,"=")}],
  ex:`取得原価 ${yen(pr)}×${n}+${yen(fee)}=${yen(cost)}\n単価 ${yen(cost)}÷${n}=${yen(u)}\n売却益 (${yen(sp)}−${yen(u)})×${sn}=${yen(gl)}`}},
function g2Bond(c){const face=c.pick([1000000,2000000,3000000]),y=c.pick([4,5]),dc=c.M(2,10,y*1000),cost=face-dc,am=dc/y,bv2=cost+am*2;
  return{ch:"k3",cat:"有価証券",title:`満期保有目的で額面 ${yen(face)}円の社債を ${yen(cost)}円で取得した(満期まで ${y}年)。償却原価法(定額法)を適用する。`,
  data:[["額面金額",face],["取得原価",cost],["満期までの年数",y+"年"]],lines:[["1年分の償却額(有価証券利息)",0],["2年後の帳簿価額",1]],
  blanks:[{t:"num",ans:am,g:K("AC",face,"-",cost,"=","/",y,"=")},{t:"num",ans:bv2,g:K("AC",am,"*",2,"+",cost,"=")}],
  ex:`(${yen(face)}−${yen(cost)})÷${y}=${yen(am)}\n${yen(cost)}+${yen(am)}×2=${yen(bv2)}`}},
function g2Dep(c){const n=c.pick([4,5,8,10]),rp=200/n,C=c.M(10,90,10000),d1=C*rp/100,d2=(C-d1)*rp/100;
  return{ch:"k4",cat:"固定資産",title:`備品を期首に取得し、200%定率法(耐用年数${n}年)で減価償却する。`,
  data:[["取得原価",C],["耐用年数",n+"年"]],lines:[["償却率(%)",0],["1年目の減価償却費",1],["2年目の減価償却費",2]],
  blanks:[{t:"num",ans:rp,g:K("AC",200,"/",n,"=")},{t:"num",ans:d1,g:K("AC",C,"*",rp,"%")},{t:"num",ans:d2,g:K("AC",C,"-",d1,"=","*",rp,"%")}],
  ex:`償却率 1÷${n}×2=${rp}%\n1年目 ${yen(C)}×${rp}%=${yen(d1)}\n2年目 (${yen(C)}−${yen(d1)})×${rp}%=${yen(d2)}`}},
function g2Lease(c){const yr=c.pick([4,5]),pay=c.M(10,30,10000),it=c.M(1,4,1000),prin=pay-it,cash=prin*yr,rest=cash-prin;
  return{ch:"k5",cat:"リース会計",title:`ファイナンス・リース(利子抜き法)。年 ${yen(pay)}円・${yr}年の契約で、見積現金購入価額は ${yen(cash)}円。利息は定額法で配分する。`,
  data:[["年間リース料",pay],["リース期間",yr+"年"],["見積現金購入価額",cash]],lines:[["1年分の元本返済額",0],["1年分の支払利息",1],["1回目支払後のリース債務",2]],
  blanks:[{t:"num",ans:prin,g:K("AC",cash,"/",yr,"=")},{t:"num",ans:it,g:K("AC",pay,"-",prin,"=")},{t:"num",ans:rest,g:K("AC",cash,"-",prin,"=")}],
  ex:`元本 ${yen(cash)}÷${yr}=${yen(prin)}\n利息 ${yen(pay)}−${yen(prin)}=${yen(it)}\n残高 ${yen(cash)}−${yen(prin)}=${yen(rest)}`}},
function g2Fx(c){const d=c.M(10,90,100),r1=c.ri(105,150),r2=r1+c.pick(OFF(6)),y1=d*r1,y2=d*r2,gl=(r1-r2)*d;
  return{ch:"k7",cat:"外貨建取引",title:`商品 ${yen(d)}ドルを掛けで輸入し(1ドル=${r1}円)、後日 1ドル=${r2}円で決済した。`,
  data:[["買掛金",yen(d)+"ドル"],["取引日のレート",r1+"円"],["決済日のレート",r2+"円"]],lines:[["仕入の金額",0],["決済日の支払額",1],["為替差損益(差益は+、差損は−)",2]],
  blanks:[{t:"num",ans:y1,g:K("AC",d,"*",r1,"=")},{t:"num",ans:y2,g:K("AC",d,"*",r2,"=")},{t:"num",ans:gl,g:K("AC",r1,"-",r2,"=","*",d,"=")}],note:"差損は−(+/−)で入力",
  ex:`仕入 ${yen(d)}×${r1}=${yen(y1)}\n支払 ${yen(d)}×${r2}=${yen(y2)}\n${yen(y1)}−${yen(y2)}=${sgn(gl)}(${gl>=0?"差益":"差損"})`}},
function g2Tax(c){const A=c.M(1,9,10000),B=c.M(1,9,10000),ta=A*30/100,tb=B*30/100;
  return{ch:"k8",cat:"税効果会計",title:"次の将来減算一時差異について税効果会計を適用する(実効税率30%)。",
  data:[["貸倒引当金の繰入限度超過額",A],["減価償却の償却超過額",B]],lines:[["貸倒引当金分の繰延税金資産",0],["減価償却分の繰延税金資産",1],["法人税等調整額(貸方の金額)",2]],
  blanks:[{t:"num",ans:ta,g:K("AC",A,"*",30,"%")},{t:"num",ans:tb,g:K("AC",B,"*",30,"%")},{t:"num",ans:ta+tb,g:K("AC",A,"+",B,"=","*",30,"%")}],
  ex:`${yen(A)}×30%=${yen(ta)}\n${yen(B)}×30%=${yen(tb)}\n合計 ${yen(ta+tb)}`}},
function g2Div(c){const cap=c.pick([10000000,20000000,40000000]),cr=c.M(5,15,100000),div=c.M(5,20,100000),lim=c.M(1,15,10000),rr=cap/4-cr-lim,v=div/10,need=Math.min(v,lim);if(rr<=0)c.ok=false;
  return{ch:"k9",cat:"純資産",title:`剰余金 ${yen(div)}円を配当する。利益準備金の積立額を求めなさい。`,
  data:[["資本金",cap],["資本準備金",cr],["利益準備金",rr],["配当金",div]],lines:[["配当金の1/10",0],["準備金の積立限度の残り",1],["積み立てる利益準備金",2]],
  blanks:[{t:"num",ans:v,g:K("AC",div,"/",10,"=")},{t:"num",ans:lim,g:K("AC",cap,"/",4,"-",cr,"-",rr,"=")},{t:"num",ans:need,g:K("AC",need)}],
  ex:`配当×1/10=${yen(v)}\n資本金×1/4−(${yen(cr)}+${yen(rr)})=${yen(lim)}\n小さいほう ${yen(need)}`}},
function g2Inv(c){const p=c.M(8,30,100),Q=c.ri(80,200),q=Q-c.ri(3,12),n=p-c.M(1,9,10),gen=(Q-q)*p,hy=q*(p-n);
  return{ch:"k1",cat:"商品売買",title:"期末商品について、棚卸減耗損と商品評価損を計算しなさい。",
  data:[["帳簿棚卸数量",Q+"個"],["実地棚卸数量",q+"個"],["原価",p],["正味売却価額",n]],lines:[["棚卸減耗損",0],["商品評価損",1],["貸借対照表の商品",2]],
  blanks:[{t:"num",ans:gen,g:K("AC",Q,"-",q,"=","*",p,"=")},{t:"num",ans:hy,g:K("AC",p,"-",n,"=","*",q,"=")},{t:"num",ans:q*n,g:K("AC",q,"*",n,"=")}],
  ex:`減耗 (${Q}−${q})×${yen(p)}=${yen(gen)}\n評価損 (${yen(p)}−${yen(n)})×${q}=${yen(hy)}\nB/S ${q}×${yen(n)}=${yen(q*n)}`}},
function g2Bank(c){const bk=c.M(40,90,10000),ji=c.M(1,8,10000),mi=c.M(1,6,10000),uw=c.M(1,5,10000),adj=bk+ji-mi,book=adj-uw;
  return{ch:"k2",cat:"銀行勘定調整表",title:"当座預金の残高が銀行と一致しない。原因を調べたところ、次のことがわかった。",
  data:[["銀行の残高証明書",bk],["時間外預入",ji],["未取付小切手",mi],["未渡小切手(買掛金の支払い)",uw]],lines:[["調整後の銀行残高",0],["修正前の帳簿残高",1]],
  blanks:[{t:"num",ans:adj,g:K("AC",bk,"+",ji,"-",mi,"=")},{t:"num",ans:book,g:K("AC",adj,"-",uw,"=")}],
  ex:`銀行側 ${yen(bk)}+${yen(ji)}−${yen(mi)}=${yen(adj)}\n帳簿側は未渡小切手を足して一致 → 修正前 ${yen(adj)}−${yen(uw)}=${yen(book)}`}},
function g2Note(c){const b=c.M(10,50,10000),rate=c.pick([2,3,5]),d=c.pick([73,146,219,292]),fee=b*rate/100*d/365;
  return{ch:"k2",cat:"手形",title:`受取手形を満期の ${d}日前に銀行で割り引いた(年利 ${rate}%、1年=365日)。`,
  data:[["額面金額",b],["割引率(年)",rate+"%"],["割引日数",d+"日"]],lines:[["手形売却損(割引料)",0],["当座預金への入金額",1]],
  blanks:[{t:"num",ans:fee,g:K("AC",b,"*",rate,"%","*",d,"/",365,"=")},{t:"num",ans:b-fee,g:K("AC",b,"-",fee,"=")}],
  ex:`${yen(b)}×${rate}%×${d}/365=${yen(fee)}\n${yen(b)}−${yen(fee)}=${yen(b-fee)}`}},
function g2Rev(c){const g=c.M(20,60,10000),m=c.pick([3,4,6,8]),sv=c.M(1,5,12000),rec=sv*m/12;
  return{ch:"k10",cat:"収益認識",title:`商品と1年間の保守サービスをセットで販売し、代金を受け取った。商品は引き渡し済み。決算までに保守サービスを ${m}か月分提供した。`,
  data:[["商品の価格",g],["保守サービス(1年分)",sv],["提供済みの月数",m+"か月"]],lines:[["当期の売上(商品+保守)",0],["期末の契約負債",1]],
  blanks:[{t:"num",ans:g+rec,g:K("AC",sv,"*",m,"/",12,"+",g,"=")},{t:"num",ans:sv-rec,g:K("AC",sv,"-",rec,"=")}],
  ex:`保守 ${yen(sv)}×${m}/12=${yen(rec)}\n売上 ${yen(g)}+${yen(rec)}=${yen(g+rec)}\n契約負債 ${yen(sv)}−${yen(rec)}=${yen(sv-rec)}`}},
function g2Branch(c){const h=c.M(200,400,10000),s=c.M(80,150,10000),hc=Math.round(h*c.pick([55,60,65])/100),sc=Math.round(s*c.pick([55,60,65])/100);
  return{ch:"k11",cat:"本支店会計",title:"本店と支店の損益計算書を合算して、合併損益計算書を作る(本支店間の取引はない)。",
  data:[["本店 売上高",h],["支店 売上高",s],["本店 売上原価",hc],["支店 売上原価",sc]],lines:[["合併後の売上高",0],["合併後の売上原価",1],["売上総利益",2]],
  blanks:[{t:"num",ans:h+s,g:K("AC",h,"+",s,"=")},{t:"num",ans:hc+sc,g:K("AC",hc,"+",sc,"=")},{t:"num",ans:h+s-hc-sc,g:K("AC",h,"+",s,"-",hc,"-",sc,"=")}],
  ex:`売上高 ${yen(h+s)}\n売上原価 ${yen(hc+sc)}\n売上総利益 ${yen(h+s-hc-sc)}`}},
/* ---- 工業簿記 ---- */
function g2Avg(c){const bq=c.ri(1,4)*100,cq=c.ri(8,15)*100,eq=c.ri(1,4)*100,pr=c.pick([40,50,60]),tot=bq+cq,fq=tot-eq,ceq=eq*pr/100,um=c.M(3,8,10),uc=c.M(3,9,10),
  bm=bq*(um-10),cm=um*tot-bm,bpc=c.pick([40,50]),bce=bq*bpc/100,cvt=fq+ceq,bc=bce*(uc-10),cc=uc*cvt-bc,em=um*eq,ec=uc*ceq,fin=bm+cm+bc+cc-em-ec;if(um<=10||uc<=10)c.ok=false;
  return{ind:1,ch:"k15",cat:"総合原価計算",title:`平均法で月末仕掛品原価と完成品総合原価を求めなさい。材料は工程の始点で投入。月初仕掛品の加工進捗度は${bpc}%、月末仕掛品は${pr}%。`,
  data:[["月初仕掛品",bq+"個(材料 "+yen(bm)+"・加工 "+yen(bc)+")"],["当月投入",cq+"個(材料 "+yen(cm)+"・加工 "+yen(cc)+")"],["完成品",fq+"個"],["月末仕掛品",eq+"個"]],
  lines:[["月末仕掛品の材料費",0],["月末仕掛品の加工費",1],["完成品総合原価",2]],
  blanks:[{t:"num",ans:em,g:K("AC",bm,"+",cm,"=","/",tot,"*",eq,"=")},{t:"num",ans:ec,g:K("AC",bc,"+",cc,"=","/",cvt,"*",ceq,"=")},{t:"num",ans:fin,g:K("AC",bm,"+",cm,"+",bc,"+",cc,"-",em,"-",ec,"=")}],
  ex:`材料 (${yen(bm)}+${yen(cm)})÷${tot}×${eq}=${yen(em)}\n加工 換算量 ${eq}×${pr}%=${ceq}個 → (${yen(bc)}+${yen(cc)})÷${cvt}×${ceq}=${yen(ec)}\n完成品 合計−月末=${yen(fin)}`}},
function g2Oh(c){const base=c.pick([1000,1200,1500,2000]),vr=c.M(2,6,100),fr=c.M(2,8,100),fix=fr*base,act=base-c.ri(1,4)*50,dv=c.M(1,8,1000)*c.pick([1,-1]),real=vr*act+fix-dv,app=(vr+fr)*act,bud=vr*act+fix-real,op=fr*(act-base);
  return{ind:1,ch:"k14",cat:"製造間接費",title:"製造間接費を公式法の予定配賦率で配賦している。配賦差異を分析しなさい。",
  data:[["変動費率",vr],["固定費(月間予算)",fix],["基準操業度",yen(base)+"時間"],["実際操業度",yen(act)+"時間"],["実際発生額",real]],
  lines:[["予定配賦額",0],["予算差異(有利+・不利−)",1],["操業度差異(有利+・不利−)",2]],
  blanks:[{t:"num",ans:app,g:K("AC",fix,"/",base,"+",vr,"=","*",act,"=")},{t:"num",ans:bud,g:K("AC",vr,"*",act,"+",fix,"-",real,"=")},{t:"num",ans:op,g:K("AC",act,"-",base,"=","*",fr,"=")}],note:"不利差異は−(+/−)で入力",
  ex:`配賦率 ${yen(fix)}÷${yen(base)}+${vr}=${vr+fr} → ×${yen(act)}=${yen(app)}\n予算差異 (${vr}×${yen(act)}+${yen(fix)})−${yen(real)}=${sgn(bud)}\n操業度差異 ${fr}×(${yen(act)}−${yen(base)})=${sgn(op)}`}},
function g2Std(c){const sp=c.M(10,40,10),ap=sp+c.pick(OFF(4))*10,sq=c.M(5,20,100),aq=sq+c.pick(OFF(6))*10,pv=(sp-ap)*aq,qv=sp*(sq-aq);if(ap<=0)c.ok=false;
  return{ind:1,ch:"k16",cat:"標準原価計算",title:"直接材料費の差異を分析しなさい。",
  data:[["標準価格(kg)",sp],["実際価格(kg)",ap],["標準消費量",yen(sq)+"kg"],["実際消費量",yen(aq)+"kg"]],lines:[["価格差異(有利+・不利−)",0],["数量差異(有利+・不利−)",1],["総差異",2]],
  blanks:[{t:"num",ans:pv,g:K("AC",sp,"-",ap,"=","*",aq,"=")},{t:"num",ans:qv,g:K("AC",sq,"-",aq,"=","*",sp,"=")},{t:"num",ans:pv+qv,g:qv<0?K("AC",sp,"-",ap,"=","*",aq,"-",-qv,"="):K("AC",sp,"-",ap,"=","*",aq,"+",qv,"=")}],note:"不利差異は−(+/−)で入力",
  ex:`価格 (${sp}−${ap})×${yen(aq)}=${sgn(pv)}\n数量 ${sp}×(${yen(sq)}−${yen(aq)})=${sgn(qv)}\n総差異 ${sgn(pv+qv)}`}},
function g2Cvp(c){const p=c.M(10,30,100),vr=c.pick([40,50,60,75]),cmr=100-vr,q=c.M(2,10,100),F=c.M(5,30,10000)*cmr/5,tp=c.M(1,9,10000)*cmr/5,cm=p*q*cmr/100,be=F*100/cmr,tg=(F+tp)*100/cmr;
  return{ind:1,ch:"k16",cat:"CVP分析",title:`販売価格 @${yen(p)}円、変動費率 ${vr}%、固定費 ${yen(F)}円。`,
  data:[["販売価格",p],["販売数量",q+"個"],["変動費率",vr+"%"],["固定費",F],["目標営業利益",tp]],lines:[["貢献利益",0],["損益分岐点売上高",1],["目標営業利益を達成する売上高",2]],
  blanks:[{t:"num",ans:cm,g:K("AC",p,"*",q,"*",cmr,"%")},{t:"num",ans:be,g:K("AC",F,"/",cmr,"%")},{t:"num",ans:tg,g:K("AC",F,"+",tp,"=","/",cmr,"%")}],
  ex:`貢献利益 ${yen(p)}×${q}×${cmr}%=${yen(cm)}\n損益分岐点 ${yen(F)}÷${cmr}%=${yen(be)}\n目標 (${yen(F)}+${yen(tp)})÷${cmr}%=${yen(tg)}`}},
function g2Mat(c){const q=c.M(2,8,100),p=c.M(10,50,10),fr=c.M(1,5,100)*q/100,cost=q*p+fr,u=cost/q,dq=Math.round(q*.7/10)*10,iq=Math.round(q*.2/10)*10;
  return{ind:1,ch:"k13",cat:"材料費",title:`材料 ${q}kgを @${yen(p)}円で購入し、引取運賃 ${yen(fr)}円を支払った。直接材料 ${dq}kg・間接材料 ${iq}kgを消費した。`,
  data:[["購入数量",q+"kg"],["購入単価",p],["引取運賃",fr],["直接材料の消費",dq+"kg"],["間接材料の消費",iq+"kg"]],lines:[["材料の購入原価",0],["直接材料費",1],["間接材料費",2]],
  blanks:[{t:"num",ans:cost,g:K("AC",q,"*",p,"+",fr,"=")},{t:"num",ans:u*dq,g:K("AC",cost,"/",q,"*",dq,"=")},{t:"num",ans:u*iq,g:K("AC",cost,"/",q,"*",iq,"=")}],
  ex:`購入原価 ${q}×${yen(p)}+${yen(fr)}=${yen(cost)}(@${yen(u)})\n直接 ${yen(u)}×${dq}=${yen(u*dq)}\n間接 ${yen(u)}×${iq}=${yen(u*iq)}`,chk:[u]}}
];
const Q2GENS=[
function q2Gw(c){const r=c.pick([60,70,80]),C=c.M(10,30,100000),E=c.M(2,10,100000),T=C+E,PI=T*r/100,g=c.M(2,8,100000),P=PI+g;
  return{quick:1,ch:"k12",cat:"連結会計",title:`S社株式の${r}%を${yen(P)}で取得した。のれんは?`,data:[["S社 資本金",C],["S社 利益剰余金",E],["取得原価",P]],lines:[["のれん",0]],blanks:[{t:"num",ans:g,g:K("AC",T,"*",r,"%","NEG","+",P,"=")}],ex:`${yen(P)}−${yen(T)}×${r}%=${yen(g)}`,chk:[PI]}},
function q2Un(c){const S=c.M(1,10,10000),p=c.pick([20,25,30]),U=S*p/100;
  return{quick:1,ch:"k12",cat:"連結会計",title:`子会社の期末商品のうち親会社から仕入れた分の未実現利益は?(利益率${p}%)`,data:[["親会社から仕入れた期末商品",S]],lines:[["未実現利益",0]],blanks:[{t:"num",ans:U,g:K("AC",S,"*",p,"%")}],ex:`${yen(S)}×${p}%=${yen(U)}`}},
function q2Dta(c){const A=c.M(1,30,1000),d=A*30/100;
  return{quick:1,ch:"k8",cat:"税効果会計",title:"繰延税金資産は?(実効税率30%)",data:[["将来減算一時差異",A]],lines:[["繰延税金資産",0]],blanks:[{t:"num",ans:d,g:K("AC",A,"*",30,"%")}],ex:`${yen(A)}×30%=${yen(d)}`}},
function q2Fx(c){const D=c.M(1,20,100),HR=c.ri(105,150),CR=HR+c.pick(OFF(8)),a=Math.abs((CR-HR)*D);
  return{quick:1,ch:"k7",cat:"外貨建取引",title:"買掛金の換算替えで生じる為替差損益の金額は?",data:[["買掛金",yen(D)+"ドル"],["取引日のレート",HR+"円"],["決算日のレート",CR+"円"]],lines:[["為替差損益の金額",0]],blanks:[{t:"num",ans:a,g:K("AC",Math.max(CR,HR),"-",Math.min(CR,HR),"=","*",D,"=")}],ex:`${yen(D)}×|${CR}−${HR}|=${yen(a)}(${CR>HR?"差損":"差益"})`}},
function q2Note(c){const b=c.M(10,50,10000),rate=c.pick([2,3,5]),d=c.pick([73,146,219]),f=b*rate/100*d/365;
  return{quick:1,ch:"k2",cat:"手形",title:`手形を満期の${d}日前に年利${rate}%で割り引いた。割引料は?(1年=365日)`,data:[["額面金額",b]],lines:[["割引料",0]],blanks:[{t:"num",ans:f,g:K("AC",b,"*",rate,"%","*",d,"/",365,"=")}],ex:`${yen(b)}×${rate}%×${d}/365=${yen(f)}`}},
function q2Bond(c){const face=c.pick([1000000,2000000]),y=c.pick([4,5]),dc=c.M(2,10,y*1000),cost=face-dc,am=dc/y;
  return{quick:1,ch:"k3",cat:"有価証券",title:`償却原価法(定額法)の1年分の償却額は?(満期まで${y}年)`,data:[["額面金額",face],["取得原価",cost]],lines:[["償却額",0]],blanks:[{t:"num",ans:am,g:K("AC",face,"-",cost,"=","/",y,"=")}],ex:`(${yen(face)}−${yen(cost)})÷${y}=${yen(am)}`}},
function q2Dep(c){const n=c.pick([4,5,8,10]),rp=200/n,C=c.M(10,90,10000),d1=C*rp/100;
  return{quick:1,ch:"k4",cat:"固定資産",title:`200%定率法(耐用年数${n}年)の1年目の減価償却費は?`,data:[["取得原価",C]],lines:[["減価償却費",0]],blanks:[{t:"num",ans:d1,g:K("AC",C,"*",rp,"%")}],ex:`償却率 ${rp}% → ${yen(C)}×${rp}%=${yen(d1)}`}},
function q2Gen(c){const p=c.M(8,30,100),Q=c.ri(80,200),q=Q-c.ri(3,12),gen=(Q-q)*p;
  return{quick:1,ch:"k1",cat:"商品売買",title:"棚卸減耗損は?",data:[["帳簿数量",Q+"個"],["実地数量",q+"個"],["原価",p]],lines:[["棚卸減耗損",0]],blanks:[{t:"num",ans:gen,g:K("AC",Q,"-",q,"=","*",p,"=")}],ex:`(${Q}−${q})×${yen(p)}=${yen(gen)}`}},
function q2Bud(c){const base=c.pick([1000,1200,1500,2000]),rate=c.M(5,15,100),bud=base*rate;
  return{quick:1,ind:1,ch:"k14",cat:"製造間接費",title:"予定配賦率(1時間あたり)は?",data:[["製造間接費の予算",bud],["基準操業度",yen(base)+"時間"]],lines:[["予定配賦率",0]],blanks:[{t:"num",ans:rate,g:K("AC",bud,"/",base,"=")}],ex:`${yen(bud)}÷${yen(base)}=${yen(rate)}`}},
function q2Be(c){const vr=c.pick([40,50,60,75]),cmr=100-vr,F=c.M(5,30,10000)*cmr/5,be=F*100/cmr;
  return{quick:1,ind:1,ch:"k16",cat:"CVP分析",title:"損益分岐点売上高は?",data:[["変動費率",vr+"%"],["固定費",F]],lines:[["損益分岐点売上高",0]],blanks:[{t:"num",ans:be,g:K("AC",F,"/",cmr,"%")}],ex:`${yen(F)}÷${cmr}%=${yen(be)}`}},
function q2Pv(c){const sp=c.M(10,40,10),ap=sp+c.pick(OFF(4))*10,aq=c.M(5,20,100),pv=(sp-ap)*aq;if(ap<=0)c.ok=false;
  return{quick:1,ind:1,ch:"k16",cat:"標準原価計算",title:"直接材料費の価格差異は?",data:[["標準価格",sp],["実際価格",ap],["実際消費量",yen(aq)+"kg"]],lines:[["価格差異",0]],blanks:[{t:"num",ans:pv,g:K("AC",sp,"-",ap,"=","*",aq,"=")}],note:"有利は+、不利は−(+/−)",ex:`(${sp}−${ap})×${yen(aq)}=${sgn(pv)}`}},
function q2Lab(c){const rate=c.M(10,20,100),h=c.ri(20,60)*10,v=rate*h;
  return{quick:1,ind:1,ch:"k13",cat:"労務費",title:"直接労務費は?",data:[["賃率(1時間)",rate],["直接作業時間",h+"時間"]],lines:[["直接労務費",0]],blanks:[{t:"num",ans:v,g:K("AC",rate,"*",h,"=")}],ex:`${yen(rate)}×${h}=${yen(v)}`}}
];
/* ---------- バトル設定 ---------- */
const BSET_DEF={gr:"1",sc:"all",road:false};
function bset(){REC.bset=Object.assign({},BSET_DEF,REC.bset||{});return REC.bset}
function bsetKey(s){return `${s.gr}.${s.sc}`}
function road2Cleared(){const r=REC.road||{};const d=r.done||{};return new Set(ROAD2.filter(ch=>ch.lessons.some(l=>d[l.id])).map(ch=>ch.id))}
function isIndCat(cat){return ["CVP分析","標準原価計算","最適セールスミックス","原価計算","総合原価計算","製造間接費","材料費","労務費"].includes(cat)}
/* base: "vs:<seed>#<gr>.<sc>.<章リスト>"  章リストはロード連動のときだけ */
const _BL={};
/* 難問判定:その級の大問のうち、電卓を打つ量が多い上位およそ3割 */
const _HARD={};
function hardGen(base,gen){if(!String(base).startsWith("vs:")||String(base).endsWith("#tut"))return false;const key=String(base).split("#")[1]||"1.all";
  if(!_HARD[key]){const L=battleLists(base).big,cost=L.map(f=>{let t=0;for(let k=0;k<4;k++){try{const p=f(ctx(hashStr(f.name+k),0,1));t+=p.blanks.reduce((a,b)=>a+(b.t==="num"?(b.g?b.g.length:2):1),0)}catch(e){}}return[f,t]});
    const top=cost.slice().sort((a,b)=>b[1]-a[1]).slice(0,Math.ceil(cost.length*.3));_HARD[key]=new Set(top.map(x=>x[0]))}
  return _HARD[key].has(gen)}
function battleLists(base){
  const key=String(base).split("#")[1]||"";if(_BL[key])return _BL[key];
  return _BL[key]=battleLists0(base);
}
function battleLists0(base){
  const m=String(base).split("#")[1];if(!m)return{big:GENS,quick:QGENS};
  const [gr,sc,chs]=m.split(".");
  let big=gr==="3"?G3GENS:gr==="2"?G2GENS:GENS,quick=gr==="3"?Q3GENS:gr==="2"?Q2GENS:QGENS;
  const probe=(f)=>{try{return f(ctx(1,0,1))}catch(e){return{}}};
  const okSc=f=>{const p=probe(f);const ind=gr==="3"?false:gr==="2"?!!p.ind:isIndCat(p.cat);return sc==="all"||(sc==="ind"?ind:!ind)};
  const okCh=f=>{if(!chs)return true;const p=probe(f);return chs.split(",").includes(p.ch)};
  let b2=big.filter(f=>okSc(f)&&okCh(f)),q2=quick.filter(f=>okSc(f)&&okCh(f));
  if(!b2.length)b2=big.filter(okSc);if(!q2.length)q2=quick.filter(okSc);if(!b2.length)b2=big;if(!q2.length)q2=quick;
  return{big:b2,quick:q2};
}
function battleBase(seed,forOnline){const s=bset();let tail=`${s.gr}.${s.sc}`;if(s.gr==="2"&&s.road&&!forOnline){const c=[...road2Cleared()];if(c.length)tail+="."+c.join(",")}return `${seed}#${tail}`}
/* 2級のCPUはキャラクター */
const CPU2=[{who:"pon",n:"ポン吉",win:"まいったポン…きみ、化かせないなあ",lose:"ほっほっ、化かし合いはぼくの勝ちポン!"},
  {who:"robo",n:"カンジョー2号",win:"ピピッ…ワタシノ処理速度ヲ超エマシタ",lose:"ピピッ。カンペキデス。ドヤ"},
  {who:"luna",n:"ルナ",win:"…悪くない。ちょっとだけ、ほめてあげる",lose:"…まだまだ。夜明けまで練習して"}];

/* ===== 日商3級バトル ===== */
const G3GENS=[
function g3Cogs(c){const A=c.M(10,60,1000),P=c.M(100,600,1000),E=c.M(10,60,1000),C=A+P-E,g=c.M(30,300,1000),S=C+g;
  return{ch:"c5",cat:"売上原価",title:"三分法で記帳している。決算で売上原価と売上総利益を求める。",
  data:[["期首商品棚卸高",A],["当期商品仕入高",P],["期末商品棚卸高",E],["売上高",S]],lines:[["売上原価",0],["売上総利益",1]],
  blanks:[{t:"num",ans:C,g:K("AC",A,"+",P,"-",E,"=")},{t:"num",ans:g,g:K("AC",S,"-",C,"=")}],
  ex:`売上原価 ${yen(A)}+${yen(P)}−${yen(E)}=${yen(C)}\n売上総利益 ${yen(S)}−${yen(C)}=${yen(g)}`,chk:[C]}},
function g3Dep(c){const n=c.pick([4,5,6,8,10]),m=c.pick([3,4,6,8,9]),C=c.M(5,40,n*12*100),y=C/n,cur=y*m/12,bv=C-cur;
  return{ch:"c9",cat:"減価償却",title:`期中に備品を取得した(定額法・残存価額ゼロ・耐用年数${n}年)。当期に使ったのは${m}か月。`,
  data:[["取得原価",C],["耐用年数",n+"年"],["当期の使用月数",m+"か月"]],lines:[["1年分の減価償却費",0],["当期の減価償却費(月割)",1],["期末の帳簿価額",2]],
  blanks:[{t:"num",ans:y,g:K("AC",C,"/",n,"=")},{t:"num",ans:cur,g:K("AC",y,"*",m,"/",12,"=")},{t:"num",ans:bv,g:K("AC",C,"-",cur,"=")}],
  ex:`1年分 ${yen(C)}÷${n}=${yen(y)}\n月割 ${yen(y)}×${m}/12=${yen(cur)}\n帳簿価額 ${yen(C)}−${yen(cur)}=${yen(bv)}`,chk:[y,cur]}},
function g3Allow(c){const r=c.pick([1,2,3,5]),AR=c.M(20,90,10000),NR=c.M(5,40,10000),est=(AR+NR)*r/100,B=Math.max(100,Math.floor(est*c.pick([.2,.3,.5])/100)*100),add=est-B;
  return{ch:"c10",cat:"貸倒引当金",title:`決算。売掛金と受取手形の期末残高に対して${r}%の貸倒引当金を差額補充法で設定する。`,
  data:[["売掛金",AR],["受取手形",NR],["貸倒引当金の残高",B]],lines:[["貸倒見積額",0],["貸倒引当金繰入",1]],
  blanks:[{t:"num",ans:est,g:K("AC",AR,"+",NR,"=","*",r,"%")},{t:"num",ans:add,g:K("AC",est,"-",B,"=")}],
  ex:`(${yen(AR)}+${yen(NR)})×${r}%=${yen(est)}\n繰入 ${yen(est)}−${yen(B)}=${yen(add)}`,chk:[est]}},
function g3Tax(c){const P=c.M(20,90,10000),S=P+c.M(10,60,10000),ip=P/10,os=S/10,pay=os-ip;
  return{ch:"c11",cat:"消費税",title:"税抜方式・消費税率10%。期中の仕入と売上から、決算で納める消費税を求める。",
  data:[["仕入(税抜)",P],["売上(税抜)",S]],lines:[["仮払消費税",0],["仮受消費税",1],["未払消費税",2]],
  blanks:[{t:"num",ans:ip,g:K("AC",P,"*",10,"%")},{t:"num",ans:os,g:K("AC",S,"*",10,"%")},{t:"num",ans:pay,g:K("AC",os,"-",ip,"=")}],
  ex:`仮払 ${yen(P)}×10%=${yen(ip)}\n仮受 ${yen(S)}×10%=${yen(os)}\n納付 ${yen(os)}−${yen(ip)}=${yen(pay)}`}},
function g3Pay(c){const Gs=c.M(20,60,10000),t=c.M(5,30,1000),s=c.M(15,60,1000),dep=t+s,net=Gs-dep;
  return{ch:"c8",cat:"給料",title:"従業員に給料を支払った。所得税の源泉徴収額と社会保険料の従業員負担分を差し引き、残りを普通預金から振り込んだ。",
  data:[["給料総額",Gs],["所得税の源泉徴収額",t],["社会保険料(従業員負担)",s]],lines:[["預り金の合計",0],["差引支給額",1]],
  blanks:[{t:"num",ans:dep,g:K("AC",t,"+",s,"=")},{t:"num",ans:net,g:K("AC",Gs,"-",dep,"=")}],
  ex:`預り金 ${yen(t)}+${yen(s)}=${yen(dep)}\n支給 ${yen(Gs)}−${yen(dep)}=${yen(net)}`}},
function g3Pre(c){const mo=c.pick([6,7,8,9,10,11,12,1]),used=(mo>=4?16-mo:4-mo),Y=c.M(5,30,1200),cur=Y*used/12,pre=Y-cur;
  return{ch:"c12",cat:"経過勘定",title:`会計期間は4月1日〜3月31日。${mo}月1日に1年分の保険料を支払い、全額を保険料で処理した。決算で前払分を繰り延べる。`,
  data:[["1年分の保険料",Y],["支払日",mo+"月1日"]],lines:[["当期の保険料",0],["前払保険料",1]],
  blanks:[{t:"num",ans:cur,g:K("AC",Y,"*",used,"/",12,"=")},{t:"num",ans:pre,g:K("AC",Y,"-",cur,"=")}],
  ex:`当期分 ${mo}月〜3月=${used}か月\n${yen(Y)}×${used}/12=${yen(cur)}\n前払 ${yen(Y)}−${yen(cur)}=${yen(pre)}`,chk:[cur]}},
function g3Fifo(c){const q0=c.ri(10,40),p0=c.M(5,30,10),q1=c.ri(20,60),p1=p0+c.M(1,8,10),q2=q0+c.ri(1,q1-1),cg=q0*p0+(q2-q0)*p1,rq=q0+q1-q2,rest=rq*p1;
  return{ch:"c6",cat:"商品有高帳",title:`先入先出法で商品有高帳をつけている。月中に ${q2}個を売り上げた。`,
  data:[["前月繰越",`${q0}個 @${yen(p0)}円`],["仕入",`${q1}個 @${yen(p1)}円`],["売上",`${q2}個`]],lines:[["売上原価",0],["月末の残高(金額)",1]],
  blanks:[{t:"num",ans:cg,g:K("AC",q0,"*",p0,"M+",q2-q0,"*",p1,"M+","MR")},{t:"num",ans:rest,g:K("AC",rq,"*",p1,"=")}],
  ex:`先に古い${q0}個(@${yen(p0)})から払い出す\n${q0}×${yen(p0)}+${q2-q0}×${yen(p1)}=${yen(cg)}\n残り ${rq}個×${yen(p1)}=${yen(rest)}`}},
function g3Avg(c){const q=c.ri(10,40),p0=c.M(10,40,10),u=p0+c.M(1,10,10),p1=2*u-p0,q2=c.ri(5,2*q-1),cg=q2*u;
  return{ch:"c6",cat:"商品有高帳",title:`移動平均法で商品有高帳をつけている。仕入のあと ${q2}個を売り上げた。`,
  data:[["前月繰越",`${q}個 @${yen(p0)}円`],["仕入",`${q}個 @${yen(p1)}円`],["売上",`${q2}個`]],lines:[["仕入後の平均単価",0],["売上原価",1]],
  blanks:[{t:"num",ans:u,g:K("AC",q,"*",p0,"M+",q,"*",p1,"M+","MR","/",2*q,"=")},{t:"num",ans:cg,g:K("AC",q2,"*",u,"=")}],
  ex:`(${q}×${yen(p0)}+${q}×${yen(p1)})÷${2*q}=${yen(u)}\n${q2}×${yen(u)}=${yen(cg)}`}},
function g3Cash(c){const B=c.M(50,300,1000),d=c.M(2,20,100),A=B-d,t=Math.floor(d*c.pick([.3,.5,.6])/100)*100||100,loss=d-t;
  return{ch:"c2",cat:"現金過不足",title:`現金の帳簿残高より実際有高が少なかった。原因を調べたところ、通信費 ${yen(t)}円の記入もれがわかったが、残りは決算まで不明だった。`,
  data:[["帳簿残高",B],["実際有高",A],["判明した通信費",t]],lines:[["現金過不足(不足額)",0],["雑損",1]],
  blanks:[{t:"num",ans:d,g:K("AC",B,"-",A,"=")},{t:"num",ans:loss,g:K("AC",d,"-",t,"=")}],
  ex:`不足 ${yen(B)}−${yen(A)}=${yen(d)}\n雑損 ${yen(d)}−${yen(t)}=${yen(loss)}`}},
function g3Sale(c){const C=c.M(20,90,10000),D=c.M(5,15,C/20),bv=C-D,gn=c.M(1,20,1000),S=bv+gn;
  return{ch:"c9",cat:"固定資産",title:"使っていた備品を売却し、代金は月末に受け取ることにした(間接法で記帳)。",
  data:[["取得原価",C],["減価償却累計額",D],["売却価額",S]],lines:[["売却時の帳簿価額",0],["固定資産売却益",1]],
  blanks:[{t:"num",ans:bv,g:K("AC",C,"-",D,"=")},{t:"num",ans:gn,g:K("AC",S,"-",bv,"=")}],
  ex:`帳簿価額 ${yen(C)}−${yen(D)}=${yen(bv)}\n売却益 ${yen(S)}−${yen(bv)}=${yen(gn)}`}},
function g3PL(c){const S=c.M(300,900,1000),i=c.M(1,20,100),cg=Math.round(S*c.pick([.5,.6,.7])/1000)*1000,w=c.M(30,90,1000),r=c.M(10,40,1000),rev=S+i,exp=cg+w+r,ni=rev-exp;
  return{ch:"c13",cat:"損益計算書",title:"損益計算書の数字から当期純利益を求める。",
  data:[["売上高",S],["受取利息",i],["売上原価",cg],["給料",w],["支払家賃",r]],lines:[["収益合計",0],["費用合計",1],["当期純利益",2]],
  blanks:[{t:"num",ans:rev,g:K("AC",S,"+",i,"=")},{t:"num",ans:exp,g:K("AC",cg,"+",w,"+",r,"=")},{t:"num",ans:ni,g:K("AC",rev,"-",exp,"=")}],
  ex:`収益 ${yen(S)}+${yen(i)}=${yen(rev)}\n費用 ${yen(cg)}+${yen(w)}+${yen(r)}=${yen(exp)}\n純利益 ${yen(rev)}−${yen(exp)}=${yen(ni)}`,chk:[ni>0?1:0.5]}},
function g3Int(c){const r=c.pick([2,3,4,5,6]),m=c.pick([3,4,6,8,9]),X=c.M(10,90,12000),y=X*r/100,it=y*m/12,tot=X+it;
  return{ch:"c7",cat:"貸付金",title:`取引先に貸し付け(年利${r}%)、${m}か月後に利息とともに返済を受けた。利息は月割で計算する。`,
  data:[["貸付金額",X],["年利率",r+"%"],["貸付期間",m+"か月"]],lines:[["受取利息",0],["返済された合計額",1]],
  blanks:[{t:"num",ans:it,g:K("AC",X,"*",r,"%","*",m,"/",12,"=")},{t:"num",ans:tot,g:K("AC",X,"+",it,"=")}],
  ex:`${yen(X)}×${r}%×${m}/12=${yen(it)}\n${yen(X)}+${yen(it)}=${yen(tot)}`,chk:[y]}},
];
const Q3GENS=[
function q3Cogs(c){const A=c.M(10,60,1000),P=c.M(100,600,1000),E=c.M(10,60,1000),C=A+P-E;
  return{quick:1,ch:"c5",cat:"売上原価",title:"売上原価は?",data:[["期首商品",A],["当期仕入",P],["期末商品",E]],lines:[["売上原価",0]],blanks:[{t:"num",ans:C,g:K("AC",A,"+",P,"-",E,"=")}],ex:`${yen(A)}+${yen(P)}−${yen(E)}=${yen(C)}`}},
function q3Dep(c){const n=c.pick([4,5,8,10]),C=c.M(5,60,n*1000),y=C/n;
  return{quick:1,ch:"c9",cat:"減価償却",title:`定額法(残存ゼロ・耐用年数${n}年)の1年分の減価償却費は?`,data:[["取得原価",C]],lines:[["減価償却費",0]],blanks:[{t:"num",ans:y,g:K("AC",C,"/",n,"=")}],ex:`${yen(C)}÷${n}=${yen(y)}`}},
function q3Allow(c){const r=c.pick([1,2,3,5]),AR=c.M(20,90,10000),est=AR*r/100,B=Math.max(100,Math.floor(est*.3/100)*100),add=est-B;
  return{quick:1,ch:"c10",cat:"貸倒引当金",title:`差額補充法(設定率${r}%)。貸倒引当金繰入は?`,data:[["売掛金",AR],["貸倒引当金の残高",B]],lines:[["繰入額",0]],blanks:[{t:"num",ans:add,g:K("AC",AR,"*",r,"%","-",B,"=")}],ex:`${yen(AR)}×${r}%−${yen(B)}=${yen(add)}`}},
function q3Tax(c){const P=c.M(20,90,10000),S=P+c.M(10,60,10000),pay=S/10-P/10;
  return{quick:1,ch:"c11",cat:"消費税",title:"税抜方式(10%)。納める消費税は?",data:[["仕入(税抜)",P],["売上(税抜)",S]],lines:[["未払消費税",0]],blanks:[{t:"num",ans:pay,g:K("AC",S,"-",P,"=","*",10,"%")}],ex:`(${yen(S)}−${yen(P)})×10%=${yen(pay)}`}},
function q3Int(c){const r=c.pick([2,3,4,6]),m=c.pick([3,4,6,9]),X=c.M(10,90,12000),it=X*r/100*m/12;
  return{quick:1,ch:"c7",cat:"貸付金",title:`年利${r}%・${m}か月分の利息は?(月割)`,data:[["貸付金",X]],lines:[["受取利息",0]],blanks:[{t:"num",ans:it,g:K("AC",X,"*",r,"%","*",m,"/",12,"=")}],ex:`${yen(X)}×${r}%×${m}/12=${yen(it)}`}},
function q3Pre(c){const m=c.pick([2,3,4,5,6,8,9]),Y=c.M(5,30,1200),pre=Y*m/12;
  return{quick:1,ch:"c12",cat:"経過勘定",title:`1年分の保険料のうち、次期の${m}か月分を前払保険料にする。金額は?`,data:[["1年分の保険料",Y]],lines:[["前払保険料",0]],blanks:[{t:"num",ans:pre,g:K("AC",Y,"*",m,"/",12,"=")}],ex:`${yen(Y)}×${m}/12=${yen(pre)}`}},
function q3Gross(c){const S=c.M(100,900,1000),C=Math.round(S*c.pick([.55,.6,.65,.7,.75])/1000)*1000,g=S-C;
  return{quick:1,ch:"c5",cat:"売上原価",title:"売上総利益は?",data:[["売上高",S],["売上原価",C]],lines:[["売上総利益",0]],blanks:[{t:"num",ans:g,g:K("AC",S,"-",C,"=")}],ex:`${yen(S)}−${yen(C)}=${yen(g)}`}},
function q3Net(c){const Gs=c.M(20,60,10000),t=c.M(5,30,1000),s=c.M(15,60,1000),net=Gs-t-s;
  return{quick:1,ch:"c8",cat:"給料",title:"給料の差引支給額は?",data:[["給料総額",Gs],["所得税預り金",t],["社会保険料預り金",s]],lines:[["差引支給額",0]],blanks:[{t:"num",ans:net,g:K("AC",Gs,"-",t,"-",s,"=")}],ex:`${yen(Gs)}−${yen(t)}−${yen(s)}=${yen(net)}`}},
];
const CPU3=[{who:"niya",n:"ニヤ豆",win:"…は?まぐれ乙。次は本気出すわ(震え声)",lose:"www 3級でこれ?草"},
  {who:"gou",n:"ゴウ",win:"見事だ!!その計算力、筋肉より美しい!",lose:"まだまだァ!仕訳は1日100本だ!"},
  {who:"luna",n:"ルナ",win:"…ふーん。3級はもう卒業していいかもね",lose:"…ねむ。もうちょっと練習しなよ"}];
const CPUC={"2":CPU2,"3":CPU3};
/* ===== スピード向け:仕訳(T字にブロックを置く)・精算表(関係する行だけ開く) ===== */
const JR3=[["商品を仕入れ、代金は掛けとした。","仕入","買掛金"],["商品を売り上げ、代金は掛けとした。","売掛金","売上"],["売掛金を現金で回収した。","現金","売掛金"],
 ["買掛金を普通預金から支払った。","買掛金","普通預金"],["銀行から現金を借り入れた。","現金","借入金"],["備品を購入し、代金は月末払いとした。","備品","未払金"],
 ["家賃を現金で支払った。","支払家賃","現金"],["商品を売り上げ、代金は先方振出の約束手形で受け取った。","受取手形","売上"],["商品の注文を受け、内金を現金で受け取った。","現金","前受金"],
 ["従業員の旅費の概算額を現金で渡した。","仮払金","現金"],["手許の現金を普通預金に預け入れた。","普通預金","現金"],["収入印紙を購入し、現金で支払った。","租税公課","現金"]];
const JR2=[["売買目的有価証券を購入し、代金は後日支払うこととした。","売買目的有価証券","未払金"],["建物の改良工事の代金を普通預金から支払った(資本的支出)。","建物","普通預金"],
 ["決算で退職給付費用を計上した。","退職給付費用","退職給付引当金"],["のれんを償却した。","のれん償却","のれん"],["研究開発のための支出を普通預金から支払った。","研究開発費","普通預金"],
 ["ソフトウェアを償却した。","ソフトウェア償却","ソフトウェア"],["前期に貸倒処理した売掛金を現金で回収した。","現金","償却債権取立益"],["賞与引当金を設定した。","賞与引当金繰入","賞与引当金"],["法人税等を中間納付した。","仮払法人税等","普通預金"]];
const DECOY3=["現金","普通預金","売掛金","買掛金","仕入","売上","未収入金","未払金","前払金","前受金","受取手形","支払手形","借入金","貸付金","給料","預り金","租税公課","雑損"];
const DECOY2=["売買目的有価証券","有価証券売却益","有価証券売却損","未収入金","未払金","固定資産売却損","固定資産除却損","貯蔵品","減価償却費","退職給付引当金","のれん","普通預金","買掛金","仕入","為替差損益"];
/* T字の仕訳問題を組み立てる:L/R=[[科目,金額,ガイド]]、金額のうち hide=true のものを電卓で埋める */
function jrProb(c,{ch,cat,q,L,R,decoy,data,ex}){
  const blanks=[],lines=[],jr={L:[],R:[]};
  const add=(side,[acct,amt,g])=>{const ai=blanks.length;blanks.push({t:"ch",blk:1,ans:acct,opts:[acct]});lines.push([(side==="L"?"借方":"貸方")+"の科目",ai]);
    const ni=blanks.length;blanks.push({t:"num",ans:amt,g:g||K("AC",amt)});lines.push([acct+"の金額",ni]);jr[side].push([ai,ni])};
  L.forEach(x=>add("L",x));R.forEach(x=>add("R",x));
  const need=[...L,...R].map(x=>x[0]),pool=decoy.filter(d=>!need.includes(d));const blocks=new Set(need);
  while(blocks.size<Math.min(need.length+3,7)&&pool.length){const d=c.pick(pool);blocks.add(d)}
  const order=[...blocks].map(b=>[b,c.rnd()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  return{ch,cat,ui:"jr",title:q,data:data||[],lines,blanks,jr,blocks:order,ex}}
function jrSimple(L,ch,lo,hi,decoy){return function(c){const[q,dr,cr]=c.pick(L),a=c.M(lo,hi,1000);
  return jrProb(c,{ch,cat:"仕訳",q:`${q}(${yen(a)}円)`,L:[[dr,a]],R:[[cr,a]],decoy,ex:`(借)${dr} ${yen(a)} /(貸)${cr} ${yen(a)}`})}}
const JRG3=[
function j3TaxBuy(c){const P=c.M(10,90,1000),t=P/10,T=P+t;return jrProb(c,{ch:"c11",cat:"仕訳",q:`商品 ${yen(P)}円(税抜)を仕入れ、代金は消費税10%とあわせて掛けとした(税抜方式)。`,
  L:[["仕入",P],["仮払消費税",t,K("AC",P,"*",10,"%")]],R:[["買掛金",T,K("AC",P,"+",t,"=")]],decoy:DECOY3.concat(["仮受消費税"]),ex:`仮払消費税 ${yen(P)}×10%=${yen(t)}\n買掛金 ${yen(P)}+${yen(t)}=${yen(T)}`})},
function j3TaxSell(c){const S=c.M(10,90,1000),t=S/10,T=S+t;return jrProb(c,{ch:"c11",cat:"仕訳",q:`商品 ${yen(S)}円(税抜)を売り上げ、代金は消費税10%とあわせて掛けとした(税抜方式)。`,
  L:[["売掛金",T,K("AC",S,"+",t,"=")]],R:[["売上",S],["仮受消費税",t,K("AC",S,"*",10,"%")]],decoy:DECOY3.concat(["仮払消費税"]),ex:`仮受消費税 ${yen(S)}×10%=${yen(t)}\n売掛金 ${yen(S)}+${yen(t)}=${yen(T)}`})},
function j3Pay(c){const Gs=c.M(20,60,10000),t=c.M(5,30,1000),s=c.M(15,60,1000),n=Gs-t-s;return jrProb(c,{ch:"c8",cat:"仕訳",q:`給料 ${yen(Gs)}円の支払にあたり、所得税 ${yen(t)}円と社会保険料 ${yen(s)}円を差し引き、残りを普通預金から振り込んだ。`,
  L:[["給料",Gs]],R:[["所得税預り金",t],["社会保険料預り金",s],["普通預金",n,K("AC",Gs,"-",t,"-",s,"=")]],decoy:DECOY3.concat(["法定福利費"]),ex:`普通預金 ${yen(Gs)}−${yen(t)}−${yen(s)}=${yen(n)}`})},
function j3Sale(c){const C=c.M(20,90,10000),D=c.M(2,8,C/10),bv=C-D,g=c.M(1,20,1000),S=bv+g;return jrProb(c,{ch:"c9",cat:"仕訳",q:`備品(取得原価 ${yen(C)}円・減価償却累計額 ${yen(D)}円)を ${yen(S)}円で売却し、代金は月末に受け取ることにした。`,
  L:[["備品減価償却累計額",D],["未収入金",S]],R:[["備品",C],["固定資産売却益",g,K("AC",S,"-",C,"+",D,"=")]],decoy:DECOY3.concat(["固定資産売却損"]),ex:`帳簿価額 ${yen(C)}−${yen(D)}=${yen(bv)}\n売却益 ${yen(S)}−${yen(bv)}=${yen(g)}`})},
function j3Loan(c){const r=c.pick([2,3,4,6]),m=c.pick([3,4,6,9]),X=c.M(10,90,12000),i=X*r/100*m/12;return jrProb(c,{ch:"c7",cat:"仕訳",q:`貸付金 ${yen(X)}円(年利${r}%・${m}か月)が返済され、利息とともに現金で受け取った。`,
  L:[["現金",X+i,K("AC",X,"*",r,"%","*",m,"/",12,"=","+",X,"=")]],R:[["貸付金",X],["受取利息",i,K("AC",X,"*",r,"%","*",m,"/",12,"=")]],decoy:DECOY3.concat(["支払利息"]),ex:`利息 ${yen(X)}×${r}%×${m}/12=${yen(i)}\n現金 ${yen(X)}+${yen(i)}=${yen(X+i)}`})},
function j3Adv(c){const S=c.M(20,90,1000),a=c.M(2,10,1000),rest=S-a;return jrProb(c,{ch:"c4",cat:"仕訳",q:`商品 ${yen(S)}円を売り上げ、以前受け取っていた内金 ${yen(a)}円を差し引き、残りは掛けとした。`,
  L:[["前受金",a],["売掛金",rest,K("AC",S,"-",a,"=")]],R:[["売上",S]],decoy:DECOY3,ex:`売掛金 ${yen(S)}−${yen(a)}=${yen(rest)}`})},
jrSimple(JR3,"c1",10,300,DECOY3)];
const JRG2=[
function j2Sec(c){const n=c.pick([100,200,500]),u=c.M(5,30,10),sp=u+c.M(1,8,10),S=n*sp,BV=n*u,g=S-BV;return jrProb(c,{ch:"k3",cat:"仕訳",q:`売買目的有価証券 ${n}株(帳簿価額 @${yen(u)}円)を @${yen(sp)}円で売却し、代金は後日受け取ることにした。`,
  L:[["未収入金",S,K("AC",n,"*",sp,"=")]],R:[["売買目的有価証券",BV,K("AC",n,"*",u,"=")],["有価証券売却益",g,K("AC",sp,"-",u,"=","*",n,"=")]],decoy:DECOY2,ex:`売価 ${n}×${yen(sp)}=${yen(S)}\n帳簿価額 ${n}×${yen(u)}=${yen(BV)}\n売却益 ${yen(g)}`})},
function j2Ret(c){const C=c.M(20,90,10000),D=c.M(5,8,C/10),v=c.M(1,9,1000),ls=C-D-v;return jrProb(c,{ch:"k4",cat:"仕訳",q:`備品(取得原価 ${yen(C)}円・減価償却累計額 ${yen(D)}円)を除却した。除却した備品の処分価値は ${yen(v)}円と見積もられた。`,
  L:[["備品減価償却累計額",D],["貯蔵品",v],["固定資産除却損",ls,K("AC",C,"-",D,"-",v,"=")]],R:[["備品",C]],decoy:DECOY2,ex:`除却損 ${yen(C)}−${yen(D)}−${yen(v)}=${yen(ls)}`})},
function j2Fx(c){const d=c.M(10,90,100),r=c.ri(105,150),y=d*r;return jrProb(c,{ch:"k7",cat:"仕訳",q:`商品 ${yen(d)}ドルを掛けで輸入した。取引日の為替相場は1ドル=${r}円。`,
  L:[["仕入",y,K("AC",d,"*",r,"=")]],R:[["買掛金",y,K("AC",d,"*",r,"=")]],decoy:DECOY2,ex:`${yen(d)}ドル×${r}円=${yen(y)}`})},
jrSimple(JR2,"k6",10,500,DECOY2)];
/* 精算表(単位:千円)。rows:[[科目,[試借,試貸,修借,修貸,損借,損貸,貸借,貸貸]]]、セルは数・""・{b:欄}・"‥"(省略) */
function wsProb(c,{ch,cat,title,notes,rows,blanks,ex,fold}){
  const lines=blanks.map((b,i)=>[b.lab,i]);
  return{ch,cat,ui:"ws",title,data:[],notes,rows,lines,blanks,ex,fold:fold||[c.ri(2,5),c.ri(3,7)]}}
const WS3=[
function w3Allow(c){const r=c.pick([2,3,5]),AR=c.M(20,90,10),B=c.M(1,9,1)*(r>2?2:1),n=c.pick([4,5,8,10]),C=c.M(10,60,n*10),D=C/n*c.ri(1,n-2),est=AR*r/100,add=est-B,dep=C/n;
  return wsProb(c,{ch:"c13",cat:"精算表",title:"精算表の空欄を埋めよう(単位:千円)。",notes:[`① 売掛金の${r}%を貸倒引当金とする(差額補充法)`,`② 備品は定額法・耐用年数${n}年・残存ゼロ`],
   rows:[["売掛金",[AR,"","","","","",AR,""]],["貸倒引当金",["",B,"",{b:0},"","","",{b:1}]],["備品",[C,"","","","","",C,""]],["減価償却累計額",["",D,"","‥","","","",{b:3}]],
     ["貸倒引当金繰入",["","","‥","","‥","","",""]],["減価償却費",["","",{b:2},"","‥","","",""]]],
   blanks:[{t:"num",ans:add,nt:0,lab:"貸倒引当金(修正・貸方)",g:K("AC",AR,"*",r,"%","-",B,"=")},{t:"num",ans:est,nt:0,lab:"貸倒引当金(B/S)",g:K("AC",AR,"*",r,"%")},
     {t:"num",ans:dep,nt:1,lab:"減価償却費(修正・借方)",g:K("AC",C,"/",n,"=")},{t:"num",ans:D+dep,nt:1,lab:"減価償却累計額(B/S)",g:K("AC",C,"/",n,"+",D,"=")}],
   ex:`繰入 ${AR}×${r}%−${B}=${add}\nB/S貸倒引当金 ${est}\n減価償却費 ${C}÷${n}=${dep}\nB/S累計額 ${D}+${dep}=${D+dep}`,chk:[est,add>0?1:.5]})},
function w3Cogs(c){const A=c.M(10,60,1),P=c.M(100,600,1),E=c.M(10,60,1),S=c.M(5,30,1),u=c.M(1,4,1),sales=Math.round((A+P-E)*c.pick([1.3,1.4,1.5]));
  return wsProb(c,{ch:"c13",cat:"精算表",title:"精算表の空欄を埋めよう(単位:千円)。",notes:[`① 期末商品棚卸高は ${E}千円(売上原価は仕入の行で計算)`,`② 消耗品の未使用分 ${u}千円を消耗品(資産)に振り替える`],
   rows:[["繰越商品",[A,"",E,{b:0},"","",{b:1},""]],["売上",["",sales,"","","",sales,"",""]],["仕入",[P,"",{b:2},E,{b:3},"","",""]],["消耗品費",[S,"","",u,{b:4},"","",""]],["消耗品",["","",u,"","","",u,""]]],
   blanks:[{t:"num",ans:A,nt:0,lab:"繰越商品(修正・貸方)",g:K("AC",A)},{t:"num",ans:E,nt:0,lab:"繰越商品(B/S)",g:K("AC",E)},{t:"num",ans:A,nt:0,lab:"仕入(修正・借方)",g:K("AC",A)},
     {t:"num",ans:A+P-E,nt:0,lab:"仕入(P/L)",g:K("AC",P,"+",A,"-",E,"=")},{t:"num",ans:S-u,nt:1,lab:"消耗品費(P/L)",g:K("AC",S,"-",u,"=")}],
   ex:`しーくり・くりしー:仕入の行に期首${A}を足し、期末${E}を引く\nP/L仕入 ${P}+${A}−${E}=${A+P-E}\n消耗品費 ${S}−${u}=${S-u}`,chk:[S>u&&Number.isInteger(sales)?1:.5]})}];
const WS2=[
function w2Inv(c){const p=c.M(5,30,1),Q=c.ri(20,60),q=Q-c.ri(1,6),n=p-c.M(1,4,1),A=c.M(50,300,1),P=c.M(500,2000,1),E=Q*p,gl=(Q-q)*p,vl=(p-n)*q,bs=n*q,cg=A+P-E;
  return wsProb(c,{ch:"k1",cat:"精算表",title:"精算表の空欄を埋めよう(単位:千円)。売上原価は「売上原価」の行で計算する。",
   notes:[`① 期末商品 帳簿${Q}個・実地${q}個、原価@${p}千円`,`② 正味売却価額は@${n}千円`],
   rows:[["繰越商品",[A,"","‥","‥","","",{b:3},""]],["仕入",[P,"","","‥","","","",""]],["売上原価",["","","‥","‥",{b:0},"","",""]],["棚卸減耗損",["","",{b:1},"","‥","","",""]],["商品評価損",["","",{b:2},"","‥","","",""]]],
   blanks:[{t:"num",ans:cg,nt:0,lab:"売上原価(P/L)",g:K("AC",A,"+",P,"-",E,"=")},{t:"num",ans:gl,nt:0,lab:"棚卸減耗損(修正・借方)",g:K("AC",Q,"-",q,"=","*",p,"=")},
     {t:"num",ans:vl,nt:1,lab:"商品評価損(修正・借方)",g:K("AC",p,"-",n,"=","*",q,"=")},{t:"num",ans:bs,nt:1,lab:"繰越商品(B/S)",g:K("AC",n,"*",q,"=")}],
   ex:`期末帳簿 ${Q}×${p}=${E}\n売上原価 ${A}+${P}−${E}=${cg}\n減耗 (${Q}−${q})×${p}=${gl}\n評価損 (${p}−${n})×${q}=${vl}\nB/S ${n}×${q}=${bs}`,chk:[n>0&&cg>0?1:.5]})}];
G3GENS.push(...JRG3,...WS3);Q3GENS.push(jrSimple(JR3,"c1",10,300,DECOY3));
G2GENS.push(...JRG2,...WS2);Q2GENS.push(jrSimple(JR2,"k6",10,500,DECOY2));



function genIndexL(key,i,n){const cyc=Math.floor(i/n),r=mulberry32(hashStr(key+":perm:"+cyc)),o=[];for(let k=0;k<n;k++)o.push(k);
  for(let k=n-1;k>0;k--){const j=Math.floor(r()*(k+1));[o[k],o[j]]=[o[j],o[k]]}return o[i%n]}

/* ===== チュートリアル対戦用:チュートリアルのロードでやったことだけで解ける問題 ===== */
const TUT_GENS=[
 function tutJr1(c){const a=c.M(2,9,1000);return jrProb(c,{ch:"c1",cat:"はじめての仕訳",q:`商品 ${yen(a)}円を仕入れ、代金は現金で支払った。`,L:[["仕入",a]],R:[["現金",a]],decoy:["売上","買掛金","売掛金","借入金"],ex:`(借)仕入 ${yen(a)} /(貸)現金 ${yen(a)} ロードでやったのと同じ形だよ`})},
 function tutMul(c){const u=c.M(2,9,100),n=c.pick([2,3,4,5]),t=u*n;return{quick:1,ch:"c1",cat:"かけ算",title:`商品 1個 ${yen(u)}円を ${n}個 仕入れた。仕入の金額は?`,data:[["1個の値段",u],["個数",n]],lines:[["仕入",0]],blanks:[{t:"num",ans:t,g:K("AC",u,"*",n,"=")}],ex:`${yen(u)}×${n}=${yen(t)}`}},
 function tutJr2(c){const a=c.M(3,9,1000);return jrProb(c,{ch:"c1",cat:"はじめての仕訳",q:`商品を ${yen(a)}円で売り、代金は現金で受け取った。`,L:[["現金",a]],R:[["売上",a]],decoy:["仕入","買掛金","売掛金","借入金"],ex:`現金(資産)が増えたので左。売上は右。(借)現金 ${yen(a)} /(貸)売上 ${yen(a)}`})},
 function tutSub(c){const a=c.M(5,9,1000),b=c.M(1,4,1000),t=a-b;return{quick:1,ch:"c1",cat:"ひき算",title:`売上が ${yen(a)}円、仕入が ${yen(b)}円。もうけ(売上−仕入)は?`,data:[["売上",a],["仕入",b]],lines:[["もうけ",0]],blanks:[{t:"num",ans:t,g:K("AC",a,"-",b,"=")}],ex:`${yen(a)}−${yen(b)}=${yen(t)}`}},
 function tutAdd(c){const a=c.M(1,5,1000),b=c.M(1,5,1000),t=a+b;return{quick:1,ch:"c1",cat:"たし算",title:`現金で ${yen(a)}円と ${yen(b)}円の商品を仕入れた。仕入は合計いくら?`,data:[["1回目",a],["2回目",b]],lines:[["仕入の合計",0]],blanks:[{t:"num",ans:t,g:K("AC",a,"+",b,"=")}],ex:`${yen(a)}+${yen(b)}=${yen(t)}`}}];
function pickGen(base,i){
  if(String(base).endsWith("#tut"))return TUT_GENS[i%TUT_GENS.length];
  if(base.startsWith("vs:")){const L=battleLists(base),q=i%2===0,list=q?L.quick:L.big;return list[genIndexL(base+(q?":q":":g"),Math.floor(i/2),list.length)]}
  if(base.includes("#")){const L=battleLists(base),list=L.big;return list[genIndexL(base+":g",i,list.length)]}
  return GENS[genIndex(base,i)];
}
/* 問題 i を作る(messyN>0 なら端数地獄版) */
function validP(p,c){
  if(!c.ok)return false;
  if((p.chk||[]).some(v=>!Number.isInteger(v)))return false;
  return p.blanks.every(b=>b.t!=="num"||(Number.isInteger(b.ans)&&isFinite(b.ans)));
}
function genIndex(base,i){
  const n=GENS.length,cyc=Math.floor(i/n),r=mulberry32(hashStr(base+":perm:"+cyc)),o=GENS.map((_,k)=>k);
  for(let k=n-1;k>0;k--){const j=Math.floor(r()*(k+1));[o[k],o[j]]=[o[j],o[k]]}
  return o[i%n];
}
function makeProblem(base,i,messyN){
  const gen=pickGen(base,i),seed=hashStr(base+":"+i);
  let p=null;
  if(!messyN){const c=ctx(seed,0,1);p=gen(c);if(!validP(p,c)){/* 念のため */for(let a=1;a<50;a++){const c2=ctx(hashStr(seed+":"+a),0,1);p=gen(c2);if(validP(p,c2))break}}}
  else{
    for(let a=0;a<6000;a++){const mu=a<2000?1:a<4000?10:100;const c=ctx(seed,hashStr(seed+":m"+messyN+":"+a),mu);const q=gen(c);if(validP(q,c)){p=q;p.messy=true;break}}
    if(!p)return null;
  }
  p.base=base;p.idx=i;p.messyN=messyN||0;p.judged=[];if(p.ui==="jr"){const f=p.blanks.findIndex(b=>!b.blk);p.active0=f<0?0:f}
  p.diff=p.quick?1:p.ui==="jr"?2:(p.hard||p.cat==="精算表"||hardGen(base,gen))?3:2;p.vals=p.blanks.map(()=>"");p.active=p.active0||0;
  return p;
}

/* ================= 保存・共通 ================= */
const KEY="bokibattle_v1";
let REC={ta:[],sa:[]};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)REC=s}catch(e){}
REC.ta=REC.ta||[];REC.sa=REC.sa||[];REC.win=REC.win||{cpu:0,cpuL:0,on:0,onL:0};
function saveRec(){try{localStorage.setItem(KEY,JSON.stringify(REC))}catch(e){}if(typeof cloudDirty==="function")cloudDirty()}
const $=s=>document.querySelector(s),app=$("#app");
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("on"),1800)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fmtT(ms){ms=Math.max(0,ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,d=Math.floor(ms/100)%10;return`${m}:${String(s).padStart(2,"0")}.${d}`}
function newCode(){return String(1000+Math.floor(Math.random()*9000))}
let CODE=newCode();
const TA_N=8,SA_MS=180000,PEN_MS=10000,MAXHP=40,HP0=30,AUTO_MS=45000;
const DRAIN=[.10,.15,.22,.32,.45,.65,.9];
const PHASE=["第1四半期","第2四半期","第3四半期","第4四半期","決算期末","延長戦","延長戦+"];
function rateAt(ms){return DRAIN[Math.min(DRAIN.length-1,Math.floor(ms/60000))]}
function phaseAt(ms){return Math.min(PHASE.length-1,Math.floor(ms/60000))}
function rankTA(ms){return ms<240000?"S":ms<420000?"A":ms<660000?"B":"C"}
function rankSA(p){return p>=1500?"S":p>=1000?"A":p>=500?"B":"C"}

/* ================= アイテム ================= */
const ITEMS={
  guide:{i:"🧮",n:"検算ガイド",self:true,d:"20秒間、今の問題の電卓の打ち方を1キーずつガイド"},
  shield:{i:"🛡️",n:"内部統制",self:true,d:"次に受けるおじゃまを1回ブロック"},
  messy:{i:"🔢",n:"端数地獄",d:"相手の今の問題の数字を細かくする(入力済みの正解は新しい数字に自動で直る)"},
  shuffle:{i:"🔀",n:"電卓シャッフル",d:"10秒間、相手の電卓の数字キーの並びをバラバラにする"},
  typo:{i:"✏️",n:"転記ミス",d:"相手の電卓に出ている数字の桁を、こっそり入れ替える"}
};
const ITEM_POOL=["guide","guide","shield","messy","messy","shuffle","shuffle","typo","typo"];
const MAX_ITEMS=3;
function dmgFor(chain){return Math.min(8,chain)}

/* ================= オンライン(room) ================= */
let ROOM=null;
/* ===== オンライン設定(GitHub Pages版)=====
   Supabase の Project URL と anon(public)キーを貼る。空ならオンライン対戦はオフ。 */
const SB_URL="https://nqgebtbmpxphwvxsokxj.supabase.co";
const SB_KEY="sb_publishable_Vo26lf2r6SPQHSfCUOqR8A_c2byTvlm";
function makeSbRoom(){
  /* presence = 部屋の出入り・準備OKだけ(Supabaseは1クライアント30秒に5回まで)。
     対戦中のHP・攻撃などは broadcast で送る。切れたら自動で入り直す。 */
  const client=sbClient();
  const myKey=Math.random().toString(36).slice(2,10)+Date.now().toString(36);
  return{join:(name)=>new Promise((res,rej)=>{
    let ch=null,pres={},fns=[],mfns=[],last=0,timer=null,left=false,done=false,lastPeers=[];
    let bq=null,bt=null,blast=0;
    const peers=()=>{const st=(ch&&ch.presenceState())||{};const out=[];
      for(const k in st){const arr=st[k]||[];const p=arr[arr.length-1]||{};const o={};for(const f in p)if(f!=="presence_ref")o[f]=p[f];
        out.push({peer:k,sameTab:k===myKey,isMe:k===myKey,presence:k===myKey?pres:o})}
      if(!out.some(p=>p.sameTab))out.push({peer:myKey,sameTab:true,isMe:true,presence:pres});return out};
    const emit=()=>{lastPeers=peers();fns.forEach(f=>{try{f({peers:lastPeers})}catch(e){}})};
    const flush=()=>{timer=null;last=Date.now();if(ch&&api.ok)Promise.resolve(ch.track(pres)).catch(()=>{})};
    const bflush=()=>{bt=null;blast=Date.now();if(ch&&api.ok&&bq){const m=bq;bq=null;Promise.resolve(ch.send({type:"broadcast",event:"g",payload:m})).catch(()=>{})}};
    const connect=()=>{
      if(left)return;
      const c=client.channel(name,{config:{presence:{key:myKey},broadcast:{self:false}}});ch=c;
      c.on("presence",{event:"sync"},()=>{if(ch===c)emit()});
      c.on("broadcast",{event:"g"},m=>{if(ch!==c)return;const p=m&&m.payload;if(!p||p.k===myKey)return;mfns.forEach(f=>{try{f(p)}catch(e){}})});
      c.subscribe((st,err)=>{
        if(ch!==c)return;
        if(st==="SUBSCRIBED"){api.ok=true;api.downAt=0;flush();if(!done){done=true;res(api)}}
        else if(st==="CHANNEL_ERROR"||st==="TIMED_OUT"||st==="CLOSED"){
          api.ok=false;if(!api.downAt)api.downAt=Date.now();
          if(!done){done=true;rej({code:st,msg:err&&(err.message||String(err))||""});return}
          if(left)return;
          setTimeout(()=>{if(left||ch!==c)return;try{client.removeChannel(c)}catch(e){}connect()},1500);
        }});
    };
    const api={ok:false,downAt:0,
      presence:async(patch)=>{pres=Object.assign({},pres,patch);for(const k in patch)if(patch[k]===null)delete pres[k];
        if(!timer)timer=setTimeout(flush,Math.max(0,1200-(Date.now()-last)))},
      send:(payload)=>{bq=Object.assign({k:myKey},payload);if(!bt)bt=setTimeout(bflush,Math.max(0,300-(Date.now()-blast)))},
      onPeers:(f)=>{fns.push(f);setTimeout(()=>f({peers:peers()}),0);return()=>{fns=fns.filter(x=>x!==f)}},
      onMsg:(f)=>{mfns.push(f);return()=>{mfns=mfns.filter(x=>x!==f)}},
      leave:async()=>{if(bq&&api.ok){clearTimeout(bt);bflush()}left=true;const c=ch;try{await c.untrack()}catch(e){}try{client.removeChannel(c)}catch(e){}}
    };
    connect();
    setTimeout(()=>{if(!done){done=true;rej({code:"timeout"})}},10000);
  })};
}

/* ================= Googleログイン+クラウド保存(Supabase) =================
   テーブル public.saves(user_id uuid PK, data jsonb, updated_at timestamptz) が必要 */
const CLOUD={ok:false,user:null,busy:false,last:0,timer:null,err:""};
function sbClient(){
  if(!SB_URL||!SB_KEY||!window.supabase)return null;
  if(!window._sbc)window._sbc=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"implicit"},realtime:{params:{eventsPerSecond:10}}});
  return window._sbc;
}
function cloudData(){const o={};for(const k in REC)if(!k.startsWith("_"))o[k]=REC[k];return o}
function cloudSummary(d){d=d||{};const xp=d.xp||0;let lv=1,need=60,x=xp;while(x>=need){x-=need;lv++;need=Math.round(need*1.15)}
  return`Lv.${lv} / 🪙${d.coins||0} / アイテム${Object.keys(d.inv||{}).length}種 / ${(d.win&&(d.win.cpu+d.win.on))||0}勝`}
async function cloudInit(){
  const sb=sbClient();if(!sb)return;CLOUD.ok=true;
  try{const{data}=await sb.auth.getSession();CLOUD.user=data&&data.session?data.session.user:null}catch(e){}
  if(CLOUD.user)cloudOnLogin();
  sb.auth.onAuthStateChange((ev,session)=>{const was=CLOUD.user;CLOUD.user=session?session.user:null;
    if(ev==="SIGNED_IN"&&(!was||was.id!==CLOUD.user.id))cloudOnLogin();
    if(ev==="SIGNED_OUT")cloudRefreshUI()});
  if(location.hash.includes("access_token"))history.replaceState(null,"",location.pathname+location.search);
}
async function cloudLogin(){const sb=sbClient();if(!sb)return;
  try{await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}})}catch(e){toast("ログインできなかった")}}
async function cloudLogout(){const sb=sbClient();if(!sb)return;try{await sb.auth.signOut()}catch(e){}CLOUD.user=null;REC._cloudUid="";toast("ログアウトした(この端末のデータは残るよ)");cloudRefreshUI()}
async function cloudFetch(){
  const sb=sbClient();const{data,error}=await sb.from("saves").select("data,updated_at").eq("user_id",CLOUD.user.id).maybeSingle();
  if(error)throw error;return data;
}
async function cloudPush(){
  const sb=sbClient();if(!sb||!CLOUD.user||CLOUD.busy)return;CLOUD.busy=true;
  try{const now=new Date().toISOString();
    const{error}=await sb.from("saves").upsert({user_id:CLOUD.user.id,data:cloudData(),updated_at:now});
    if(error)throw error;CLOUD.last=Date.now();CLOUD.err="";REC._cloudAt=now;try{localStorage.setItem(KEY,JSON.stringify(REC))}catch(e){}
  }catch(e){CLOUD.err=(e&&e.message)||"保存エラー"}
  CLOUD.busy=false;cloudRefreshUI();
}
function cloudDirty(){if(!CLOUD.user||REC._cloudPending)return;clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(cloudPush,3000)}
function applyCloud(d){
  const keep={_cloudUid:CLOUD.user.id};REC=Object.assign({},d,keep);
  REC.ta=REC.ta||[];REC.sa=REC.sa||[];REC.win=REC.win||{cpu:0,cpuL:0,on:0,onL:0};
  try{localStorage.setItem(KEY,JSON.stringify(REC))}catch(e){}gInit();
}
async function cloudOnLogin(){setTimeout(()=>{frSync().then(()=>{frPending();frInbox(true)})},2500);
  let row=null;
  try{row=await cloudFetch()}catch(e){CLOUD.err="データの読み込みに失敗:"+((e&&e.message)||"");cloudRefreshUI();toast("クラウドに接続できなかった");return}
  const uid=CLOUD.user.id;
  if(!row){REC._cloudUid=uid;await cloudPush();toast("☁️ この端末のデータをクラウドに保存した");return}
  if(REC._cloudUid===uid){
    // この端末は同じアカウントで同期済み → 新しい方を使う
    const remoteT=Date.parse(row.updated_at)||0,localT=Date.parse(REC._cloudAt||0)||0;
    if(remoteT>localT+1000){applyCloud(row.data);REC._cloudAt=row.updated_at;toast("☁️ クラウドの最新データを読み込んだ");navTo(NAV)}
    else cloudPush();
    return;
  }
  // はじめてこの端末でログイン → どちらを使うか選ぶ
  REC._cloudPending=true;
  const m=modal(`<h3>☁️ どっちのデータを使う?</h3>
    <div class="cchoice"><b>クラウドのデータ</b><small>${cloudSummary(row.data)}<br>最終保存 ${new Date(row.updated_at).toLocaleString("ja-JP")}</small><button class="big" id="cc_r">クラウドを使う</button></div>
    <div class="cchoice"><b>この端末のデータ</b><small>${cloudSummary(cloudData())}</small><button class="big sec" id="cc_l">この端末を使う(クラウドを上書き)</button></div>`);
  m.onclick=null;
  m.querySelector("#cc_r").onclick=()=>{REC._cloudPending=false;applyCloud(row.data);REC._cloudAt=row.updated_at;saveRec();m.remove();toast("☁️ クラウドのデータを読み込んだ");navTo(NAV)};
  m.querySelector("#cc_l").onclick=async()=>{REC._cloudPending=false;REC._cloudUid=uid;m.remove();await cloudPush();toast("☁️ この端末のデータで上書きした");navTo(NAV)};
}
function cloudCardHTML(){
  if(!CLOUD.ok)return"";
  const u=CLOUD.user;
  if(!u)return`<div class="cloud"><div class="cth">☁️ データ連携</div><small>Googleでログインすると、データ(コイン・ガチャ・記録・レベル)がクラウドに保存されて、別の端末でも続きから遊べるよ。</small><button class="gbtn" id="glogin"><span class="gg">G</span>Googleでログイン</button></div>`;
  const nm=(u.user_metadata&&(u.user_metadata.full_name||u.user_metadata.name))||u.email||"Googleアカウント";
  return`<div class="cloud on"><div class="cth">☁️ データ連携中</div><div class="cuser">${u.user_metadata&&u.user_metadata.avatar_url?`<img src="${esc(u.user_metadata.avatar_url)}" alt="">`:""}<div><b>${esc(nm)}</b><small>${esc(u.email||"")}</small></div></div>
   <small id="cstat">${CLOUD.err?`⚠️ ${esc(CLOUD.err)}`:CLOUD.busy?"保存中…":CLOUD.last?"最終保存 "+new Date(CLOUD.last).toLocaleTimeString("ja-JP"):"自動で保存されるよ"}</small>
   <div class="crow"><button class="sbtn" id="csave">今すぐ保存</button><button class="sbtn" id="cout">ログアウト</button></div></div>`;
}
function bindCloud(){
  const a=$("#glogin");if(a)a.onclick=cloudLogin;
  const s=$("#csave");if(s)s.onclick=()=>{cloudPush();toast("保存中…")};
  const o=$("#cout");if(o)o.onclick=cloudLogout;
}
function cloudRefreshUI(){
  const box=$("#cloudbox");if(box){box.innerHTML=cloudCardHTML();bindCloud()}
  const ci=$("#cico");if(ci)ci.textContent=CLOUD.user?(CLOUD.err?"⚠️":"☁️"):"";
  if(ONTITLE)titleCloud();
}

(async()=>{try{
  if(SB_URL&&SB_KEY&&window.supabase){ROOM=makeSbRoom();return}
  if(window.claude&&window.claude.use)ROOM=await window.claude.use("room");
}catch(e){ROOM=null}})();


/* ================= サウンド(Web Audioで合成。音声ファイルなし) ================= */
const SND={ctx:null,master:null,se:null,bgm:null};
function sndOn(k){return k==="se"?REC.se!==false:k==="voice"?REC.voice!==false:REC.bgm!==false}
/* ---- キャラボイス ---- */
const VX={luna:{p:.85,r:.92},gou:{p:.6,r:1.2},robo:{p:.2,r:.85},niya:{p:1.7,r:1.3},yone:{p:1.25,r:.78},pon:{p:.75,r:1.05}};
let _vjp=null,_vok=false;
function vSyn(){return window.speechSynthesis&&window.SpeechSynthesisUtterance?window.speechSynthesis:null}
function vPick(){const S=vSyn();if(!S)return null;const vs=S.getVoices()||[];_vjp=vs.find(v=>/^ja/i.test(v.lang)&&/Kyoko|O-ren|Google|Nanami|Haruka/i.test(v.name))||vs.find(v=>/^ja/i.test(v.lang))||null;return _vjp}
function vInit(){return;const S=vSyn();if(!S||_vok)return;_vok=true;try{vPick();S.onvoiceschanged=vPick;const u=new SpeechSynthesisUtterance(" ");u.volume=0;u.lang="ja-JP";S.speak(u)}catch(e){}}
/* しゃべらず「ポポポ…」の声っぽい効果音で話す(どうぶつの森風)。セリフの母音に合わせて音色が変わる */
const BAB={yone:{f:310,d:.095,w:"triangle",vib:.06,dec:.1},niya:{f:540,d:.062,w:"square",vib:0,dec:-.05,jit:.12},pon:{f:250,d:.085,w:"triangle",vib:.02,dec:.06},
  robo:{f:190,d:.072,w:"square",vib:0,dec:0,jit:0,mono:1},luna:{f:430,d:.12,w:"sine",vib:.015,dec:.22,g:2.4},gou:{f:135,d:.09,w:"sawtooth",vib:.03,dec:.08,g:.55}};
const VOW={a:"あかさたなはまやらわがざだばぱぁゃ",i:"いきしちにひみりぎじぢびぴぃ",u:"うくすつぬふむゆるぐずづぶぷぅゅゔ",e:"えけせてねへめれげぜでべぺぇ",o:"おこそとのほもよろをごぞどぼぽぉょ"};
const FORM={a:[800,1200],i:[320,2300],u:[350,1300],e:[520,1900],o:[460,850],n:[260,1000]};
function babParse(t){const out=[];t=String(t).replace(/<[^>]+>/g,"");
  for(const ch0 of t){let ch=ch0;const cc=ch.charCodeAt(0);if(cc>=0x30a1&&cc<=0x30f6)ch=String.fromCharCode(cc-0x60);
    if(/[、。,.…・\s]/.test(ch)){out.push({p:1});continue}
    if(/[!!]/.test(ch)){if(out.length)out[out.length-1].ex=1;continue}
    if(/[??]/.test(ch)){if(out.length)out[out.length-1].q=1;continue}
    if(/[wwW草]/.test(ch)){out.push({v:"a",laugh:1});continue}
    if(ch==="ー"||ch==="〜"||ch==="~"){if(out.length&&!out[out.length-1].p)out[out.length-1].long=1;continue}
    if("ゃゅょぁぃぅぇぉ".includes(ch)&&out.length&&!out[out.length-1].p){out[out.length-1].v=ch==="ゃ"||ch==="ぁ"?"a":ch==="ゅ"||ch==="ぅ"?"u":ch==="ょ"||ch==="ぉ"?"o":ch==="ぃ"?"i":"e";continue}
    if(ch==="っ"){out.push({p:.5});continue}
    if(ch==="ん"){out.push({v:"n"});continue}
    let v=null;for(const k in VOW)if(VOW[k].includes(ch)){v=k;break}
    if(!v){if(/[0-9a-zA-Z0-9]/.test(ch))v="aiueo"[ch.charCodeAt(0)%5];else if(cc>=0x4e00){v="aiueo"[cc%5];out.push({v:"aiueo"[(cc>>3)%5]})}else continue}
    out.push({v})}
  return out.slice(0,70)}
let _babG=null;
function vSay(ch,text){
  if(!sndOn("voice")||!SND.ctx)return;
  try{const c=SND.ctx,P=BAB[ch]||{f:360,d:.08,w:"triangle",vib:.03,dec:.08};
    if(_babG){try{_babG.gain.setTargetAtTime(0,c.currentTime,.02)}catch(e){}}
    const G0=c.createGain();G0.gain.value=1.1*(P.g||1);G0.connect(SND.master||c.destination);_babG=G0;
    const seq=babParse(text);let t=c.currentTime+.03,i=0;const N=seq.filter(x=>!x.p).length||1;
    for(const s of seq){
      if(s.p){t+=P.d*1.6*s.p;continue}
      const k=i/N,h=((i*7919+(text.length*31))%97)/97-.5;
      let f=P.f*(1-(P.dec||0)*k)*(P.mono?1:1+h*(P.jit||.08))*(1+(P.vib||0)*Math.sin(i*1.7));
      if(s.ex)f*=1.28;if(s.laugh)f*=1.35+.1*(i%2);
      const d=P.d*(s.long?1.9:1)*(s.laugh?.7:1)*(s.ex?1.25:1);
      const o=c.createOscillator();o.type=P.w;o.frequency.setValueAtTime(f,t);
      if(s.q)o.frequency.exponentialRampToValueAtTime(f*1.5,t+d);else if(s.ex)o.frequency.exponentialRampToValueAtTime(f*.85,t+d);
      if(P.vib)o.frequency.setTargetAtTime(f*(1+P.vib*.5),t+d*.4,d*.3);
      const fm=FORM[s.v]||FORM.a,env=c.createGain(),mix=c.createGain();mix.gain.value=1;
      [[fm[0],5,.9],[fm[1],7,.55]].forEach(([fq,q,g])=>{const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=fq*(P.mono?1:1+(P.f-360)/2000);bp.Q.value=q;const gg=c.createGain();gg.gain.value=g;o.connect(bp);bp.connect(gg);gg.connect(env)});
      const dir=c.createGain();dir.gain.value=P.w==="sine"?.5:.12;o.connect(dir);dir.connect(env);
      env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(P.w==="square"?.18:.32,t+.012);env.gain.setValueAtTime(P.w==="square"?.18:.32,t+d*.55);env.gain.exponentialRampToValueAtTime(.0001,t+d*.95);
      env.connect(G0);o.start(t);o.stop(t+d);t+=d*(s.laugh?1.05:1.12);i++}
  }catch(e){}
}
function sndVol(){return typeof REC.vol==="number"?REC.vol:0.7}
function audioInit(){
  vInit();
  try{
    if(!SND.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      SND.ctx=new AC();SND.master=SND.ctx.createGain();SND.master.gain.value=sndVol();SND.master.connect(SND.ctx.destination);
      SND.se=SND.ctx.createGain();SND.se.gain.value=sndOn("se")?1:0;SND.se.connect(SND.master);
      SND.bgm=SND.ctx.createGain();SND.bgm.gain.value=sndOn("bgm")?0.55:0;SND.bgm.connect(SND.master)}
    if(SND.ctx.state==="suspended")SND.ctx.resume();
  }catch(e){}
}
["pointerdown","keydown","touchstart"].forEach(t=>document.addEventListener(t,audioInit,{capture:true,passive:true}));
function sndApply(){if(!SND.ctx)return;SND.master.gain.value=sndVol();SND.se.gain.value=sndOn("se")?1:0;SND.bgm.gain.value=sndOn("bgm")?0.55:0}
function tone(f,d,type,v,at,slide,dest){
  const c=SND.ctx;if(!c)return;const t=(at||c.currentTime);
  const o=c.createOscillator(),g=c.createGain();o.type=type||"square";o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.15,t+.008);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(dest||SND.se);o.start(t);o.stop(t+d+.02);
}
let NOISE=null;
function noise(d,v,fq,at,dest,type){
  const c=SND.ctx;if(!c)return;const t=at||c.currentTime;
  if(!NOISE){NOISE=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=NOISE.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=c.createBufferSource();s.buffer=NOISE;const f=c.createBiquadFilter();f.type=type||"highpass";f.frequency.value=fq||3000;
  const g=c.createGain();g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  s.connect(f);f.connect(g);g.connect(dest||SND.se);s.start(t);s.stop(t+d+.02);
}
const PENTA=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36];
const SE={
  key(k){if(!SND.ctx)return;if(k==="IN"){tone(880,.06,"square",.08);tone(1320,.08,"square",.07,SND.ctx.currentTime+.05)}
    else if(k==="AC"||k==="C")tone(420,.05,"square",.06);else{tone(1900,.025,"square",.035);noise(.02,.03,6000)}},
  ok(n){if(!SND.ctx)return;const t=SND.ctx.currentTime,b=523.25*Math.pow(2,PENTA[Math.min(n-1,15)]/12);
    tone(b,.09,"square",.11,t);tone(b*1.5,.14,"square",.1,t+.07);if(n>=3)tone(b*2,.18,"triangle",.09,t+.14)},
  ng(){if(!SND.ctx)return;tone(196,.22,"sawtooth",.12,0,110);tone(185,.22,"square",.05)},
  heal(){if(!SND.ctx)return;const t=SND.ctx.currentTime;[1047,1319,1568].forEach((f,i)=>tone(f,.12,"triangle",.06,t+i*.04))},
  atk(){if(!SND.ctx)return;noise(.45,.25,400,0,null,"bandpass");tone(110,.35,"sawtooth",.18,0,55);tone(880,.3,"square",.06,0,1760)},
  hit(){if(!SND.ctx)return;tone(90,.3,"sine",.35,0,40);noise(.2,.22,1200,0,null,"lowpass")},
  item(){if(!SND.ctx)return;const t=SND.ctx.currentTime;[1568,2093,2637].forEach((f,i)=>tone(f,.1,"square",.06,t+i*.06))},
  use(){if(!SND.ctx)return;tone(440,.25,"square",.08,0,1760)},
  block(){if(!SND.ctx)return;tone(2400,.08,"square",.06);tone(1200,.2,"triangle",.1,SND.ctx.currentTime+.05)},
  phase(){if(!SND.ctx)return;const t=SND.ctx.currentTime;for(let i=0;i<4;i++)tone(i%2?740:988,.12,"square",.08,t+i*.14)},
  count(n){if(!SND.ctx)return;n?tone(660,.12,"square",.1):tone(1320,.3,"square",.12)},
  win(){if(!SND.ctx)return;const t=SND.ctx.currentTime;[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i===5?.5:.14,"square",.1,t+i*.12))},
  lose(){if(!SND.ctx)return;const t=SND.ctx.currentTime;[392,370,349,262].forEach((f,i)=>tone(f,i===3?.6:.22,"triangle",.12,t+i*.22))},
  clear(){if(!SND.ctx)return;const t=SND.ctx.currentTime;[784,988,1175,1568].forEach((f,i)=>tone(f,.16,"square",.09,t+i*.09))},
  egg(){if(!SND.ctx)return;const t=SND.ctx.currentTime;[1047,1319,1568,2093,1568].forEach((f,i)=>tone(f,.09,"square",.07,t+i*.09))},
  skip(){if(!SND.ctx)return;tone(660,.12,"square",.06,0,330)}
};
function se(name,arg){try{if(sndOn("se")&&SE[name])SE[name](arg)}catch(e){}}

/* --- BGM:小さなステップシーケンサー(対戦は四半期ごとにテンポアップ) --- */
const BGM={on:false,kind:"",step:0,next:0,timer:null,bpm:120,danger:false};
const N=(s)=>440*Math.pow(2,(s-69)/12);
const SONGS={
  vs:{bpm:124,bass:[45,45,41,41,48,48,43,43],chords:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],lead:[76,0,74,72,0,69,72,0,74,0,72,69,67,0,69,0]},
  solo:{bpm:108,bass:[48,48,45,45,41,41,43,43],chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],lead:[72,0,0,74,76,0,74,0,72,0,69,0,67,0,0,0]}
};
function bgmStart(kind){BGM.kind=kind;BGM.on=true;BGM.step=0;BGM.bpm=SONGS[kind].bpm;BGM.danger=false;if(!SND.ctx)return;BGM.next=SND.ctx.currentTime+.1;
  if(BGM.timer)clearInterval(BGM.timer);BGM.timer=setInterval(bgmSched,25)}
function bgmStop(){BGM.on=false;if(BGM.timer)clearInterval(BGM.timer);BGM.timer=null}
function bgmTempo(phase){if(BGM.kind==="vs")BGM.bpm=SONGS.vs.bpm+phase*10}
function bgmSched(){
  if(!BGM.on||!SND.ctx){return}
  const c=SND.ctx,S=SONGS[BGM.kind],d=SND.bgm,sp=60/BGM.bpm/4;
  if(BGM.next<c.currentTime-.5)BGM.next=c.currentTime+.05;
  while(BGM.next<c.currentTime+.12){
    const st=BGM.step,t=BGM.next,bar=Math.floor(st/16)%4,s16=st%16;
    if(s16%2===0)tone(N(S.bass[(bar*2+(s16>=8?1:0))%8]-12),sp*1.8,"triangle",.22,t,0,d);
    if(s16%4===0){tone(150,.12,"sine",.35,t,45,d)}
    if(s16%4===2||(BGM.danger&&s16%2===1))noise(.04,BGM.danger?.07:.05,7000,t,d);
    const ch=S.chords[bar],ar=ch[[0,1,2,1][s16%4]]+(s16>=8?12:0);
    if(BGM.kind==="vs"||s16%2===0)tone(N(ar),sp*.9,"square",.035,t,0,d);
    const l=S.lead[s16];if(l&&(bar%2===1||BGM.danger))tone(N(l+(BGM.danger?12:0)),sp*1.6,"square",.045,t,0,d);
    BGM.step++;BGM.next+=sp;
  }
}


/* ================= 電卓ガチャ ================= */
const RAR={N:{p:60,c:"#9aa3b5",pt:5,cost:30},R:{p:28,c:"#4da3ff",pt:15,cost:80},SR:{p:10,c:"#ffd23f",pt:40,cost:250},UR:{p:2,c:"#ff6ec7",pt:120,cost:800}};
const GITEMS=[
 {id:"mint",r:"N",t:"skin",n:"ミント",d:"さわやかな薄緑"},
 {id:"sakura",r:"N",t:"skin",n:"さくら",d:"やさしいピンク"},
 {id:"night",r:"N",t:"skin",n:"ミッドナイト",d:"夜の紺色"},
 {id:"lemon",r:"N",t:"skin",n:"レモン",d:"元気なイエロー"},
 {id:"classic",r:"N",t:"skin",n:"クラシック",d:"昔ながらのグレー"},
 {id:"lav",r:"N",t:"skin",n:"ラベンダー",d:"落ち着いた紫"},
 {id:"wood",r:"R",t:"skin",n:"木目",d:"あたたかい木のボディ"},
 {id:"clear",r:"R",t:"skin",n:"スケルトン",d:"中が透けて見える"},
 {id:"metal",r:"R",t:"skin",n:"メタリック",d:"ひんやり金属"},
 {id:"washi",r:"R",t:"skin",n:"和紙",d:"和の質感"},
 {id:"marble",r:"R",t:"skin",n:"大理石",d:"高級感のある白"},
 {id:"denim",r:"R",t:"skin",n:"デニム",d:"ジーンズ生地"},
 {id:"neon",r:"SR",t:"skin",n:"ネオン",d:"キーが光る夜の電卓"},
 {id:"ripple",r:"SR",t:"fx",n:"波紋キー",d:"押したキーから光の波紋"},
 {id:"dot",r:"SR",t:"fx",n:"ドット液晶",d:"液晶がレトロなドット文字に"},
 {id:"bounce",r:"SR",t:"fx",n:"ぴょんぴょん",d:"正解すると電卓が跳ねる"},
 {id:"shock",r:"SR",t:"fx",n:"スーパー波紋",d:"押すと⭕の波紋が広がって、まわりのキーが衝撃波で揺れる"},
 {id:"real",r:"SR",t:"fx",n:"本物?",d:"キーに本物みたいな立体感。押すとカチッと沈む"},
 {id:"slot",r:"SR",t:"fx",n:"スロット",d:"液晶の数字がスロットのリールに。7は🎰の赤い7"},
 {id:"shibui",r:"UR",t:"skin",n:"渋い電卓",d:"漆黒のボディに、数字はすべて筆で書いた漢数字"},
 {id:"rainbow",r:"UR",t:"skin",n:"レインボー!",d:"連鎖するたびに電卓の色が変わる。7連鎖で虹色に!"},
 {id:"s_xylo",r:"SR",t:"snd",n:"木琴サウンド",d:"キーごとに木琴の音階"},
 {id:"s_type",r:"SR",t:"snd",n:"タイプライター",d:"カシャッと打鍵音"},
 {id:"s_8bit",r:"SR",t:"snd",n:"8bitサウンド",d:"ピコピコゲーム音"},
 {id:"s_piano",r:"SR",t:"snd",n:"ピアノサウンド",d:"数字ごとにピアノの音"},
 {id:"gold",r:"UR",t:"skin",n:"黄金の電卓",d:"全身ゴールド。キーがきらめく"},
 {id:"cosmos",r:"UR",t:"skin",n:"宇宙の電卓",d:"星空のボディ。連鎖でオーラ"},
 {id:"c_luna",r:"UR",t:"skin",n:"ルナの電卓",d:"2連鎖からルナが登場。ダウナーに実況する",ch:"luna"},
 {id:"c_gou",r:"UR",t:"skin",n:"ゴウの電卓",d:"2連鎖からゴウが登場。全力で応援してくる",ch:"gou"},
 {id:"c_robo",r:"UR",t:"skin",n:"カンジョー2号の電卓",d:"2連鎖からカンジョー2号が登場。冷静に分析",ch:"robo"},
 {id:"c_niya",r:"UR",t:"skin",n:"ニヤ豆の電卓",d:"2連鎖からニヤ豆が登場。煽ってくる",ch:"niya"},
 {id:"c_yone",r:"UR",t:"skin",n:"ヨネばあちゃんの電卓",d:"2連鎖からヨネばあちゃんが登場。なんでも勉強になる",ch:"yone"},
 {id:"c_pon",r:"UR",t:"skin",n:"ポン吉の電卓",d:"2連鎖からポン吉が登場。商売っ気たっぷり",ch:"pon"}
];
/* ---- キャラ電卓:連鎖カットイン ---- [連鎖数以上, 表情, セリフ] */
const CHCUT={
  luna:{col:"#b49cff",lines:[[2,"jito","…まあ、合ってるね"],[3,"jito","ふーん。続くじゃん"],[4,"tere","…やるじゃん"],[5,"odoroki","え、まだ続くの…?"],[7,"nemui","…あ、まだやってたんだ。ふぁ…"],[10,"taoreru","むり…見てるだけで疲れた"]],brk:["nemui","はい終了。…ねむ"]},
  gou:{col:"#ff7a4d",lines:[[2,"nekketsu","いいぞォ!!"],[3,"kintore","その調子だ!筋肉が喜んでる!"],[4,"doya","見たか!これが連鎖の力だ!"],[5,"kanrui","うおお…最高だ…!!"],[7,"katsu","伝説の始まりだァァ!!"],[10,"kanrui","師匠と呼ばせてくれェ!!"]],brk:["naki","ドンマイ!次でまた積み上げろ!"]},
  robo:{col:"#6fb6ff",lines:[[2,"seikai","セイカイ ヲ カクニン"],[3,"tsujo","レンサ ケイゾク チュウ"],[4,"doya","ケイサン セイド 100%"],[5,"odoroki","ソウテイガイ ノ ケイサンリョク"],[7,"doya","…ショウサン ニ アタイ シマス"],[10,"bug","エラー:スゴスギテ ショリ デキマセン"]],brk:["error","レンサ チュウダン… シュウセイ ヲ ススメマス"]},
  yone:{col:"#e07aa8",lines:[[2,"nikkori2","あらまぁ、合ってるねぇ"],[3,"yorokobi","あらまぁ、勉強になるねぇ"],[4,"bikkuri","あらまぁ!まだ続くのかい"],[5,"manzoku","おばあちゃん、鼻が高いよ"],[7,"okashi2","ごほうびにお菓子をあげようねぇ"],[10,"yorokobi","レシートの缶より長い連鎖だねぇ"]],brk:["konwaku2","あらまぁ…これも勉強になるねぇ"]},
  pon:{col:"#e0a040",lines:[[2,"egao","ほっほっ、やるポン"],[3,"takuramu","その計算力、ウチで雇いたいポン"],[4,"bikkuri","ちょ、ちょっと待つポン!"],[5,"egao","連鎖は複利で増えるポン〜"],[7,"takuramu","手数料に連鎖を半分もらうポン"],[10,"naki","まいったポン…値切れないポン"]],brk:["konwaku","ほな損切りポン"]},
  niya:{col:"#b6d84a",lines:[[2,"nichaa","は?まぐれ乙w"],[3,"aseri","ちょ、待てよw"],[4,"konwaku","え、電卓壊れてない?"],[5,"kusa","草。いや草も生えんわ"],[7,"gyakugire","チートだろ!通報したわ!"],[10,"naki","…強すぎワロタ(震え声)"]],brk:["www","www 知ってた"]}
};
function chOfSkin(id){const it=GI[id||""];return it&&it.ch||""}
function chCutImg(ch,face){if(typeof CUTS!=="undefined"&&CUTS[ch+"_"+face])return CUTS[ch+"_"+face];if(typeof AVS==="undefined")return"";const k=AVS[ch+"_"+face]||AVS[ch+"_main"];return k?k[1]:""}
let _cutT=0;
function chainCut(n,brk){
  const ch=chOfSkin(REC.eq&&REC.eq.skin);if(!ch||!CHCUT[ch])return;
  const d=CHCUT[ch];let face,line;
  if(brk){[face,line]=d.brk}else{if(n<2)return;const L=d.lines.filter(l=>n>=l[0]).pop();face=L[1];line=L[2]}
  let el=document.querySelector("#chcut");
  if(!el){el=document.createElement("div");el.id="chcut";el.innerHTML=`<div class="cci"><img alt=""></div><div class="ccb"></div>`;document.body.appendChild(el)}
  const cr=$("#calc")&&$("#calc").getBoundingClientRect();
  if(cr&&cr.height){el.style.top=Math.max(70,cr.top-(n>=7?150:130))+"px";el.style.right=Math.max(-8,innerWidth-cr.right-8)+"px"}
  el.style.setProperty("--cc",d.col);el.querySelector("img").src=chCutImg(ch,face);el.querySelector(".cci").classList.toggle("spr",!!(typeof CUTS!=="undefined"&&CUTS[ch+"_"+face]));
  el.querySelector(".ccb").innerHTML=(brk?"":`<b>${n}連鎖!</b>`)+esc(line);
  vSay(ch,brk?line:(n>=4?n+"れんさ!":"")+line);
  el.className=(brk?"cc-brk ":"")+(n>=7?"cc-big ":n>=4?"cc-mid ":"");void el.offsetWidth;el.classList.add("cc-on");
  clearTimeout(_cutT);_cutT=setTimeout(()=>{el.classList.remove("cc-on")},brk?1400:1700);
}
function chSkinVars(){if(typeof AVS==="undefined")return;const r=document.documentElement.style;Object.keys(CHCUT).forEach(c=>{const u=chCutImg(c,"main");if(u)r.setProperty("--ch-"+c,`url("${u}")`)})}
const GI=Object.fromEntries(GITEMS.map(x=>[x.id,x]));
const TLAB={skin:"スキン",fx:"演出",snd:"キー音"};
function gInit(){
  if(typeof REC.coins!=="number")REC.coins=500;
  REC.inv=REC.inv||{};REC.parts=REC.parts||0;REC.tix=REC.tix||0;REC.urt=REC.urt||0;REC.nb=REC.nb||{n:0,last:""};REC.pity=REC.pity||0;REC.eq=REC.eq||{skin:"",fx:"",snd:""};
  const d=new Date().toDateString();if(REC.daily!==d){REC.daily=d;REC.coins+=100;REC._dailyNew=true}
  saveRec();
}
function addCoins(n){REC.coins=(REC.coins||0)+n;saveRec();return n}
function rollRar(minSR){
  if(REC.pity>=49)return"UR";
  let x=Math.random()*100;
  if(minSR){const s=RAR.SR.p+RAR.UR.p;x=Math.random()*s;return x<RAR.UR.p?"UR":"SR"}
  for(const r of["UR","SR","R","N"]){if(x<RAR[r].p)return r;x-=RAR[r].p}return"N";
}
function pull(n,pay){
  if(pay==="ur"){
    if(REC.urt<1){toast("UR確定チケットがないよ");return null}
    REC.urt--;const pool=GITEMS.filter(g=>g.r==="UR"),it=pool[Math.floor(Math.random()*pool.length)];
    const dup=(REC.inv[it.id]||0)>0;REC.inv[it.id]=(REC.inv[it.id]||0)+1;if(dup)REC.parts+=RAR.UR.pt;REC.pity=0;
    saveRec();return[{...it,dup}];
  }
  if(pay==="tix"){if(REC.tix<n){toast("ガチャチケットが足りないよ");return null}REC.tix-=n}
  else{const cost=n===10?900:100;if(REC.coins<cost){toast("コインが足りないよ");return null}REC.coins-=cost}
  const out=[];
  for(let i=0;i<n;i++){
    let r=rollRar(n===10&&i===9&&!out.some(o=>o.r==="SR"||o.r==="UR"));
    REC.pity=r==="UR"?0:REC.pity+1;
    const pool=GITEMS.filter(g=>g.r===r),it=pool[Math.floor(Math.random()*pool.length)];
    const dup=(REC.inv[it.id]||0)>0;REC.inv[it.id]=(REC.inv[it.id]||0)+1;
    if(dup)REC.parts+=RAR[r].pt;
    out.push({...it,dup});
  }
  saveRec();return out;
}
function equipClass(){const e=REC.eq||{};if(e.skin==="shibui")kanjiFont();return(e.skin?" sk-"+e.skin:"")+(e.fx?" fx-"+e.fx:"")}
/* ---- 新しい電卓の演出 ---- */
const KJ="〇一二三四五六七八九";const toKJ=t=>String(t).replace(/[0-9]/g,d=>KJ[+d]);
function kanjiFont(){if(document.getElementById("kjfont"))return;const l=document.createElement("link");l.id="kjfont";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Yuji+Boku&display=swap";document.head.appendChild(l)}
function eqSkin(){return(REC.eq||{}).skin||""}function eqFx(){return(REC.eq||{}).fx||""}
function curStreak(){if(typeof G!=="undefined"&&G&&G.running&&!G.ended)return G.streak||0;if(typeof RD!=="undefined"&&RD)return RD.combo||0;return 0}
function rainbowPaint(){const c=$("#calc");if(!c||eqSkin()!=="rainbow")return;const n=curStreak();c.style.setProperty("--rbh",(n*47+200)%360);
  const was=c.classList.contains("rb7");c.classList.toggle("rb7",n>=7);if(n>=7&&!was){c.classList.remove("rbpop");void c.offsetWidth;c.classList.add("rbpop")}}
function shockFx(btn){const box=btn.closest(".calc");if(!box)return;const b=btn.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
  const w=document.createElement("div");w.className="shockw";w.style.left=cx+"px";w.style.top=cy+"px";document.body.appendChild(w);setTimeout(()=>w.remove(),600);
  box.querySelectorAll(".ck").forEach(k=>{if(k===btn)return;const r=k.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,d=Math.hypot(dx,dy);if(d>170)return;
    k.style.setProperty("--sx",(dx/d*6).toFixed(1)+"px");k.style.setProperty("--sy",(dy/d*6).toFixed(1)+"px");k.style.animationDelay=(d/900).toFixed(2)+"s";k.classList.remove("shk2");void k.offsetWidth;k.classList.add("shk2")})}

/* --- ミニ電卓プレビュー --- */
function miniCalc(id){
  const it=GI[id]||{};const sk=it.t==="skin"?id:"";
  return`<div class="mini calc th-std ${sk?"sk-"+sk:""} ${id==="dot"?"fx-dot":""}"><div class="cdisp"><div class="cnum mono">${it.t==="snd"?"♪♪♪":"1,379"}</div></div>
   <div class="mk">${["7","8","9","4","5","6","1","2","3"].map(k=>`<span class="ck">${k}</span>`).join("")}<span class="ck op">+</span><span class="ck clr">AC</span><span class="ck in">入</span></div></div>`;
}

/* --- ガチャ画面 --- */
let gTab="gacha";
function gachaScreen(tab){
  stopTimer();stopCpu();bgmStop();gInit();if(tab)gTab=tab;
  const owned=GITEMS.filter(g=>REC.inv[g.id]).length;
  app.innerHTML=shell(gTab,`<div class="title gacha">
   <div class="gtabs"><button data-t="gacha" class="${gTab==="gacha"?"on":""}">🎰 ガチャ</button><button data-t="col" class="${gTab==="col"?"on":""}">🧰 コレクション ${owned}/${GITEMS.length}</button></div>
   <div id="gbody"></div></div>`);bindShell();
  app.querySelectorAll(".gtabs button").forEach(b=>b.onclick=()=>{gachaScreen(b.dataset.t)});
  gTab==="gacha"?drawGacha():drawCol();
  window.scrollTo(0,0);
}
function drawGacha(){
  const left=50-REC.pity;
  $("#gbody").innerHTML=`
   <div class="machine" id="mach">
    <div class="dome">${Array.from({length:14},(_,i)=>`<i style="--x:${(i*37)%86+4}%;--y:${(i*53)%60+30}%;--c:${["#ff5d6c","#4da3ff","#ffd23f","#39ff9a","#ff6ec7","#b06cff"][i%6]}"></i>`).join("")}</div>
    <div class="mbody"><div class="slot2"></div><div class="handle" id="hdl"></div><div class="mname">電卓ガチャ</div></div>
   </div>
   <div class="pbtns"><button class="big" id="p1">1回 🪙100</button><button class="big gold" id="p10">10連 🪙900<small>SR以上1つ確定</small></button></div>
   ${REC.tix>0||REC.urt>0?`<div class="pbtns tixb">${REC.urt>0?`<button class="big ur" id="pur">🌟 UR確定ガチャ<small>チケット ×${REC.urt}</small></button>`:""}${REC.tix>=10?`<button class="big" id="pt10">🎟️ 10連(チケット10枚)<small>のこり ${REC.tix}枚 ・ SR以上1つ確定</small></button>`:REC.tix>0?`<button class="big" id="pt1">🎟️ 1回(チケット1枚)<small>のこり ${REC.tix}枚</small></button>`:""}</div>`:""}
   <div class="pity">URが出るまで 最大あと <b>${left}</b> 回(50回で確定)</div>
   <div class="rates">${Object.entries(RAR).map(([r,v])=>`<span style="color:${v.c}">${r} ${v.p}%</span>`).join("")}</div>
   <div class="earn"><b>🪙 コインのもらい方</b><br>毎日はじめて開く +100 / 初心者ログボ(7日間)/ CPUに勝つ +30〜60 / オンラインで勝つ +60 / タイムアタック・スコアアタックを完走 +20〜(ランクでボーナス)<br>かぶったアイテムは「パーツ」になる。パーツでほしいアイテムと交換できるよ(コレクション画面)。</div>`;
  $("#p1").onclick=()=>doPull(1);$("#p10").onclick=()=>doPull(10);
  const t10=$("#pt10"),t1=$("#pt1"),tu=$("#pur");if(t10)t10.onclick=()=>doPull(10,"tix");if(t1)t1.onclick=()=>doPull(1,"tix");if(tu)tu.onclick=()=>doPull(1,"ur");
}
function drawCol(){
  const e=REC.eq;
  const sec=t=>`<h3 class="h3">${TLAB[t]}<button class="unq" data-t="${t}">${e[t]?"はずす":"なし(標準)"}</button></h3><div class="cgrid">${GITEMS.filter(g=>g.t===t).map(g=>{const have=REC.inv[g.id]||0,on=e[t]===g.id;
    return`<div class="citem ${have?"":"lock"} ${on?"on":""}" style="--rc:${RAR[g.r].c}"><div class="rr">${g.r}</div>${miniCalc(g.id)}<b>${g.n}</b><small>${g.d}</small>
      ${have?`<button class="eqb" data-id="${g.id}">${on?"✓ 装備中":"装備する"}</button><span class="cnt">×${have}</span>`:`<button class="exb" data-id="${g.id}">🔩${RAR[g.r].cost}で交換</button>`}${t==="skin"?`<button class="dmb" data-id="${g.id}">▶ 連鎖をためす</button>`:""}</div>`}).join("")}</div>`;
  $("#gbody").innerHTML=`<div class="ptip">🔩 パーツ:<b>${REC.parts}</b>(かぶりで N+5 / R+15 / SR+40 / UR+120)</div>${sec("skin")}${sec("fx")}${sec("snd")}`;
  app.querySelectorAll(".eqb").forEach(b=>b.onclick=()=>{const it=GI[b.dataset.id];REC.eq[it.t]=REC.eq[it.t]===it.id?"":it.id;saveRec();if(it.t==="snd"){audioInit();setTimeout(()=>{SE.key("7");setTimeout(()=>SE.key("3"),120);setTimeout(()=>SE.key("9"),240)},50)}else se("ok",2);drawCol()});
  app.querySelectorAll(".exb").forEach(b=>b.onclick=()=>{const it=GI[b.dataset.id],c=RAR[it.r].cost;if(REC.parts<c){toast(`パーツが足りないよ(あと${c-REC.parts})`);return}
    REC.parts-=c;REC.inv[it.id]=1;saveRec();se("item");toast(`${it.n}を手に入れた!`);gachaScreen("col")});
  app.querySelectorAll(".unq").forEach(b=>b.onclick=()=>{REC.eq[b.dataset.t]="";saveRec();drawCol()});
  app.querySelectorAll(".dmb").forEach(b=>b.onclick=()=>chainDemo(b.dataset.id));
}
/* ---- 連鎖演出テスト ---- */
let DEMO=null;
function chainDemo(id){
  audioInit();if(DEMO)DEMO.close();
  const it=GI[id],keep=REC.eq.skin;REC.eq.skin=id;
  const ov=document.createElement("div");ov.id="dmov";
  ov.innerHTML=`<div class="dmw"><div class="dmh"><b>${esc(it.n)}</b><span>連鎖演出テスト</span><button class="x" id="dmx">✕</button></div>
    <div class="dmq">正解するたびに連鎖がつながる!</div>
    <div class="dmbl">${Array.from({length:10},(_,i)=>`<div class="dmc" data-i="${i}">${i<9?"✓":"✕"}</div>`).join("")}</div>
    <div class="dmctl"><span>連鎖数</span>${[3,5,8,10].map(n=>`<button data-n="${n}" class="${n===8?"on":""}">${n}</button>`).join("")}<button id="dmgo" class="go">▶ 再生</button></div>
    ${rdCalcHTML()}</div>`;
  document.body.appendChild(ov);
  rdCalcMount({tgt:()=>"テスト",onIn:()=>{}});
  let N=8,run=0;
  const close=()=>{run++;REC.eq.skin=keep;RDCALC=null;ov.remove();document.querySelectorAll("#chcut,.chtxt,.pp,.fz").forEach(x=>x.remove());try{if(_babG)_babG.gain.value=0}catch(e){}DEMO=null};
  DEMO={close};
  const play=async()=>{const my=++run;const cells=[...ov.querySelectorAll(".dmc")];const calc=ov.querySelector("#calc");
    cells.forEach((c,i)=>{c.className="dmc";c.style.display=i<=N?"":"none";c.textContent=i<N?"✓":"✕"});
    calc.classList.remove("aura");
    for(let n=1;n<=N;n++){if(my!==run)return;const el=cells[n-1],col=PCOL[(n-1)%PCOL.length];
      el.classList.add("ok");el.style.setProperty("--pc",col);burst(el,col,n);chainText(el,n,col);chainCut(n);se("ok",Math.min(n,6));
      calc.classList.toggle("aura",n>=3&&(["gold","cosmos"].includes(id)||!!chOfSkin(id)));
      await sleep(n>=2&&chOfSkin(id)?1500:700)}
    if(my!==run)return;const el=cells[N];el.classList.add("ng");fizz(el);chainBreak(el);chainCut(N,true);se("ng");calc.classList.remove("aura")};
  ov.querySelectorAll(".dmctl button[data-n]").forEach(b=>b.onclick=()=>{N=+b.dataset.n;ov.querySelectorAll(".dmctl button[data-n]").forEach(x=>x.classList.toggle("on",x===b));play()});
  ov.querySelector("#dmgo").onclick=play;ov.querySelector("#dmx").onclick=close;
  setTimeout(play,350);
}
async function doPull(n,pay){
  audioInit();
  const res=pull(n,pay);if(!res)return;
  const RK=["N","R","SR","UR"],ri=r=>RK.indexOf(r);
  const best=res.reduce((a,b)=>ri(b.r)>ri(a)?b.r:a,"N");
  /* 昇格演出:最初は低めの色で出して、タップごとに色が上がる */
  const steps=[];
  if(best==="UR"){steps.push(Math.random()<.5?"R":"SR");if(steps[0]==="R")steps.push("SR");steps.push("UR")}
  else if(best==="SR"){if(Math.random()<.65)steps.push("R");steps.push("SR")}
  else if(best==="R"){if(Math.random()<.25)steps.push("N");steps.push("R")}
  else steps.push("N");
  let skip=false,tapR=null;
  const ov=document.createElement("div");ov.className="gov g2";document.body.appendChild(ov);
  const fire=()=>{if(tapR){const r=tapR;tapR=null;r()}};
  const W=ms=>new Promise(r=>{if(skip)return r();const t0=Date.now();const iv=setInterval(()=>{if(skip||Date.now()-t0>=ms){clearInterval(iv);r()}},30)});
  const TAP=ms=>new Promise(r=>{if(skip)return r();tapR=r;setTimeout(()=>{if(tapR===r){tapR=null;r()}},ms)});
  ov.addEventListener("click",e=>{if(e.target.closest(".gskip,.gbtm2"))return;fire()});
  ov.innerHTML=`<div class="gstars"></div><div class="gstage" id="gst"></div><button class="gskip" id="gskp">SKIP ⏭</button>`;
  const st=ov.querySelector("#gst");
  ov.querySelector("#gskp").onclick=e=>{e.stopPropagation();skip=true;fire()};
  const flash=c=>{const f=document.createElement("div");f.className="gflash "+(c||"");ov.appendChild(f);setTimeout(()=>f.remove(),700)};
  const burst=(r,cnt)=>{const sc=ov.querySelector(".gsc");if(!sc)return;
    const cols=r==="UR"?["#ff5d6c","#ffd23f","#39ff9a","#4da3ff","#b06cff","#fff"]:r==="SR"?["#ffd23f","#fff2a8","#ffb000","#fff"]:r==="R"?["#4da3ff","#9fd0ff","#fff"]:["#c9d3ef","#fff"];
    for(let i=0;i<cnt;i++){const p=document.createElement("i");p.className="gpt";const ang=Math.random()*Math.PI*2,d=120+Math.random()*(r==="UR"?320:220);
      p.style.cssText=`--x:${Math.cos(ang)*d}px;--y:${Math.sin(ang)*d}px;--c:${cols[i%cols.length]};--s:${4+Math.random()*10}px;--t:${.7+Math.random()*.8}s;--br:${Math.random()<.4?"2px":"50%"}`;
      sc.appendChild(p);setTimeout(()=>p.remove(),1700)}};
  const rc=r=>RAR[r].c;
  /* ① マシンを回す */
  st.innerHTML=`<div class="gm machine" id="gm"><div class="dome">${Array.from({length:16},(_,i)=>`<i style="--k:${i};--x:${(i*37)%86+4}%;--y:${(i*53)%60+30}%;--c:${["#ff5d6c","#4da3ff","#ffd23f","#39ff9a","#ff6ec7","#b06cff"][i%6]}"></i>`).join("")}</div>
    <div class="mbody"><div class="slot2"><div class="pop" style="--cc:${steps[0]==="UR"?"#ff6ec7":rc(steps[0])}"></div></div><div class="handle"></div><div class="mname">電卓ガチャ</div></div></div>`;
  const gm=st.querySelector("#gm");
  await W(350);gm.classList.add("crank");se("gcrank");await W(1150);
  gm.classList.add("out");se("gdrop");await W(450);
  gm.classList.add("away");await W(320);
  /* ② カプセル登場 */
  let cur=steps[0];
  st.innerHTML=`<div class="gsc"><div class="rays" id="rays"></div><div class="gmsg" id="gmsg"></div>
    <div class="cap2 c-${cur}" id="cap"><div class="ct"></div><div class="band"></div><div class="cb"></div><div class="crk"></div><div class="gcore"></div></div>
    <div class="gtap2" id="gtp">タップ!</div></div>`;
  const cap=st.querySelector("#cap"),rays=st.querySelector("#rays"),msg=st.querySelector("#gmsg"),tp=st.querySelector("#gtp");
  se("gland");await W(800);if(!skip)cap.classList.add("idle");
  /* ③ 昇格 */
  for(let i=1;i<steps.length&&!skip;i++){
    await TAP(2600);if(skip)break;
    cap.classList.remove("idle");void cap.offsetWidth;cap.classList.add("shk");se("gshake");await W(520);
    cap.classList.remove("shk","c-"+cur);cur=steps[i];cap.classList.add("c-"+cur);
    flash(cur);se("gpromo",cur);burst(cur,cur==="UR"?40:24);
    if(cur==="SR"||cur==="UR"){msg.className="gmsg "+cur;msg.textContent=cur==="UR"?"✨ 激アツ!! ✨":"⚡ チャンス!";void msg.offsetWidth;msg.classList.add("on")}
    if(cur==="UR"){ov.classList.add("quake");setTimeout(()=>ov.classList.remove("quake"),900)}
    await W(600);cap.classList.add("idle");
  }
  /* ④ ひらく */
  if(!skip){tp.textContent="タップしてひらく!";await TAP(2600)}
  if(!skip){
    cap.classList.remove("idle");void cap.offsetWidth;cap.classList.add("crack");se("gcrack");await W(cur==="UR"?900:cur==="SR"?650:420);
    tp.style.visibility="hidden";
    cap.style.setProperty("--rc",rc(best));cap.classList.remove("crack");cap.classList.add("open");
    rays.style.setProperty("--rc",rc(best));rays.className="rays on "+best;
    flash(best);burst(best,best==="UR"?70:best==="SR"?45:26);se("gopen",best);
    await W(best==="UR"?1300:best==="SR"?1000:750);
  }
  /* ⑤ UR/SR(単発)カットイン */
  const cuts=res.filter(it=>it.r==="UR"||(n===1&&it.r==="SR"));
  for(const it of cuts){
    if(skip)break;
    st.innerHTML=`<div class="gsc"><div class="rays on ${it.r}" style="--rc:${rc(it.r)}"></div><div class="gcut ${it.r}"><div class="cbg"></div><div class="big3">${it.r}!!</div><div class="cmc">${miniCalc(it.id)}</div><div class="cnm">${esc(it.n)}</div><div class="csub">${it.dup?`かぶり 🔩+${RAR[it.r].pt}`:"NEW!"}</div></div></div>`;
    se("gcut",it.r);flash(it.r);setTimeout(()=>burst(it.r,it.r==="UR"?60:30),450);
    await W(900);await TAP(3200);
  }
  /* ⑥ カードをめくる */
  ov.classList.add("res");
  const canAgain=pay==="ur"?REC.urt>=1:pay==="tix"?REC.tix>=n:REC.coins>=(n===10?900:100);
  const againLab=pay==="ur"?`🌟 もう一回<small>のこり${REC.urt}枚</small>`:pay==="tix"?`🎟️ もう一回<small>のこり${REC.tix}枚</small>`:`もう一回<small>🪙${n===10?900:100}</small>`;
  st.innerHTML=`<div class="gres2 n${n}">${res.map((it,i)=>`<div class="fc r-${it.r}" style="animation-delay:${i*(n===10?.05:0)}s"><div class="fi"><div class="fbk">簿</div>
     <div class="gcard ff c-${it.r}" style="--rc:${RAR[it.r].c}"><div class="rr">${it.r}</div>${miniCalc(it.id)}<b>${it.n}</b><small>${TLAB[it.t]}</small>${it.dup?`<em class="dup">かぶり 🔩+${RAR[it.r].pt}</em>`:`<em class="new">NEW!</em>`}</div></div></div>`).join("")}</div>
    <div class="gsum" id="gsum">${n===10?"タップでどんどんめくる":""}</div>
    <div class="gbtm2" id="gbt"><button class="big sec" id="gok">OK</button>${canAgain?`<button class="big gold" id="gag">${againLab}</button>`:""}</div>`;
  const cards=[...st.querySelectorAll(".fc")];
  let fast=false;const tapFast=()=>{fast=true};ov.addEventListener("click",tapFast);
  await W(n===10?600:350);
  for(let i=0;i<cards.length;i++){
    const c=cards[i],r=res[i].r;
    if(skip){c.classList.add("on");continue}
    if((r==="SR"||r==="UR")&&!fast){c.classList.add("pre");se("gshake");await W(r==="UR"?520:420)}
    c.classList.add("on");se("gflip",r);
    await W(fast?40:r==="UR"?380:r==="SR"?300:n===10?150:200);
  }
  ov.removeEventListener("click",tapFast);
  const cnt={};res.forEach(it=>cnt[it.r]=(cnt[it.r]||0)+1);
  const nw=res.filter(it=>!it.dup).length,pt=res.reduce((a,it)=>a+(it.dup?RAR[it.r].pt:0),0);
  st.querySelector("#gsum").innerHTML=`${["UR","SR","R","N"].filter(r=>cnt[r]).map(r=>`<span style="color:${rc(r)}">${r}×${cnt[r]}</span>`).join(" ・ ")}${nw?` ・ <b>NEW ${nw}</b>`:""}${pt?` ・ 🔩+${pt}`:""}`;
  const gb=st.querySelector("#gbt");gb.classList.add("on");ov.querySelector("#gskp").remove();
  st.querySelector("#gok").onclick=()=>{ov.remove();gachaScreen("gacha")};
  const ag=st.querySelector("#gag");if(ag)ag.onclick=()=>{ov.remove();gachaScreen("gacha");doPull(n,pay)};
}
/* ガチャ用・装備用の効果音 */
Object.assign(SE,{
  gcrank(){if(!SND.ctx)return;const t=SND.ctx.currentTime;for(let i=0;i<6;i++)noise(.04,.12,2500,t+i*.1)},
  gdrop(){if(!SND.ctx)return;tone(300,.25,"sine",.25,0,120);noise(.08,.1,800,SND.ctx.currentTime+.2,null,"lowpass")},
  gopen(r){if(!SND.ctx)return;const t=SND.ctx.currentTime;const seq=r==="UR"?[523,659,784,1047,1319,1568,2093]:r==="SR"?[523,659,784,1047,1319]:[523,659,784];seq.forEach((f,i)=>tone(f,.15,"square",.09,t+i*.07))},
  gcard(r){if(!SND.ctx)return;tone(r==="UR"?1568:r==="SR"?1319:r==="R"?1047:784,.08,"triangle",.07)},
  gland(){if(!SND.ctx)return;const t=SND.ctx.currentTime;tone(180,.18,"sine",.3,t+.55,70);noise(.1,.12,600,t+.55,null,"lowpass");tone(260,.1,"sine",.12,t+.78,120)},
  gshake(){if(!SND.ctx)return;const t=SND.ctx.currentTime;for(let i=0;i<5;i++)noise(.03,.1,1800,t+i*.08)},
  gpromo(r){if(!SND.ctx)return;const t=SND.ctx.currentTime;const b=r==="UR"?784:r==="SR"?659:523;
    tone(b/2,.5,"sawtooth",.08,t,b*2);[0,4,7,12].forEach((s2,i)=>tone(b*Math.pow(2,s2/12),.25,"square",.07,t+.1+i*.06));if(r==="UR"){noise(.6,.14,200,t,null,"lowpass");tone(98,.8,"sawtooth",.12,t,49)}},
  gcrack(){if(!SND.ctx)return;const t=SND.ctx.currentTime;for(let i=0;i<4;i++){noise(.05,.16,2500+i*800,t+i*.09);tone(1800+i*300,.03,"square",.04,t+i*.09)}},
  gflip(r){if(!SND.ctx)return;noise(.05,.07,3000);if(r==="UR"||r==="SR"){const t=SND.ctx.currentTime;(r==="UR"?[1047,1319,1568,2093]:[1047,1319,1568]).forEach((f,i)=>tone(f,.18,"triangle",.08,t+i*.05))}else tone(r==="R"?1047:784,.07,"triangle",.06)},
  gcut(r){if(!SND.ctx)return;const t=SND.ctx.currentTime;noise(.3,.14,1200,t,null,"bandpass");
    const seq=r==="UR"?[523,659,784,1047,784,1047,1319,1568,2093]:[523,659,784,1047,1319];seq.forEach((f,i)=>{tone(f,.2,"square",.08,t+.2+i*.09);tone(f/2,.2,"triangle",.06,t+.2+i*.09)});
    if(r==="UR")tone(65,1.2,"sawtooth",.1,t+.2,130)}
});
/* 装備したキー音 */
const _keySE=SE.key;
SE.key=function(k){
  const s=REC.eq&&REC.eq.snd;if(!SND.ctx)return;
  if(!s||k==="IN")return _keySE(k);
  const d=/^\d$/.test(k)?+k:k==="00"?0:k==="."?10:["+","-","*","/","="].indexOf(k)>=0?11+["+","-","*","/","="].indexOf(k):16;
  const f=440*Math.pow(2,([0,2,4,5,7,9,11,12,14,16,17,19,21,23,24,26,28][d%17]-9)/12)*2;
  if(s==="s_xylo"){tone(f,.18,"sine",.14);tone(f*4,.05,"sine",.04)}
  else if(s==="s_type"){noise(.03,.18,1800);tone(140,.04,"square",.06)}
  else if(s==="s_8bit"){tone(f,.05,"square",.06);tone(f*1.5,.05,"square",.05,SND.ctx.currentTime+.04)}
  else if(s==="s_piano"){tone(f/2,.45,"triangle",.13);tone(f,.3,"sine",.05)}
  else _keySE(k);
};
/* 波紋・ぴょんぴょん */
function keyFx(btn){if(!btn||!REC.eq)return;if(REC.eq.fx==="shock"){shockFx(btn);return}if(REC.eq.fx!=="ripple")return;const r=document.createElement("span");r.className="rip";btn.appendChild(r);setTimeout(()=>r.remove(),500)}
function calcHop(){if(!REC.eq||REC.eq.fx!=="bounce")return;const c=$("#calc");if(c){c.classList.remove("hop");void c.offsetWidth;c.classList.add("hop")}}

const APPICON="img/appicon.png";

/* ================= ホーム(ソシャゲ風) ================= */
const MISSIONS=[
 {id:"play",n:"ゲームを1回プレイする",goal:1,rw:50},
 {id:"chain",n:"対戦で5連鎖する",goal:5,rw:50},
 {id:"win",n:"対戦で1回勝つ",goal:1,rw:80},
 {id:"all",n:"デイリーミッションをすべて達成",goal:3,rw:100}
];
function msState(){
  const d=new Date().toDateString();
  if(!REC.ms||REC.ms.d!==d)REC.ms={d,play:0,chain:0,win:0,got:{}};
  REC.ms.all=["play","chain","win"].filter(k=>REC.ms[k]>=MISSIONS.find(m=>m.id===k).goal).length;
  return REC.ms;
}
function msAdd(k,v,max){const s=msState();s[k]=max?Math.max(s[k]||0,v):(s[k]||0)+v;msState();saveRec()}
function msClaimable(){const s=msState();return MISSIONS.filter(m=>s[m.id]>=m.goal&&!s.got[m.id]).length}
function lvInfo(){let xp=REC.xp||0,lv=1,need=60;while(xp>=need){xp-=need;lv++;need=Math.round(need*1.15)}return{lv,cur:xp,need}}
function addXp(n){n=Math.round(n*xpMul());REC.xp=(REC.xp||0)+n;const w=wxp();w.xp+=n;saveRec();xpUploadSoon();return n}
const NEWS=[
 ["11/19","🎰 電卓ガチャ登場!スキン・演出・キー音をあつめよう"],
 ["11/19","🧮 電卓の種類が5つに(カシオ実務型・卓上型・シャープ型ほか)"],
 ["11/19","🔊 BGM・効果音を追加。設定から音量を変えられるよ"],
 ["11/23","⏩ 飛び級テスト!ひとつ前の章の確認テストに合格すると、その章までジャンプできる"],
 ["11/22","📕 日商1級ロード(全16章)オープン!"],
 ["11/22","⚔️ 2級バトル登場!級・範囲・ロード連動を選べる。CPUはポン吉・カンジョー2号・ルナ"],
 ["11/21","📘 日商2級ロード(全16章)オープン!3級は模擬試験つきで完成"],
 ["11/21","🧑‍🎨 アバター登場!左上のアイコンをタップして変えられるよ"],
 ["11/19","📗 簿記ロード(日商3級)第1〜3章オープン!"],
 ["11/19","🎁 初心者ログインボーナス開始!1日目はガチャ20連"],
 ["11/19","☁️ Googleログインでデータ保存"],
 ["11/18","⚔️ 対戦がサバイバル形式に。連鎖アタックで相手を追い込め"],
 ["11/18","📱 スマホモード・計算テープを追加"]
];

/* ================= 初心者ログインボーナス(7日間) =================
   ログインした日ごとに1日分ずつ受け取れる(連続でなくてOK) */
const NB=[
  {i:"🎟️",n:"ガチャ20連",k:"tix",v:20},
  {i:"🪙",n:"500コイン",k:"coins",v:500},
  {i:"🎟️",n:"ガチャ10連",k:"tix",v:10},
  {i:"🔩",n:"パーツ100",k:"parts",v:100},
  {i:"🪙",n:"1000コイン",k:"coins",v:1000},
  {i:"🎟️",n:"ガチャ10連",k:"tix",v:10},
  {i:"🌟",n:"UR確定ガチャ",k:"urt",v:1}
];
function nbToday(){return new Date().toDateString()}
function nbDone(){const b=REC.nb||{n:0};return b.n>=NB.length}
function nbReady(){const b=REC.nb||{n:0,last:""};return b.n<NB.length&&b.last!==nbToday()}
function nbModal(){
  gInit();const b=REC.nb,ready=nbReady();
  const cell=(r,i)=>`<div class="nbd d${i+1} ${i<b.n?"got":""} ${ready&&i===b.n?"today":""}"><small>${i+1}日目</small><span class="ni">${r.i}</span><b>${r.n}</b></div>`;
  const m=modal(`<div class="nbh">🎁 初心者ログインボーナス</div><div class="nbs">ログインした日ごとに1日分もらえるよ(7日間)</div>
    <div class="nbg">${NB.map(cell).join("")}</div>
    ${ready?`<button class="big gold" id="nbok">${b.n+1}日目を受け取る</button>`:`<button class="big sec" id="nbok">${nbDone()?"コンプリート!":"また明日ね"}</button>`}`);
  m.querySelector(".mbox").classList.add("nbbox");
  m.querySelector("#nbok").onclick=()=>{
    if(!nbReady()){m.remove();return}
    const r=NB[b.n];REC[r.k]=(REC[r.k]||0)+r.v;b.n++;b.last=nbToday();saveRec();
    audioInit();se("item");
    m.remove();
    const g=modal(`<div class="nbh">${r.i} ${r.n} ゲット!</div>
      <div class="nbs">${r.k==="tix"?`ガチャチケットは「ガチャ」画面で使えるよ(のこり ${REC.tix}枚)`:r.k==="urt"?"「ガチャ」画面でUR確定ガチャが引けるよ!":r.k==="parts"?"パーツはコレクション画面でほしいアイテムと交換できるよ":"ガチャやアイテム交換に使ってね"}</div>
      ${r.k==="tix"||r.k==="urt"?`<button class="big gold" id="nbg">🎰 さっそくガチャへ</button>`:""}<button class="big sec" id="nbc">とじる</button>`);
    g.querySelector(".mbox").classList.add("nbbox");
    const go=g.querySelector("#nbg");if(go)go.onclick=()=>{g.remove();navTo("gacha")};
    g.querySelector("#nbc").onclick=()=>{g.remove();if(NAV==="home")homeScreen()};
  };
}
/* ================= 簿記ロード(日商3級) =================
   レッスン=ステップの配列。ステップの種類:
   talk 会話+科目カード / sort 5グループ仕分け / lr 左右振り分け / jr 仕訳パズル / calc 電卓 / spot 間違い探し / mc 選択 */
const ACCT={現金:"資産",普通預金:"資産",当座預金:"資産",売掛金:"資産",備品:"資産",貸付金:"資産",繰越商品:"資産",
  借入金:"負債",買掛金:"負債",資本金:"純資産",売上:"収益",受取利息:"収益",雑益:"収益",
  仕入:"費用",給料:"費用",発送費:"費用",通信費:"費用",消耗品費:"費用",支払利息:"費用",雑損:"費用",支払家賃:"費用",水道光熱費:"費用"};
const GRP=[["資産","増えたら 左","#5aaeff"],["負債","増えたら 右","#ff7b86"],["純資産","増えたら 右","#c79bff"],["収益","発生したら 右","#39ff9a"],["費用","発生したら 左","#ffd23f"]];
const GSIDE={資産:"左",費用:"左",負債:"右",純資産:"右",収益:"右"};
const yn=n=>Number(n).toLocaleString("ja-JP");
function rshuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function rpick(a){return a[Math.floor(Math.random()*a.length)]}
/* 金額:王冠0-1はきりのいい数、2以上は端数あり */
function A(lv,lo,hi){const u=lv>=2?100:1000;let v=Math.round((lo+Math.random()*(hi-lo))/u)*u;if(lv>=3)v+=Math.floor(Math.random()*9)*10;return Math.max(u,v)}
/* 仕訳パズル(金額チップを自動で作る) */
function JR(q,L,R,decoyAcct,extraAmt){
  const amts=[...new Set([...L,...R].map(x=>x[1]))];
  const tot=L.reduce((s,x)=>s+x[1],0);const dec=new Set(extraAmt||[]);
  if(amts.length>1){dec.add(tot+amts[amts.length-1])}else{dec.add(amts[0]*2);dec.add(Math.round(amts[0]/2/100)*100||amts[0]+1000)}
  if(dec.size<2)dec.add(tot+1000);
  amts.forEach(a=>dec.delete(a));
  return{t:"jr",q,L,R,ac:rshuf([...new Set([...L,...R].map(x=>x[0]).concat(decoyAcct||[]))]),am:rshuf(amts.concat([...dec].slice(0,2)))};
}
const S=(acct,ex)=>({t:"sort",acct,ex});
const LR=(q,L,R,decoy,ex)=>({t:"lr",q,L,R,ch:rshuf(L.concat(R,decoy||[])),ex});
const MC=(q,opts,ans,ex)=>({t:"mc",q,opts:rshuf(opts),ans,ex});
const TALK=(lines,card)=>({t:"talk",lines,card});
const CALC=(q,label,ans,ex)=>({t:"calc",q,label,ans,ex});
const SPOT=(q,rows,bad,ex,who)=>({t:"spot",q,rows,bad,ex,who});

let ROAD=[
 {id:"c1",no:1,month:"開業準備",title:"簿記ってなに?",story:"お店を開くことにした!まずはお金の動きを記録する「簿記」を覚えよう。",color:"#1f8a5b",
  lessons:[
   {id:"c1l1",name:"5つのグループ",make:lv=>[
     TALK([["店長","ようこそ!今日からきみはこのお店の経理担当だ。"],["店長","簿記では、お金やモノの動きを5つのグループに分けて記録するんだ。"]],{n:"資産",g:"資産",d:"持っているもの・あとでもらえる権利。<br>現金、預金、備品、売掛金など。"}),
     S("現金"),S("備品","お店で長く使う机やパソコンは「備品」。持っているもの=資産。"),
     TALK([["店長","逆に、あとで返す・払う義務は「負債」。"],["店長","お店がもうかると「収益」、お金を使うと「費用」が出てくるよ。"]],{n:"借入金",g:"負債",d:"銀行などから借りたお金。返す義務=負債。"}),
     S("借入金"),S("売上","商品を売ってもうけた=収益。"),S("給料","従業員に払う給料は費用。"),
     MC("店長が最初に出したお金(元手)は、どのグループ?",["純資産","資産","負債","収益"],"純資産","お店の元手=資本金。純資産のグループだよ。")]},
   {id:"c1l2",name:"左と右",make:lv=>{const a=A(lv,100000,500000),b=A(lv,50000,300000),c=A(lv,10000,60000);return[
     TALK([["店長","簿記では、取引を「左(借方)」と「右(貸方)」に分けて書くんだ。"],["きみ","どっちに書くかはどうやって決めるの?"],["店長","グループごとに「増えたらこっち」が決まってるんだ。"]],{n:"左右のきまり",g:"",d:"資産・費用 → 増えたら<b>左</b><br>負債・純資産・収益 → 増えたら<b>右</b><br>減ったときは反対側!"}),
     MC("現金(資産)が増えたら、どっちに書く?",["左(借方)","右(貸方)"],"左(借方)","資産は増えたら左。"),
     MC("借入金(負債)が増えたら、どっちに書く?",["左(借方)","右(貸方)"],"右(貸方)","負債は増えたら右。"),
     LR(`店長が現金 ${yn(a)}円を出して、お店を開いた。`,["現金"],["資本金"],["売上","借入金"],"現金(資産)が増えて左、資本金(純資産)が増えて右。"),
     LR(`銀行から現金 ${yn(b)}円を借り入れた。`,["現金"],["借入金"],["資本金","支払利息"],"現金が増えて左、借りたお金=借入金(負債)が増えて右。"),
     LR(`従業員に給料 ${yn(c)}円を現金で支払った。`,["給料"],["現金"],["借入金","売上"],"給料(費用)が発生して左、現金(資産)が減って右。"),
     MC("現金(資産)が減ったら、どっちに書く?",["左(借方)","右(貸方)"],"右(貸方)","減ったときは「増えたとき」の反対側。")]}},
   {id:"c1l3",name:"はじめての仕訳",make:lv=>{const a=A(lv,200000,800000),b=A(lv,100000,400000),c=A(lv,30000,150000),d=A(lv,5000,30000);return[
     TALK([["店長","左右に「科目」と「金額」をセットで書くのが仕訳だよ。"],["店長","左の合計と右の合計は、必ず同じになる!"]],{n:"仕訳",g:"",d:"例)現金で備品を買った<br>備品 30,000 / 現金 30,000"}),
     JR(`現金 ${yn(a)}円を元入れして開業した。`,[["現金",a]],[["資本金",a]],["借入金","売上"]),
     JR(`銀行から ${yn(b)}円を借り入れ、現金で受け取った。`,[["現金",b]],[["借入金",b]],["資本金","受取利息"]),
     JR(`お店で使うパソコン ${yn(c)}円を買い、現金で支払った。`,[["備品",c]],[["現金",c]],["消耗品費","仕入"]),
     MC("「水道光熱費 / 現金」の仕訳はどんな取引?",["水道代を現金で支払った","水道代を現金で受け取った","現金を水道局に貸した"],"水道代を現金で支払った","水道光熱費(費用)が発生、現金(資産)が減った。"),
     JR(`家賃 ${yn(d)}円を現金で支払った。`,[["支払家賃",d]],[["現金",d]],["借入金","備品"])]}}
  ]},
 {id:"c2",no:2,month:"3月",title:"現金と預金",story:"開店まであと少し。お店の口座を作って、お金を出し入れしよう。",color:"#146b8f",
  lessons:[
   {id:"c2l1",name:"普通預金",make:lv=>{const a=A(lv,100000,400000),b=A(lv,20000,90000),c=A(lv,3000,20000);return[
     TALK([["店長","お店の口座を作ったよ。口座のお金は「普通預金」で記録するんだ。"]],{n:"普通預金",g:"資産",d:"銀行口座のお金。いつでも出し入れできる。<br>増えたら左、減ったら右。"}),
     S("普通預金"),
     JR(`現金 ${yn(a)}円を普通預金口座に預け入れた。`,[["普通預金",a]],[["現金",a]],["当座預金","借入金"]),
     JR(`普通預金口座から現金 ${yn(b)}円を引き出した。`,[["現金",b]],[["普通預金",b]],["当座預金","売上"]),
     JR(`電話代 ${yn(c)}円が普通預金口座から引き落とされた。`,[["通信費",c]],[["普通預金",c]],["現金","水道光熱費"]),
     SPOT(`普通預金口座から現金 ${yn(b)}円を引き出した。`,[["現金",yn(b),"現金",yn(b)]],[0,2],"引き出し=普通預金が減る。右は「普通預金」が正しい。","先輩")]}},
   {id:"c2l2",name:"当座預金と小切手",make:lv=>{const a=A(lv,200000,500000),b=A(lv,30000,150000),c=A(lv,20000,120000);return[
     TALK([["店長","仕入先への支払いは小切手を使うことが多いんだ。小切手を使うには「当座預金」口座が必要。"],["きみ","小切手を渡したら、当座預金から払われるってこと?"],["店長","その通り!小切手を振り出したら当座預金が減るよ。"]],{n:"当座預金",g:"資産",d:"小切手で支払うための口座。<br>小切手を<b>振り出した</b>→当座預金が減る(右)。"}),
     JR(`現金 ${yn(a)}円を当座預金口座に預け入れた。`,[["当座預金",a]],[["現金",a]],["普通預金","資本金"]),
     JR(`買掛金 ${yn(b)}円を、小切手を振り出して支払った。`,[["買掛金",b]],[["当座預金",b]],["現金","売掛金"]),
     TALK([["店長","逆に、ほかの人が振り出した小切手を受け取ったときは「現金」で記録するんだ。"],["きみ","えっ、小切手なのに現金?"],["店長","すぐお金に換えられるから、簿記では現金あつかいなんだよ。"]],null),
     JR(`売掛金 ${yn(c)}円を、得意先振出の小切手で受け取った。`,[["現金",c]],[["売掛金",c]],["当座預金","売上"]),
     MC("自分で振り出した小切手で支払った。減るのは?",["当座預金","現金","普通預金"],"当座預金","自分が振り出した小切手→当座預金が減る。")]}},
   {id:"c2l3",name:"現金過不足",make:lv=>{const book=A(lv,40000,90000),diff=lv>=2?A(lv,300,3000):rpick([1000,2000,3000]),real=book-diff,tel=Math.round(diff*0.6/100)*100||diff;return[
     TALK([["きみ","店長、金庫の現金が帳簿より少ないです…"],["店長","原因がわかるまでは「現金過不足」で調整して、帳簿の現金を実際に合わせよう。"]],{n:"現金過不足",g:"",d:"帳簿と実際の現金のズレを一時的に入れておく科目。<br>原因がわかったら正しい科目へ。"}),
     CALC(`帳簿の現金は ${yn(book)}円、金庫の現金は ${yn(real)}円。いくら足りない?`,"不足額",diff,`${yn(book)} − ${yn(real)} = ${yn(diff)}`),
     JR(`帳簿 ${yn(book)}円に対し、実際の現金は ${yn(real)}円だった。`,[["現金過不足",diff]],[["現金",diff]],["雑損","雑益"]),
     JR(`現金の不足額 ${yn(diff)}円を現金過不足勘定で処理していた。このうち ${yn(tel)}円は、通信費の記入もれとわかった。`,[["通信費",tel]],[["現金過不足",tel]],["現金","雑損"]),
     ...(diff-tel>0?[JR(`決算日。現金過不足勘定に借方残高 ${yn(diff-tel)}円(現金の不足分)が残っているが、原因はわからなかった。`,[["雑損",diff-tel]],[["現金過不足",diff-tel]],["雑益","現金"])]:[]),
     MC("現金が帳簿より「多かった」ときの、決算での科目は?",["雑益","雑損","受取利息"],"雑益","原因不明の多い分は雑益(収益)。少ない分は雑損(費用)。")]}}
  ]},
 {id:"c3",no:3,month:"4月",title:"商品の売り買い",story:"いよいよ開店!商品を仕入れて、お客さんに売っていこう。",color:"#8a5a14",
  lessons:[
   {id:"c3l1",name:"掛けで仕入れる",make:lv=>{const a=A(lv,30000,90000),tot=A(lv,60000,150000),cash=Math.round(tot*rpick([.3,.4,.5])/1000)*1000||1000,u=lv>=2?rpick([1150,1280,1340]):rpick([1000,1200,1500]),q=rpick([20,30,40]),fr=lv>=2?A(lv,1000,4000):rpick([2000,3000]);return[
     TALK([["店長",`仕入先から商品を ${yn(a)}円分仕入れたよ。代金は来月払いでいいって!`],["きみ","後で払う…ってことは、借りがあるってこと?"]],{n:"買掛金",g:"負債",d:"商品の代金を後で払う義務。<br>負債は増えたら<b>右(貸方)</b>。"}),
     S("買掛金"),
     TALK([["店長","商品を仕入れたら「仕入」(費用)で記録するよ。これを三分法っていうんだ。"]],{n:"仕入",g:"費用",d:"商品を仕入れたときの科目。費用なので増えたら左。"}),
     LR(`商品 ${yn(a)}円を仕入れ、代金は掛けとした。`,["仕入"],["買掛金"],["現金","売掛金","売上"],"仕入(費用)が左、買掛金(負債)が右。"),
     JR(`商品 ${yn(tot)}円を仕入れ、代金のうち ${yn(cash)}円は現金で支払い、残りは掛けとした。`,[["仕入",tot]],[["現金",cash],["買掛金",tot-cash]],["売掛金","売上"]),
     CALC(`商品 @${yn(u)}円 × ${q}個を仕入れた。引取運賃 ${yn(fr)}円(当店負担)は現金で支払った。仕入の金額は?`,"仕入",u*q+fr,`${yn(u)}×${q}+${yn(fr)}=${yn(u*q+fr)}。仕入にかかった運賃は仕入に含める。`),
     MC("「買掛金 / 現金」はどんな取引?",["買掛金を現金で支払った","商品を現金で仕入れた","商品を掛けで売った"],"買掛金を現金で支払った","買掛金(負債)が減って左、現金が減って右。")]}},
   {id:"c3l2",name:"掛けで売る",make:lv=>{const a=A(lv,40000,120000),f=lv>=2?A(lv,800,3000):rpick([1000,1500,2000]),c=A(lv,30000,100000);return[
     TALK([["きみ","お客さんのお店に商品を売りました!代金は月末にもらえるそうです。"],["店長","あとでもらえる権利は「売掛金」。資産だね。"]],{n:"売掛金",g:"資産",d:"商品の代金をあとで受け取る権利。<br>資産なので増えたら左。"}),
     S("売掛金"),
     JR(`得意先に商品 ${yn(a)}円を売り上げ、代金は掛けとした。`,[["売掛金",a]],[["売上",a]],["買掛金","仕入"]),
     JR(`得意先に商品 ${yn(a)}円を掛けで売り上げ、発送費 ${yn(f)}円(当店負担)を現金で支払った。`,[["売掛金",a],["発送費",f]],[["売上",a],["現金",f]],["仕入","買掛金"]),
     SPOT(`得意先に商品 ${yn(a)}円を売り上げ、代金は掛けとした。発送費 ${yn(f)}円(当店負担)は現金で支払った。`,[["売掛金",yn(a),"売上",yn(a)],["発送費",yn(f),"買掛金",yn(f)]],[1,2],"発送費は現金で支払ったので、右は「現金」。","先輩"),
     JR(`売掛金 ${yn(c)}円が普通預金口座に振り込まれた。`,[["普通預金",c]],[["売掛金",c]],["売上","現金"])]}},
   {id:"c3l3",name:"返品",make:lv=>{const a=A(lv,50000,120000),r=A(lv,3000,15000),b=A(lv,40000,100000),r2=A(lv,2000,10000);return[
     TALK([["店長","仕入れた商品に傷があったから、仕入先に返品したよ。"],["店長","返品したら、仕入れたときの仕訳を逆にするんだ。"]],{n:"返品は逆仕訳",g:"",d:"仕入れたとき:仕入 / 買掛金<br>返品したとき:<b>買掛金 / 仕入</b>"}),
     JR(`掛けで仕入れた商品のうち ${yn(r)}円を、品違いのため返品した。`,[["買掛金",r]],[["仕入",r]],["売掛金","売上"]),
     JR(`掛けで売り上げた商品のうち ${yn(r2)}円が、得意先から返品された。`,[["売上",r2]],[["売掛金",r2]],["仕入","買掛金"]),
     CALC(`商品 ${yn(a)}円を掛けで仕入れ、そのうち ${yn(r)}円を返品した。実際の仕入高は?`,"純仕入高",a-r,`${yn(a)} − ${yn(r)} = ${yn(a-r)}`),
     MC("売上の返品を受けたとき、左(借方)に書く科目は?",["売上","売掛金","仕入"],"売上","売り上げたときの「売掛金 / 売上」の逆で「売上 / 売掛金」。"),
     JR(`得意先に商品 ${yn(b)}円を売り上げ、代金のうち ${yn(Math.round(b/2/1000)*1000)}円は現金で受け取り、残りは掛けとした。`,[["現金",Math.round(b/2/1000)*1000],["売掛金",b-Math.round(b/2/1000)*1000]],[["売上",b]],["仕入","買掛金"])]}}
  ]}
];
const BOSSN={c1:"開業の壁",c2:"金庫番",c3:"仕入先の番頭"};
/* ---------- 第4章〜第10章 ---------- */
Object.assign(ACCT,{貸付金:"資産",未収入金:"資産",未払金:"負債",前払金:"資産",前受金:"負債",仮払金:"資産",仮受金:"負債",立替金:"資産",預り金:"負債",所得税預り金:"負債",
  受取商品券:"資産",差入保証金:"資産",旅費交通費:"費用",受取手形:"資産",支払手形:"負債",電子記録債権:"資産",電子記録債務:"負債",手形貸付金:"資産",手形借入金:"負債",
  クレジット売掛金:"資産",支払手数料:"費用",建物:"資産",土地:"資産",車両運搬具:"資産",減価償却費:"費用",固定資産売却益:"収益",固定資産売却損:"費用",修繕費:"費用",
  法人税等:"費用",仮払法人税等:"資産",未払法人税等:"負債",仮払消費税:"資産",仮受消費税:"負債",未払消費税:"負債",租税公課:"費用",貯蔵品:"資産",
  利益準備金:"純資産",繰越利益剰余金:"純資産",未払配当金:"負債",貸倒引当金繰入:"費用",貸倒損失:"費用",前払費用:"資産",未払費用:"負債",前受収益:"負債",未収収益:"資産",
  支払保険料:"費用",受取家賃:"収益",受取手数料:"収益",当座借越:"負債"});
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
ROAD.push(
 {id:"c4",no:4,month:"5月",title:"いろいろな債権・債務",story:"商品以外のお金の貸し借りも増えてきた。「あとで払う・もらう」をきっちり分けよう。",color:"#5a4ab0",
  lessons:[
   {id:"c4l1",name:"お金の貸し借り",make:lv=>{const a=A(lv,100000,500000),r=rpick([2,3,4,5]),m=rpick([3,6,9]),it=Math.round(a*r/100*m/12),b=A(lv,200000,800000),bi=Math.round(b*rpick([1,2,3])/100*m/12);return[
     TALK([["gou","店長!友だちの店に${yn(a)}円貸すって本当ッスか!?"],["tencho","困ったときはお互いさまだよ。ちゃんと利息もいただくけどね。"]],{n:"貸付金",g:"資産",d:"貸したお金。あとで返してもらう権利なので資産。<br>利息をもらったら「受取利息」(収益)。"}),
     JR(`取引先に現金 ${yn(a)}円を貸し付けた。`,[["貸付金",a]],[["現金",a]],["借入金","受取利息"]),
     CALC(`貸付金 ${yn(a)}円、年利 ${r}%、貸付期間 ${m}か月。受け取る利息は?`,"受取利息",it,`${yn(a)} × ${r}% × ${m}/12 = ${yn(it)}`),
     JR(`貸付金 ${yn(a)}円を利息 ${yn(it)}円とともに現金で回収した。`,[["現金",a+it]],[["貸付金",a],["受取利息",it]],["借入金","支払利息"]),
     S("貸付金"),
     JR(`借入金 ${yn(b)}円を利息 ${yn(bi)}円とともに普通預金から返済した。`,[["借入金",b],["支払利息",bi]],[["普通預金",b+bi]],["貸付金","受取利息"])]}},
   {id:"c4l2",name:"未収・未払と前払・前受",make:lv=>{const a=A(lv,50000,200000),b=A(lv,20000,80000),c=A(lv,100000,300000),d=Math.round(c*.1/1000)*1000||1000,e=A(lv,10000,50000);return[
     TALK([["tencho","商品じゃないもの(備品とか)を後払いで買ったときは、買掛金じゃなくて「未払金」なんだよ。"],["luna","…商品なら買掛金、それ以外は未払金。覚えて。"]],{n:"未払金・未収入金",g:"",d:"商品<b>以外</b>の代金を後で払う → 未払金(負債)<br>商品<b>以外</b>の代金を後でもらう → 未収入金(資産)"}),
     JR(`陳列棚 ${yn(a)}円を購入し、代金は月末に支払うことにした。`,[["備品",a]],[["未払金",a]],["買掛金","現金"]),
     SPOT(`陳列棚 ${yn(a)}円を購入し、代金は月末に支払うことにした。`,[["備品",yn(a),"買掛金",yn(a)]],[0,2],"商品以外の後払いは「未払金」。買掛金は商品のときだけ。"),
     JR(`不要になった備品(帳簿価額 ${yn(b)}円)を ${yn(b)}円で売却し、代金は後日受け取ることにした。`,[["未収入金",b]],[["備品",b]],["売掛金","売上"]),
     TALK([["tencho","商品を注文するときに、先に手付金を払うことがあるんだよ。"]],{n:"前払金・前受金",g:"",d:"手付金を<b>払った</b> → 前払金(資産)<br>手付金を<b>もらった</b> → 前受金(負債)"}),
     JR(`商品 ${yn(c)}円を注文し、手付金 ${yn(d)}円を現金で支払った。`,[["前払金",d]],[["現金",d]],["前受金","仕入"]),
     JR(`注文していた商品 ${yn(c)}円を受け取り、手付金 ${yn(d)}円を差し引いた残りは掛けとした。`,[["仕入",c]],[["前払金",d],["買掛金",c-d]],["前受金","現金"]),
     JR(`得意先から商品の注文を受け、手付金 ${yn(e)}円を現金で受け取った。`,[["現金",e]],[["前受金",e]],["前払金","売上"]),
     MC("前受金はどのグループ?",["負債","資産","収益"],"負債","お金は先にもらったけど、商品を渡す義務が残っている。だから負債。")]}},
   {id:"c4l3",name:"仮払・立替・預り",make:lv=>{const a=A(lv,20000,60000),used=a-A(lv,1000,8000),g=A(lv,150000,300000),tx=Math.round(g*.05/100)*100,u=A(lv,10000,80000),sv=A(lv,3000,20000);return[
     TALK([["robo","ピピッ。出張ニ行ク前ニ、旅費ヲ多メニ渡ス…?"],["tencho","金額がはっきりしないときは「仮払金」にしておくんだよ。"]],{n:"仮払金・仮受金",g:"",d:"内容や金額がまだ決まらない支払い → 仮払金(資産)<br>内容がわからない入金 → 仮受金(負債)"}),
     JR(`従業員の出張にあたり、旅費の概算額 ${yn(a)}円を現金で渡した。`,[["仮払金",a]],[["現金",a]],["仮受金","旅費交通費"]),
     JR(`従業員が帰ってきて、旅費 ${yn(used)}円を精算し、残りの現金を受け取った。(概算払いは ${yn(a)}円)`,[["旅費交通費",used],["現金",a-used]],[["仮払金",a]],["仮受金","給料"]),
     JR(`普通預金口座に ${yn(u)}円の入金があったが、内容はわからない。`,[["普通預金",u]],[["仮受金",u]],["仮払金","売上"]),
     JR(`内容不明のため仮受金で処理していた普通預金への入金 ${yn(u)}円は、売掛金の回収だとわかった。`,[["仮受金",u]],[["売掛金",u]],["売上","普通預金"]),
     TALK([["gou","給料から天引きされてる「所得税」って、お店がもらっちゃうんスか!?"],["luna","…ちがう。預かってるだけ。あとで税務署に払う。"]],{n:"所得税預り金",g:"負債",d:"給料から天引きして、あとで国に納める所得税。預かっているだけなので負債。"}),
     JR(`給料 ${yn(g)}円のうち、所得税 ${yn(tx)}円を差し引いた残りを現金で支払った。`,[["給料",g]],[["所得税預り金",tx],["現金",g-tx]],["立替金","預り金"]),
     JR(`商品 ${yn(sv)}円を売り上げ、代金は自治体発行の商品券で受け取った。`,[["受取商品券",sv]],[["売上",sv]],["現金","売掛金"])]}}
  ]},
 {id:"c5",no:5,month:"6月",title:"手形と電子記録債権",story:"大口の取引先ができた!支払いは手形や電子記録で…と言われて、きみは固まった。",color:"#1f6f8a",
  lessons:[
   {id:"c5l1",name:"約束手形",make:lv=>{const a=A(lv,100000,400000),b=A(lv,80000,300000),c=A(lv,50000,200000);return[
     TALK([["tencho","「何月何日に払います」と約束した紙が約束手形だよ。"],["niya","紙で約束とか昭和で草"]],{n:"受取手形・支払手形",g:"",d:"手形を<b>もらった</b> → 受取手形(資産)<br>手形を<b>振り出した</b> → 支払手形(負債)"}),
     JR(`商品 ${yn(a)}円を売り上げ、代金は得意先振出の約束手形で受け取った。`,[["受取手形",a]],[["売上",a]],["支払手形","売掛金"]),
     JR(`商品 ${yn(b)}円を仕入れ、代金は約束手形を振り出して支払った。`,[["仕入",b]],[["支払手形",b]],["受取手形","買掛金"]),
     S("支払手形"),
     JR(`受け取っていた約束手形 ${yn(c)}円が満期になり、当座預金口座に入金された。`,[["当座預金",c]],[["受取手形",c]],["支払手形","売上"]),
     JR(`振り出していた約束手形 ${yn(c)}円が満期になり、当座預金口座から支払われた。`,[["支払手形",c]],[["当座預金",c]],["受取手形","仕入"])]}},
   {id:"c5l2",name:"電子記録債権",make:lv=>{const a=A(lv,100000,400000),b=A(lv,80000,300000);return[
     TALK([["robo","ピピッ。手形ノ電子版。「電子記録債権」デス。"],["tencho","ネット上で記録するから、紙をなくす心配がないんだよ。"]],{n:"電子記録債権・債務",g:"",d:"売掛金を電子記録した → 電子記録債権(資産)<br>買掛金を電子記録した → 電子記録債務(負債)"}),
     JR(`売掛金 ${yn(a)}円について、電子記録債権の発生記録が行われた。`,[["電子記録債権",a]],[["売掛金",a]],["受取手形","電子記録債務"]),
     JR(`買掛金 ${yn(b)}円について、電子記録債務の発生記録を行った。`,[["買掛金",b]],[["電子記録債務",b]],["支払手形","電子記録債権"]),
     JR(`電子記録債権 ${yn(a)}円の支払期日が来て、普通預金口座に入金された。`,[["普通預金",a]],[["電子記録債権",a]],["売掛金","受取手形"]),
     MC("電子記録債務はどのグループ?",["負債","資産","費用"],"負債","あとで払う義務なので負債。")]}},
   {id:"c5l3",name:"手形の貸し借り・クレジット",make:lv=>{const a=A(lv,100000,500000),s=A(lv,20000,100000),r=rpick([2,3,4,5]),f=Math.round(s*r/100);return[
     TALK([["tencho","お金を貸すときに、借用書のかわりに手形を受け取ることもあるんだ。"]],{n:"手形貸付金・手形借入金",g:"",d:"手形を受け取って貸した → 手形貸付金(資産)<br>手形を渡して借りた → 手形借入金(負債)"}),
     JR(`取引先に現金 ${yn(a)}円を貸し付け、同額の約束手形を受け取った。`,[["手形貸付金",a]],[["現金",a]],["受取手形","貸付金"]),
     JR(`銀行から ${yn(a)}円を借り入れ、約束手形を振り出して当座預金に入金された。`,[["当座預金",a]],[["手形借入金",a]],["支払手形","借入金"]),
     TALK([["gou","お客さんがカードで払ったッス!"],["luna","…カード会社から入るまでは「クレジット売掛金」。手数料も引かれる。"]],{n:"クレジット売掛金",g:"資産",d:"クレジットカードで売り上げた代金。カード会社への手数料は「支払手数料」(費用)。"}),
     CALC(`商品 ${yn(s)}円をクレジットカードで売り上げた。カード会社の手数料は ${r}%。手数料はいくら?`,"支払手数料",f,`${yn(s)} × ${r}% = ${yn(f)}`),
     JR(`商品 ${yn(s)}円をクレジット払いで売り上げた。手数料 ${yn(f)}円は売上計上時に計上する。`,[["クレジット売掛金",s-f],["支払手数料",f]],[["売上",s]],["売掛金","現金"])]}}
  ]},
 {id:"c6",no:6,month:"7月",title:"固定資産",story:"店の配達用に車を買い、倉庫も借りた。長く使うものの記録を覚えよう。",color:"#7a5a1a",
  lessons:[
   {id:"c6l1",name:"買うとき",make:lv=>{const p=A(lv,1000000,5000000),f1=A(lv,20000,100000),f2=A(lv,10000,60000),c=A(lv,800000,2000000),d=A(lv,100000,400000);return[
     TALK([["gou","配達用の車、ついに来たッス!"],["tencho","買うときにかかった手数料も、車の値段に入れるんだよ。"]],{n:"取得原価",g:"",d:"本体価格+付随費用(登録料・手数料・運送費など)<br>= 固定資産の金額"}),
     CALC(`配達用の車 ${yn(p)}円を購入し、登録手数料 ${yn(f1)}円と納車費用 ${yn(f2)}円もかかった。車両運搬具の金額は?`,"車両運搬具",p+f1+f2,`${yn(p)}+${yn(f1)}+${yn(f2)}=${yn(p+f1+f2)}。付随費用も含める。`),
     JR(`車 ${yn(p)}円を購入し、付随費用 ${yn(f1+f2)}円とあわせて普通預金から支払った。`,[["車両運搬具",p+f1+f2]],[["普通預金",p+f1+f2]],["備品","支払手数料"]),
     JR(`倉庫用の建物 ${yn(c)}円を購入し、代金は月末払いとした。`,[["建物",c]],[["未払金",c]],["買掛金","土地"]),
     JR(`倉庫を借りるにあたり、敷金 ${yn(d)}円を普通預金から支払った。`,[["差入保証金",d]],[["普通預金",d]],["支払家賃","前払金"]),
     S("車両運搬具")]}},
   {id:"c6l2",name:"減価償却",make:lv=>{const n=rpick([4,5,6,8,10]),c=n*12*(lv>=2?rnd(500,2000)*10:rnd(5,20)*1000),y=c/n,m=rpick([3,4,6,8,9]),ym=c/n*m/12;return[
     TALK([["luna","…ものは使うと価値が減る。その分を毎年、費用にする。それが減価償却。"],["niya","人間も年々減価償却されてて草"]],{n:"減価償却(定額法)",g:"",d:"1年分の減価償却費 = 取得原価 ÷ 耐用年数<br>(残存価額ゼロのとき)"}),
     CALC(`備品 ${yn(c)}円、耐用年数 ${n}年、残存価額ゼロ。1年分の減価償却費は?`,"減価償却費",y,`${yn(c)} ÷ ${n} = ${yn(y)}`),
     TALK([["tencho","減った分は、備品から直接引かずに「減価償却累計額」に積み上げていくんだよ。これを間接法っていうの。"]],null),
     JR(`決算。備品の減価償却費 ${yn(y)}円を間接法で計上する。`,[["減価償却費",y]],[["減価償却累計額",y]],["備品","未払金"]),
     CALC(`期中に備品 ${yn(c)}円を取得し、決算まで ${m}か月使った。耐用年数 ${n}年・残存ゼロの月割りの減価償却費は?`,"減価償却費",ym,`${yn(c)} ÷ ${n} × ${m}/12 = ${yn(ym)}`),
     MC("間接法で、減価償却累計額は仕訳のどちら側に書く?",["右(貸方)","左(借方)"],"右(貸方)","資産の価値が減るのを右側に積み上げる。")]}},
   {id:"c6l3",name:"売るとき",make:lv=>{const c=A(lv,400000,1000000),acc=Math.round(c*rpick([.4,.5,.6])/1000)*1000,bv=c-acc,gain=Math.random()<.5,p=gain?bv+A(lv,10000,60000):Math.max(1000,bv-A(lv,10000,60000)),r=A(lv,10000,60000);
     const L=[["減価償却累計額",acc],["未収入金",p]],R=[["備品",c]];if(gain)R.push(["固定資産売却益",p-bv]);else L.push(["固定資産売却損",bv-p]);return[
     TALK([["tencho","古い棚を売ることにしたよ。帳簿の値段より高く売れたら「売却益」、安かったら「売却損」だね。"]],{n:"帳簿価額",g:"",d:"帳簿価額 = 取得原価 − 減価償却累計額<br>売った値段 − 帳簿価額 = 売却益(損)"}),
     CALC(`備品の取得原価 ${yn(c)}円、減価償却累計額 ${yn(acc)}円。帳簿価額は?`,"帳簿価額",bv,`${yn(c)} − ${yn(acc)} = ${yn(bv)}`),
     MC(`帳簿価額 ${yn(bv)}円の備品を ${yn(p)}円で売った。出てくる科目は?`,["固定資産売却益","固定資産売却損"],gain?"固定資産売却益":"固定資産売却損",gain?"帳簿価額より高く売れた → 売却益(収益)":"帳簿価額より安く売った → 売却損(費用)"),
     JR(`備品(取得原価 ${yn(c)}円、減価償却累計額 ${yn(acc)}円)を ${yn(p)}円で売却し、代金は月末に受け取る。`,L,R,[gain?"固定資産売却損":"固定資産売却益","現金"]),
     JR(`配達用の車の故障を修理し、修理代 ${yn(r)}円を現金で支払った。`,[["修繕費",r]],[["現金",r]],["車両運搬具","減価償却費"])]}}
  ]},
 {id:"c7",no:7,month:"8月",title:"税金",story:"店に届いた封筒の山。消費税、法人税、固定資産税…税金にも仕訳がある!",color:"#8a2a4a",
  lessons:[
   {id:"c7l1",name:"消費税",make:lv=>{const a=A(lv,100000,250000),ta=Math.round(a*.1),b=a+A(lv,100000,300000),tb=Math.round(b*.1);return[
     TALK([["gou","商品の値段に10%足して払ってるッス!この10%、どうするんスか!?"],["luna","…税抜方式。払った消費税は「仮払消費税」、もらった消費税は「仮受消費税」。"]],{n:"消費税(税抜方式)",g:"",d:"仕入れで払った10% → 仮払消費税(資産)<br>売上で受け取った10% → 仮受消費税(負債)"}),
     JR(`商品 ${yn(a)}円(税抜)を仕入れ、消費税10%とあわせて掛けとした。`,[["仕入",a],["仮払消費税",ta]],[["買掛金",a+ta]],["仮受消費税","現金"]),
     JR(`商品 ${yn(b)}円(税抜)を売り上げ、消費税10%とあわせて掛けとした。`,[["売掛金",b+tb]],[["売上",b],["仮受消費税",tb]],["仮払消費税","現金"]),
     SPOT(`商品 ${yn(b)}円(税抜)を売り上げ、消費税10%とあわせて掛けとした。`,[["売掛金",yn(b+tb),"売上",yn(b)],["—","","仮払消費税",yn(tb)]],[1,2],"売上で受け取った消費税は「仮受消費税」。"),
     CALC(`仮受消費税 ${yn(tb)}円、仮払消費税 ${yn(ta)}円。納める消費税は?`,"未払消費税",tb-ta,`${yn(tb)} − ${yn(ta)} = ${yn(tb-ta)}`),
     JR(`決算。仮受消費税 ${yn(tb)}円と仮払消費税 ${yn(ta)}円を相殺し、納付額を計上する。`,[["仮受消費税",tb]],[["仮払消費税",ta],["未払消費税",tb-ta]],["租税公課","現金"])]}},
   {id:"c7l2",name:"法人税",make:lv=>{const half=A(lv,100000,400000),tot=half+A(lv,100000,400000);return[
     TALK([["tencho","会社のもうけにかかる税金が法人税だよ。年の途中で半分くらい先に払うんだ。"]],{n:"法人税等",g:"",d:"途中で払った → 仮払法人税等(資産)<br>決算で年間の額が決まる → 法人税等(費用)<br>残りを後で払う → 未払法人税等(負債)"}),
     JR(`法人税等の中間申告を行い、${yn(half)}円を普通預金から納付した。`,[["仮払法人税等",half]],[["普通預金",half]],["法人税等","租税公課"]),
     CALC(`年間の法人税等は ${yn(tot)}円、中間納付は ${yn(half)}円。あと払う額は?`,"未払法人税等",tot-half,`${yn(tot)} − ${yn(half)} = ${yn(tot-half)}`),
     JR(`決算。法人税等が ${yn(tot)}円と決まった。中間納付額は ${yn(half)}円。`,[["法人税等",tot]],[["仮払法人税等",half],["未払法人税等",tot-half]],["租税公課","未払金"]),
     JR(`未払法人税等 ${yn(tot-half)}円を普通預金から納付した。`,[["未払法人税等",tot-half]],[["普通預金",tot-half]],["法人税等","仮払法人税等"])]}},
   {id:"c7l3",name:"租税公課と印紙",make:lv=>{const a=A(lv,30000,120000),b=rpick([2000,4000,6000,10000]),c=Math.round(b/2/100)*100||200;return[
     TALK([["tencho","お店の土地や建物にかかる固定資産税、契約書に貼る収入印紙。これは「租税公課」だよ。"]],{n:"租税公課",g:"費用",d:"固定資産税・収入印紙・自動車税など、費用になる税金。"}),
     JR(`固定資産税 ${yn(a)}円を現金で納付した。`,[["租税公課",a]],[["現金",a]],["法人税等","未払金"]),
     JR(`収入印紙 ${yn(b)}円分を購入し、現金で支払った。`,[["租税公課",b]],[["現金",b]],["通信費","消耗品費"]),
     TALK([["luna","…決算のとき使ってない印紙や切手が残ってたら、「貯蔵品」に振り替える。"]],{n:"貯蔵品",g:"資産",d:"決算日に残っている未使用の印紙・切手。資産として次期に繰り越す。"}),
     JR(`決算日に、未使用の収入印紙 ${yn(c)}円分が残っていた。`,[["貯蔵品",c]],[["租税公課",c]],["消耗品費","通信費"]),
     MC("法人税等の中間納付で使う科目は?",["仮払法人税等","租税公課","未払法人税等"],"仮払法人税等","まだ年間の額が決まっていないから「仮払」。")]}}
  ]},
 {id:"c8",no:8,month:"9月",title:"株式会社のしくみ",story:"よね屋を株式会社にすることに!株を発行して、もうけは株主に配当する。",color:"#2a6a3a",
  lessons:[
   {id:"c8l1",name:"株を発行する",make:lv=>{const pr=rpick([10000,20000,50000,60000]),n=rpick([50,100,200,300]),t=pr*n;return[
     TALK([["tencho","会社を作るときは株を発行して、出してもらったお金は「資本金」にするんだよ。"]],{n:"資本金",g:"純資産",d:"株主から出してもらったお金。返さなくていいお金なので純資産。"}),
     CALC(`1株 ${yn(pr)}円で ${n}株を発行した。払い込まれた金額は?`,"資本金",t,`${yn(pr)} × ${n} = ${yn(t)}`),
     JR(`株式 ${n}株を1株 ${yn(pr)}円で発行し、全額が普通預金に払い込まれた。`,[["普通預金",t]],[["資本金",t]],["借入金","繰越利益剰余金"]),
     S("資本金"),
     MC("増資で株式を追加発行し、当座預金に入金された。右(貸方)の科目は?",["資本金","借入金","売上"],"資本金","株主からのお金は資本金。")]}},
   {id:"c8l2",name:"もうけと配当",make:lv=>{const p=A(lv,500000,2000000),d=A(lv,100000,400000),rr=Math.round(d/10);return[
     TALK([["tencho","1年のもうけ(当期純利益)は「繰越利益剰余金」にためていくんだよ。"],["niya","ため込み勢で草"]],{n:"繰越利益剰余金",g:"純資産",d:"会社がためてきたもうけ。ここから株主に配当する。"}),
     JR(`決算。当期純利益 ${yn(p)}円を損益勘定から繰越利益剰余金に振り替えた。`,[["損益",p]],[["繰越利益剰余金",p]],["資本金","売上"]),
     TALK([["luna","…配当するときは、配当額の10分の1を「利益準備金」として積み立てる。決まり。"]],{n:"利益準備金",g:"純資産",d:"配当のときに積み立てる準備金。配当額の1/10(上限あり)。"}),
     CALC(`株主に ${yn(d)}円の配当をする。積み立てる利益準備金は?`,"利益準備金",rr,`${yn(d)} × 1/10 = ${yn(rr)}`),
     JR(`株主総会で、配当 ${yn(d)}円、利益準備金の積み立て ${yn(rr)}円が決まった。`,[["繰越利益剰余金",d+rr]],[["未払配当金",d],["利益準備金",rr]],["資本金","現金"]),
     JR(`未払配当金 ${yn(d)}円を普通預金から支払った。`,[["未払配当金",d]],[["普通預金",d]],["繰越利益剰余金","利益準備金"])]}},
   {id:"c8l3",name:"損失が出たとき",make:lv=>{const l=A(lv,100000,600000);return[
     TALK([["gou","今年は赤字ッス…!"],["luna","…赤字……(ふらっ)"],["tencho","あらまぁ。損失のときは振り替えが逆になるんだよ。"]],null),
     JR(`決算。当期純損失 ${yn(l)}円を繰越利益剰余金に振り替えた。`,[["繰越利益剰余金",l]],[["損益",l]],["資本金","売上"]),
     MC("当期純利益を振り替えるとき、繰越利益剰余金はどっち側?",["右(貸方)","左(借方)"],"右(貸方)","純資産が増えるので右。損失のときは左。"),
     S("利益準備金"),S("未払配当金")]}}
  ]},
 {id:"c9",no:9,month:"10月",title:"伝票と帳簿",story:"取引が増えて、仕訳帳だけでは追いつかない。伝票と補助簿で手分けしよう。",color:"#4a4a6a",
  lessons:[
   {id:"c9l1",name:"3つの伝票",make:lv=>{const a=A(lv,50000,150000),c=Math.round(a*.4/1000)*1000||1000;return[
     TALK([["robo","ピピッ。伝票ハ3種類。入金伝票・出金伝票・振替伝票。"]],{n:"3伝票制",g:"",d:"現金が入った → 入金伝票(借方は必ず現金)<br>現金が出た → 出金伝票(貸方は必ず現金)<br>現金が動かない → 振替伝票"}),
     MC(`「売掛金 ${yn(a)}円を現金で回収した」はどの伝票?`,["入金伝票","出金伝票","振替伝票"],"入金伝票","現金が入ったので入金伝票。"),
     MC(`「消耗品 ${yn(c)}円を現金で買った」はどの伝票?`,["出金伝票","入金伝票","振替伝票"],"出金伝票","現金が出たので出金伝票。"),
     MC(`「商品 ${yn(a)}円を掛けで仕入れた」はどの伝票?`,["振替伝票","出金伝票","入金伝票"],"振替伝票","現金が動かない取引は振替伝票。"),
     TALK([["tencho","一部だけ現金の取引は、いったん全部掛けにして、すぐ現金で払ったと考えると書きやすいよ。"]],null),
     JR(`商品 ${yn(a)}円を仕入れ、${yn(c)}円は現金、残りは掛けとした。振替伝票の仕訳は?(いったん全額掛けとする方法)`,[["仕入",a]],[["買掛金",a]],["現金","売掛金"]),
     MC("入金伝票に「売上」と書いてあった。省略されている借方の科目は?",["現金","売掛金","普通預金"],"現金","入金伝票の借方は必ず現金。")]}},
   {id:"c9l2",name:"補助簿",make:lv=>[
     TALK([["luna","…仕訳帳と総勘定元帳が主要簿。くわしく記録するのが補助簿。"]],{n:"補助簿",g:"",d:"現金出納帳・当座預金出納帳・仕入帳・売上帳・<br>売掛金元帳・買掛金元帳・商品有高帳など"}),
     MC("得意先ごとの売掛金の残高を記録する補助簿は?",["売掛金元帳","売上帳","商品有高帳"],"売掛金元帳","得意先ごと=売掛金元帳(得意先元帳)。"),
     MC("商品ごとの受け入れ・払い出し・残高を記録する補助簿は?",["商品有高帳","仕入帳","買掛金元帳"],"商品有高帳","数量と単価で在庫を管理する帳簿。"),
     MC("小切手を振り出して買掛金を支払った。記入する補助簿は?",["当座預金出納帳と買掛金元帳","現金出納帳と仕入帳","売上帳と売掛金元帳"],"当座預金出納帳と買掛金元帳","当座預金が減る+買掛金が減る。"),
     MC("商品を掛けで売り上げた。記入しない補助簿は?",["仕入帳","売上帳","売掛金元帳","商品有高帳"],"仕入帳","売上帳・売掛金元帳・商品有高帳には書くが、仕入帳には書かない。")]},
   {id:"c9l3",name:"試算表",make:lv=>{const v=[A(lv,100000,300000),A(lv,200000,600000),A(lv,50000,150000)],w=[A(lv,100000,300000)];w.push(v[0]+v[1]+v[2]-w[0]);return[
     TALK([["robo","ピピッ。試算表デ、借方ト貸方ノ合計ガ一致スルカ確カメマス。"]],{n:"試算表",g:"",d:"総勘定元帳の金額を集めた表。<br>借方合計 = 貸方合計 にならなければ、どこかにミスがある。"}),
     CALC(`試算表の借方:現金 ${yn(v[0])}円、仕入 ${yn(v[1])}円、給料 ${yn(v[2])}円。借方合計は?`,"借方合計",v[0]+v[1]+v[2],`${yn(v[0])}+${yn(v[1])}+${yn(v[2])}`),
     CALC(`借方合計 ${yn(v[0]+v[1]+v[2])}円。貸方は買掛金 ${yn(w[0])}円と売上だけ。売上はいくら?`,"売上",w[1],`${yn(v[0]+v[1]+v[2])} − ${yn(w[0])} = ${yn(w[1])}`),
     MC("試算表の合計が一致していても見つからないミスは?",["仕訳の科目をまちがえた","借方だけ転記をわすれた","金額を片方だけまちがえた"],"仕訳の科目をまちがえた","左右に同じ金額で書かれていると、合計は一致してしまう。")]}}
  ]},
 {id:"c10",no:10,month:"3月・決算",title:"決算",story:"1年の締めくくり!帳簿を整えて、今年のもうけを計算しよう。最後の大仕事だ。",color:"#8a1f1f",
  lessons:[
   {id:"c10l1",name:"売上原価",make:lv=>{const b=A(lv,50000,150000),p=A(lv,500000,1200000),e=A(lv,40000,160000);return[
     TALK([["tencho","売れた商品の原価=売上原価を出すために、在庫を調整するよ。合言葉は「しーくりくりしー」。"],["niya","呪文で草"]],{n:"しーくりくりしー",g:"",d:"仕入 / 繰越商品 (期首の在庫を仕入へ)<br>繰越商品 / 仕入 (期末の在庫を仕入から)"}),
     JR(`決算。期首商品棚卸高 ${yn(b)}円を仕入勘定に振り替えた。`,[["仕入",b]],[["繰越商品",b]],["売上","現金"]),
     JR(`決算。期末商品棚卸高 ${yn(e)}円を繰越商品に振り替えた。`,[["繰越商品",e]],[["仕入",e]],["売上","買掛金"]),
     CALC(`期首商品 ${yn(b)}円、当期仕入 ${yn(p)}円、期末商品 ${yn(e)}円。売上原価は?`,"売上原価",b+p-e,`${yn(b)}+${yn(p)}−${yn(e)}=${yn(b+p-e)}`),
     S("繰越商品")]}},
   {id:"c10l2",name:"貸倒れと見越し・繰延べ",make:lv=>{const ar=A(lv,300000,900000),pc=rpick([1,2,3]),bal=Math.round(ar*pc/100*rpick([.3,.5])/100)*100,need=Math.round(ar*pc/100),ins=rpick([12000,24000,36000]),pm=rpick([3,4,6,8]),pre=ins/12*pm,it=A(lv,3000,12000),rent=A(lv,30000,90000);return[
     TALK([["luna","…売掛金が回収できなくなるかも。だから先に「貸倒引当金」を見積もっておく。"]],{n:"貸倒引当金(差額補充法)",g:"",d:"見積額 = 売掛金 × 設定率<br>繰入額 = 見積額 − 引当金の残高"}),
     CALC(`売掛金 ${yn(ar)}円に ${pc}%の貸倒引当金を設定する。引当金の残高は ${yn(bal)}円。繰入額は?`,"貸倒引当金繰入",need-bal,`${yn(ar)}×${pc}%=${yn(need)}、${yn(need)}−${yn(bal)}=${yn(need-bal)}`),
     JR(`決算。貸倒引当金を ${yn(need-bal)}円繰り入れた。`,[["貸倒引当金繰入",need-bal]],[["貸倒引当金",need-bal]],["売掛金","貸倒損失"]),
     TALK([["tencho","来年の分まで先に払った保険料は、今年の費用じゃないから「前払費用」にするんだよ。"]],{n:"経過勘定",g:"",d:"費用の前払い → 前払費用 / 費用の未払い → 未払費用<br>収益の前受け → 前受収益 / 収益の未収 → 未収収益"}),
     CALC(`1年分の保険料 ${yn(ins)}円を支払った。そのうち ${pm}か月分は来年の分。前払分は?`,"前払費用",pre,`${yn(ins)} × ${pm}/12 = ${yn(pre)}`),
     JR(`決算。支払保険料のうち ${yn(pre)}円は次期の分である。`,[["前払費用",pre]],[["支払保険料",pre]],["未払費用","前受収益"]),
     JR(`決算。借入金の利息 ${yn(it)}円がまだ支払われていない。`,[["支払利息",it]],[["未払費用",it]],["前払費用","借入金"]),
     JR(`決算。受け取った家賃のうち ${yn(rent)}円は次期の分である。`,[["受取家賃",rent]],[["前受収益",rent]],["未収収益","現金"])]}},
   {id:"c10l3",name:"決算整理のしあげ",make:lv=>{const st=A(lv,1000,5000),od=A(lv,20000,100000),rev=A(lv,1500000,3000000),exp=rev-A(lv,200000,600000);return[
     TALK([["gou","いよいよラスト1レッスンッス!"],["niya","ここまで来て落ちたら草"]],null),
     JR(`決算。購入時に通信費とした郵便切手のうち ${yn(st)}円分が残っている。`,[["貯蔵品",st]],[["通信費",st]],["消耗品費","租税公課"]),
     JR(`決算。当座預金の残高が ${yn(od)}円のマイナスになっている。`,[["当座預金",od]],[["当座借越",od]],["借入金","普通預金"]),
     S("当座借越"),
     CALC(`収益の合計 ${yn(rev)}円、費用の合計 ${yn(exp)}円。当期純利益は?`,"当期純利益",rev-exp,`${yn(rev)} − ${yn(exp)} = ${yn(rev-exp)}`),
     MC("決算で、前払費用はどのグループ?",["資産","負債","費用"],"資産","先に払った分のサービスを受ける権利=資産。")]}}
  ]}
);
Object.assign(BOSSN,{c4:"取り立て屋",c5:"手形の番人",c6:"減価償却の亡霊",c7:"税の門番",c8:"うるさい株主",c9:"伝票の山",c10:"決算の大魔王"});

/* ---------- キャスト(あとで割り当てを変えやすいように1か所にまとめる) ----------
   set: アバター画像の接頭辞(AVSのキー "set_表情")。null なら頭文字の丸で表示。
   face: ふだんの表情。CHCAST: 章ごとの役割 react=正解/不正解のリアクション担当, spot=間違い探しの出題者 */
const CAST={
  me:{n:"きみ",col:"#39ff9a",set:null,alias:["きみ"]},
  tencho:{n:"店長",col:"#c45a8c",set:"yone",face:"tsujo",alias:["店長","ばあちゃん","ヨネばあちゃん"]},
  luna:{n:"ルナ",col:"#b49cff",set:"luna",face:"jito"},
  gou:{n:"ゴウ",col:"#ff7a4d",set:"gou",face:"nekketsu"},
  robo:{n:"カンジョー2号",col:"#6fb6ff",set:"robo",face:"tsujo",alias:["先輩"]},
  niya:{n:"ニヤ豆",col:"#b6d84a",set:"niya",face:"nichaa"},
  pon:{n:"ポン吉",col:"#8a5a3b",set:"pon",face:"tsujo"}
};
const CHCAST={
  c1:{react:"gou",spot:"robo"},c2:{react:"luna",spot:"robo"},c3:{react:"niya",spot:"robo"},c4:{react:"luna",spot:"robo"},c5:{react:"robo",spot:"robo"},
  c6:{react:"gou",spot:"robo"},c7:{react:"niya",spot:"robo"},c8:{react:"luna",spot:"robo"},c9:{react:"robo",spot:"robo"},c10:{react:"niya",spot:"robo"}
};
const REACT={
  niya:{ok:[["は?まぐれ乙","aseri"],["…まあ、やるじゃん(震え声)","konwaku"],["正解とか草","kusa"]],ng:[["借方と貸方逆で草ァ!","kusa"],["エアプ乙wwwww","www"],["その仕訳、ニチャア…","nichaa"]]},
  luna:{ok:[["…悪くない","jito"],["ふーん。やるじゃん","akire"],["…正解。ねむ","nemui"]],ng:[["…それ、ちがう","dokuzetsu"],["はぁ…","akire"],["…見てられない","keno"]]},
  gou:{ok:[["ナイス仕訳!その調子だ!","nekketsu"],["見事な貸借一致だ!","doya"],["感動した!","kanrui"]],ng:[["ドンマイ!もう1セットだ!","kintore"],["気合いだ気合い!","katsu"],["くっ…悔しいな!","naki"]]},
  robo:{ok:[["ピピッ。セイカイ","seikai"],["カンペキデス","doya"]],ng:[["ERROR…ヒダリトミギ…","error"],["…ワタシト同ジミス","miss"]]}
};
/* ---------- 第11章〜第14章 ---------- */
Object.assign(ACCT,{小口現金:"資産",雑費:"費用",社会保険料預り金:"負債",法定福利費:"費用",償却債権取立益:"収益"});
/* 表を埋める問題:cells は 文字列/数値(そのまま表示) または {a:答え} */
const TBL=(q,cols,rows,ex,title)=>({t:"tbl",q,cols,rows,ex,title});
const B_=a=>({a});
/* 証ひょう(請求書など)の見た目 */
function voucher(kind,from,lines,foot){
  return `<div class="vch"><div class="vchh"><b>${kind}</b><small>${from}</small></div><table>${lines.map(l=>`<tr><td>${l[0]}</td><td class="n">${l[1]}</td></tr>`).join("")}</table>${foot?`<div class="vchf">${foot}</div>`:""}</div>`;
}
/* 商品有高帳(移動平均法)のシナリオ:単価が割り切れる数字をさがす */
function mvScenario(lv){
  for(let k=0;k<4000;k++){
    const q0=rnd(2,6)*10,p0=rnd(8,30)*(lv>=2?10:100),q1=rnd(2,8)*10,p1=p0+rnd(-4,6)*(lv>=2?10:100);
    if(p1<=0||p1===p0)continue;const Q1=q0+q1,V1=q0*p0+q1*p1;if(V1%Q1)continue;const u1=V1/Q1;
    const q2=rnd(1,Math.floor(Q1/10)-1)*10;if(q2<=0||q2>=Q1)continue;const Qa=Q1-q2,Va=Qa*u1;
    const q3=rnd(2,6)*10,p3=u1+rnd(-3,5)*(lv>=2?10:100);if(p3<=0)continue;const Q2=Qa+q3,V2=Va+q3*p3;if(V2%Q2)continue;const u2=V2/Q2;
    const q4=rnd(1,Math.floor(Q2/10)-1)*10;if(q4<=0||q4>=Q2)continue;
    return{q0,p0,q1,p1,Q1,u1,V1,q2,Qa,Va,q3,p3,Q2,u2,V2,q4,Qb:Q2-q4,Vb:(Q2-q4)*u2,cogs:q2*u1+q4*u2};
  }
  return mvScenario(0);
}
function mvTable(m,blankAll){
  const b=v=>B_(v);
  const cols=["日付","摘要","受入数量","受入単価","受入金額","払出数量","払出単価","払出金額","残高数量","残高単価","残高金額"];
  const rows=[
    ["1","前月繰越",m.q0,m.p0,m.q0*m.p0,"","","",m.q0,m.p0,m.q0*m.p0],
    ["5","仕入",m.q1,m.p1,m.q1*m.p1,"","","",blankAll?b(m.Q1):m.Q1,b(m.u1),b(m.V1)],
    ["12","売上","","","",m.q2,b(m.u1),b(m.q2*m.u1),blankAll?b(m.Qa):m.Qa,blankAll?b(m.u1):m.u1,b(m.Va)],
    ["20","仕入",m.q3,m.p3,m.q3*m.p3,"","","",blankAll?b(m.Q2):m.Q2,b(m.u2),b(m.V2)],
    ["25","売上","","","",m.q4,b(m.u2),b(m.q4*m.u2),blankAll?b(m.Qb):m.Qb,blankAll?b(m.u2):m.u2,b(m.Vb)]];
  return{cols,rows};
}
/* 精算表のシナリオ */
function wsScenario(lv){
  for(let k=0;k<500;k++){
    const AR=rnd(30,90)*10000,bal=rnd(1,Math.floor(AR*0.02/1000))*1000-(lv>=2?rnd(1,9)*100:0),need=AR*0.02,n=rpick([5,6,8,10]),dep=rnd(4,12)*10000,C=dep*n,Acc=dep*rpick([1,2,3]),
      B0=rnd(5,15)*10000+(lv>=2?rnd(1,9)*1000:0),E=rnd(5,15)*10000+(lv>=2?rnd(1,9)*1000:0),AP=rnd(20,60)*10000,Cap=rpick([1000000,1500000,2000000]),RE=rnd(10,40)*10000,
      S=rnd(250,450)*10000,P=Math.round(S*rpick([.55,.6,.65])/10000)*10000,G=rnd(40,90)*10000,I=rnd(2,6)*12000,pm=rpick([3,4,6,8]),pre=I/12*pm;
    if(bal<=0||bal>=need)continue;
    const cr=bal+Acc+AP+Cap+RE+S,drOther=AR+B0+C+P+G+I,X=cr-drOther;if(X<100000)continue;
    const cogs=P+B0-E,NI=S-cogs-G-(I-pre)-(need-bal)-dep;if(NI<=50000)continue;
    return{AR,bal,need,n,dep,C,Acc,B0,E,AP,Cap,RE,S,P,G,I,pm,pre,X,cogs,NI};
  }
  return wsScenario(0);
}
/* mode: "adj"=修正記入欄だけ空欄 / "fs"=損益・貸借欄が空欄 / "all"=修正・損益・貸借ぜんぶ空欄 */
function wsTable(w,mode){
  const A_=mode==="adj"||mode==="all",F_=mode==="fs"||mode==="all";
  const adj=(v)=>v===""?"":(A_?B_(v):v),fs=(v)=>v===""?"":(F_?B_(v):v);
  const R=(name,tbD,tbC,aD,aC,pD,pC,bD,bC)=>[name,tbD,tbC,adj(aD),adj(aC),fs(pD),fs(pC),fs(bD),fs(bC)];
  const cols=["勘定科目","試算表 借方","試算表 貸方","修正 借方","修正 貸方","損益 借方","損益 貸方","貸借 借方","貸借 貸方"];
  const rows=[
    R("現金",w.X,"","","","","",w.X,""),
    R("売掛金",w.AR,"","","","","",w.AR,""),
    R("貸倒引当金","",w.bal,"",w.need-w.bal,"","","",w.need),
    R("繰越商品",w.B0,"",w.E,w.B0,"","",w.E,""),
    R("備品",w.C,"","","","","",w.C,""),
    R("減価償却累計額","",w.Acc,"",w.dep,"","","",w.Acc+w.dep),
    R("買掛金","",w.AP,"","","","","",w.AP),
    R("資本金","",w.Cap,"","","","","",w.Cap),
    R("繰越利益剰余金","",w.RE,"","","","","",w.RE),
    R("売上","",w.S,"","","",w.S,"",""),
    R("仕入",w.P,"",w.B0,w.E,w.cogs,"","",""),
    R("給料",w.G,"","","",w.G,"","",""),
    R("支払保険料",w.I,"","",w.pre,w.I-w.pre,"","",""),
    R("貸倒引当金繰入","","",w.need-w.bal,"",w.need-w.bal,"","",""),
    R("減価償却費","","",w.dep,"",w.dep,"","",""),
    R("前払保険料","","",w.pre,"","","",w.pre,""),
    R("当期純利益","","","","",w.NI,"","",w.NI)];
  /* 当期純利益は修正記入欄を使わない */
  return{cols,rows};
}
function wsNote(w){return`<b>決算整理事項</b><br>① 期末商品棚卸高 ${yn(w.E)}円<br>② 売掛金の期末残高に対して2%の貸倒引当金を設定する(差額補充法)<br>③ 備品の減価償却:定額法、耐用年数${w.n}年、残存価額ゼロ<br>④ 支払保険料のうち ${yn(w.pre)}円は次期の分(前払保険料)`}

ROAD.push(
 {id:"c11",no:11,month:"4月・2年目",title:"小口現金と訂正",story:"2年目スタート!細かい支払いの管理と、去年のミスの後始末から。",color:"#3a5a8a",
  lessons:[
   {id:"c11l1",name:"小口現金",make:lv=>{const f=rpick([30000,50000,100000]),t=A(lv,2000,9000),r=A(lv,1000,6000),c=A(lv,1000,5000),z=A(lv,500,2000),u=t+r+c+z;return[
     TALK([["tencho","切手やお茶菓子みたいな細かい支払いは、係の人に少しお金を預けておくんだよ。"],["robo","ピピッ。定額資金前渡法。使ッタ分ダケ補給シマス"]],{n:"小口現金",g:"資産",d:"小口係に前渡ししたお金。<br>使った報告を受けたら費用に、使った分だけ補給する。"}),
     JR(`小口現金係に、小切手 ${yn(f)}円を振り出して前渡しした。`,[["小口現金",f]],[["当座預金",f]],["現金","普通預金"]),
     JR(`小口現金係から、通信費 ${yn(t)}円・旅費交通費 ${yn(r)}円・消耗品費 ${yn(c)}円・雑費 ${yn(z)}円を支払ったと報告を受けた。`,[["通信費",t],["旅費交通費",r],["消耗品費",c],["雑費",z]],[["小口現金",u]],["現金","当座預金"]),
     CALC(`使った金額は 通信費 ${yn(t)}円・旅費交通費 ${yn(r)}円・消耗品費 ${yn(c)}円・雑費 ${yn(z)}円。補給する金額は?`,"補給額",u,`${yn(t)}+${yn(r)}+${yn(c)}+${yn(z)}=${yn(u)}(使った分だけ補給)`),
     JR(`報告された ${yn(u)}円と同額の小切手を振り出して、小口現金を補給した。`,[["小口現金",u]],[["当座預金",u]],["現金","雑費"]),
     S("小口現金")]}},
   {id:"c11l2",name:"訂正仕訳",make:lv=>{const a=A(lv,30000,150000),x=A(lv,40000,120000),y=x+A(lv,2000,30000);return[
     TALK([["robo","…ERROR。去年ノ仕訳ニ、ミスガ見ツカリマシタ"],["luna","…まちがいを消すんじゃなくて、「訂正仕訳」で直す。"]],{n:"訂正仕訳のつくり方",g:"",d:"① まちがった仕訳の<b>逆</b>を書く<br>② 正しい仕訳を書く<br>③ ①と②の同じ科目を相殺する"}),
     JR(`売掛金 ${yn(a)}円を現金で回収したとき、誤って「現金 / 売上」と記帳していた。訂正仕訳は?`,[["売上",a]],[["売掛金",a]],["現金","仕入"]),
     MC(`備品を現金で買ったとき「消耗品費 / 現金」と記帳していた。訂正仕訳の借方は?`,["備品","消耗品費","現金"],"備品","逆仕訳「現金/消耗品費」+正しい「備品/現金」→ 現金が消えて「備品/消耗品費」。"),
     JR(`商品 ${yn(y)}円を掛けで仕入れたとき、誤って ${yn(x)}円で記帳していた。訂正仕訳は?`,[["仕入",y-x]],[["買掛金",y-x]],["現金","売掛金"]),
     SPOT(`売掛金 ${yn(a)}円の回収を「現金/売上」と記帳した誤りの訂正。`,[["売上",yn(a),"現金",yn(a)]],[0,2],"相手科目は「売掛金」。現金はもう正しく増えているので動かさない。")]}},
   {id:"c11l3",name:"証ひょうから仕訳",make:lv=>{const pa=rpick([800,1200,1500,2000]),qa=rpick([10,20,30]),pb=rpick([500,600,900]),qb=rpick([20,40,50]),sub=pa*qa+pb*qb,tx=sub/10,tk=A(lv,1000,6000),fx=A(lv,10000,40000),fxt=fx/10;return[
     TALK([["tencho","本番の試験では、請求書や領収書を見て仕訳する問題が出るよ。"],["gou","書類を読む筋肉、鍛えるッス!"]],null),
     JR(voucher("請求書","株式会社 ポン吉商店 様より",[[`商品A ${qa}個 @${yn(pa)}`,yn(pa*qa)],[`商品B ${qb}個 @${yn(pb)}`,yn(pb*qb)],["消費税(10%)",yn(tx)],["合計",yn(sub+tx)]],"お支払期限:来月末")+"この請求書で商品を仕入れた(代金は後日払い、税抜方式)。",[["仕入",sub],["仮払消費税",tx]],[["買掛金",sub+tx]],["未払金","仮受消費税"]),
     JR(voucher("領収書","〇〇タクシー",[["乗車料金",yn(tk)]],"但し 交通費として")+"従業員が業務で使ったタクシー代を現金で支払い、この領収書を受け取った。",[["旅費交通費",tk]],[["現金",tk]],["通信費","雑費"]),
     JR(voucher("請求書(控)","よね屋 → 得意先 様",[["商品C",yn(fx)],["消費税(10%)",yn(fxt)],["合計",yn(fx+fxt)]],"代金は月末に受け取り")+"この請求書(控)のとおり商品を売り上げた(税抜方式)。",[["売掛金",fx+fxt]],[["売上",fx],["仮受消費税",fxt]],["仮払消費税","前受金"])]}}
  ]},
 {id:"c12",no:12,month:"5月・2年目",title:"決算の応用",story:"去年の決算の続きを片づけよう。貸倒れ、再振替、社会保険料…試験によく出るところばかり!",color:"#6a3a7a",
  lessons:[
   {id:"c12l1",name:"貸倒れの続き",make:lv=>{const a=A(lv,10000,60000),al=A(lv,20000,80000),b=al-A(lv,2000,10000),c=al+A(lv,3000,20000),r=A(lv,5000,30000);return[
     TALK([["luna","…売掛金が回収できなくなった。いつの売掛金かで仕訳が変わる。"]],{n:"貸倒れの処理",g:"",d:"<b>今年</b>の売掛金 → 貸倒損失<br><b>去年以前</b>の売掛金 → まず貸倒引当金を取り崩す<br>足りない分 → 貸倒損失"}),
     JR(`当期に発生した売掛金 ${yn(a)}円が回収不能となった。`,[["貸倒損失",a]],[["売掛金",a]],["貸倒引当金","貸倒引当金繰入"]),
     JR(`前期の売掛金 ${yn(b)}円が回収不能となった。貸倒引当金の残高は ${yn(al)}円。`,[["貸倒引当金",b]],[["売掛金",b]],["貸倒損失","貸倒引当金繰入"]),
     JR(`前期の売掛金 ${yn(c)}円が回収不能となった。貸倒引当金の残高は ${yn(al)}円。`,[["貸倒引当金",al],["貸倒損失",c-al]],[["売掛金",c]],["貸倒引当金繰入","雑損"]),
     TALK([["niya","去年あきらめた売掛金が返ってきたとか草"]],{n:"償却債権取立益",g:"収益",d:"前期以前に貸倒れ処理した債権を回収できたときの収益。"}),
     JR(`前期に貸倒れ処理した売掛金のうち ${yn(r)}円を現金で回収した。`,[["現金",r]],[["償却債権取立益",r]],["売掛金","貸倒引当金"])]}},
   {id:"c12l2",name:"再振替仕訳",make:lv=>{const p=rpick([6000,9000,12000,18000]),i=A(lv,2000,9000),rr=A(lv,20000,60000);return[
     TALK([["tencho","決算で作った前払費用や未払費用は、次の期のはじめに元に戻すんだよ。"],["robo","ピピッ。逆仕訳デス"]],{n:"再振替仕訳",g:"",d:"期首に、前期の決算整理(経過勘定)の<b>逆</b>の仕訳をする。"}),
     JR(`期首。前期末に計上した前払費用(保険料)${yn(p)}円を再振替した。`,[["支払保険料",p]],[["前払費用",p]],["未払費用","現金"]),
     JR(`期首。前期末に計上した未払費用(利息)${yn(i)}円を再振替した。`,[["未払費用",i]],[["支払利息",i]],["前払費用","借入金"]),
     JR(`期首。前期末に計上した前受収益(家賃)${yn(rr)}円を再振替した。`,[["前受収益",rr]],[["受取家賃",rr]],["未収収益","現金"]),
     MC("再振替仕訳はいつ行う?",["期首(次の期のはじめ)","決算日","期中いつでも"],"期首(次の期のはじめ)","前期の決算整理を、期首に逆仕訳で戻す。")]}},
   {id:"c12l3",name:"社会保険料と修繕",make:lv=>{const g=A(lv,200000,400000),tx=Math.round(g*.04/100)*100,ss=Math.round(g*.14/100)*100,net=g-tx-ss,w=A(lv,300000,800000),imp=Math.round(w*rpick([.4,.5,.6])/1000)*1000;return[
     TALK([["gou","給料から健康保険とか年金も引かれてるッス!"],["luna","…社会保険料は会社も同じ額を払う。会社負担分は「法定福利費」。"]],{n:"社会保険料",g:"",d:"従業員から預かった分 → 社会保険料預り金(負債)<br>会社が負担する分 → 法定福利費(費用)"}),
     JR(`給料 ${yn(g)}円から所得税 ${yn(tx)}円と社会保険料 ${yn(ss)}円を差し引き、残りを普通預金から支払った。`,[["給料",g]],[["所得税預り金",tx],["社会保険料預り金",ss],["普通預金",net]],["法定福利費","預り金"]),
     JR(`預かっていた社会保険料 ${yn(ss)}円と、会社負担分 ${yn(ss)}円をあわせて普通預金から納付した。`,[["社会保険料預り金",ss],["法定福利費",ss]],[["普通預金",ss*2]],["給料","所得税預り金"]),
     TALK([["tencho","倉庫を直したんだけど、ついでに広くもしたんだよ。"],["robo","ピピッ。価値ガ上ガッタ部分ハ「建物」、元ニ戻シタ部分ハ「修繕費」"]],{n:"資本的支出と修繕費",g:"",d:"価値が増えた・長持ちするようになった → 資産(建物など)<br>元の状態に戻した → 修繕費(費用)"}),
     JR(`倉庫の改修工事 ${yn(w)}円を当座預金から支払った。このうち ${yn(imp)}円は建物の価値を高める部分である。`,[["建物",imp],["修繕費",w-imp]],[["当座預金",w]],["減価償却費","未払金"])]}}
  ]},
 {id:"c13",no:13,month:"6月・2年目",title:"商品有高帳",story:"人気商品の在庫を、1個単位で追いかけよう。先入先出法と移動平均法。",color:"#2a7a6a",
  lessons:[
   {id:"c13l1",name:"先入先出法",make:lv=>{const q0=rnd(2,5)*10,p0=rnd(8,20)*(lv>=2?10:100),q1=rnd(3,8)*10,p1=p0+rnd(1,5)*(lv>=2?10:100),q2=q0+rnd(1,Math.floor(q1/10)-1)*10,out=q0*p0+(q2-q0)*p1,rest=(q0+q1-q2)*p1;return[
     TALK([["luna","…先入先出法。先に仕入れたものから先に出ていく。古い単価から使う。"]],{n:"先入先出法",g:"",d:"払い出すとき、<b>古いほうの単価</b>から順に使う。<br>足りなくなったら次の単価へ。"}),
     CALC(`前月繰越 ${q0}個 @${yn(p0)}円、仕入 ${q1}個 @${yn(p1)}円。${q2}個を売った。払出金額(売上原価)は?`,"払出金額",out,`${q0}×${yn(p0)} + ${q2-q0}×${yn(p1)} = ${yn(out)}`),
     CALC(`前月繰越 ${q0}個 @${yn(p0)}円、仕入 ${q1}個 @${yn(p1)}円。${q2}個を売った(先入先出法)。売ったあとの残高金額は?`,"残高金額",rest,`残りはすべて新しい単価:${q0+q1-q2}×${yn(p1)} = ${yn(rest)}`),
     MC("先入先出法で払い出すとき、最初に使う単価は?",["いちばん古い単価","いちばん新しい単価","平均の単価"],"いちばん古い単価","先に入ったものから先に出る。")]}},
   {id:"c13l2",name:"移動平均法",make:lv=>{const m=mvScenario(lv),t=mvTable(m,false);return[
     TALK([["robo","ピピッ。移動平均法。仕入レルタビニ平均単価ヲ計算シ直シマス"]],{n:"移動平均法",g:"",d:"仕入れるたびに<br>平均単価 = 残高金額の合計 ÷ 残高数量<br>払い出しはその平均単価で計算する。"}),
     CALC(`残高 ${m.q0}個 @${yn(m.p0)}円に、${m.q1}個 @${yn(m.p1)}円を仕入れた。新しい平均単価は?`,"平均単価",m.u1,`(${yn(m.q0*m.p0)}+${yn(m.q1*m.p1)}) ÷ ${m.Q1} = ${yn(m.u1)}`),
     TBL("商品有高帳(移動平均法)の空欄をうめよう。",t.cols,t.rows,"平均単価は仕入のたびに計算し直す。売上(払出)はその時点の平均単価。","商品有高帳")]}},
   {id:"c13l3",name:"売上原価と売上総利益",make:lv=>{const m=mvScenario(lv),sp=Math.round(Math.max(m.u1,m.u2)*1.5/100)*100+100,sales=(m.q2+m.q4)*sp,t=mvTable(m,true);return[
     TBL("商品有高帳(移動平均法)を完成させよう。",t.cols,t.rows,"数量 → 単価 → 金額の順に埋めると楽。","商品有高帳"),
     CALC(`移動平均法。前月繰越 ${m.q0}個 @${yn(m.p0)}円、5日 仕入 ${m.q1}個 @${yn(m.p1)}円、12日 売上 ${m.q2}個、20日 仕入 ${m.q3}個 @${yn(m.p3)}円、25日 売上 ${m.q4}個。当月の売上原価(払出金額の合計)は?`,"売上原価",m.cogs,`${yn(m.q2*m.u1)} + ${yn(m.q4*m.u2)} = ${yn(m.cogs)}`),
     CALC(`当月は合計 ${m.q2+m.q4}個を @${yn(sp)}円で売った。売上総利益は?(売上原価は ${yn(m.cogs)}円)`,"売上総利益",sales-m.cogs,`売上高 ${yn(sales)} − 売上原価 ${yn(m.cogs)} = ${yn(sales-m.cogs)}`)]}}
  ]},
 {id:"c14",no:14,month:"3月・2年目決算",title:"精算表と財務諸表",story:"2年目の決算。試算表から、損益計算書と貸借対照表を作りあげよう。3級の総まとめ!",color:"#9a2a2a",
  lessons:[
   {id:"c14l1",name:"修正記入",make:lv=>{const w=wsScenario(lv),t=wsTable(w,"adj");return[
     TALK([["tencho","精算表は、試算表に決算整理を書き足して、損益計算書と貸借対照表に分ける表だよ。"],["gou","3級の最終ボスみたいなもんスね!"]],{n:"精算表",g:"",d:"試算表 → 修正記入(決算整理) → 損益計算書欄・貸借対照表欄<br>同じ側なら足す、反対側なら引く。"}),
     CALC(`売掛金 ${yn(w.AR)}円に2%の貸倒引当金。残高は ${yn(w.bal)}円。繰入額は?`,"貸倒引当金繰入",w.need-w.bal,`${yn(w.AR)}×2%=${yn(w.need)}、${yn(w.need)}−${yn(w.bal)}=${yn(w.need-w.bal)}`),
     CALC(`備品 ${yn(w.C)}円、耐用年数 ${w.n}年、残存ゼロ。減価償却費は?`,"減価償却費",w.dep,`${yn(w.C)} ÷ ${w.n} = ${yn(w.dep)}`),
     TBL(wsNote(w)+"<br>修正記入欄をうめよう。",t.cols,t.rows,"しーくりくりしー、差額補充、減価償却、前払いの4つ。","精算表")]}},
   {id:"c14l2",name:"損益・貸借欄",make:lv=>{const w=wsScenario(lv),t=wsTable(w,"fs");return[
     TALK([["luna","…収益と費用は損益計算書欄、資産・負債・純資産は貸借対照表欄。最後に当期純利益で左右をそろえる。"]],null),
     TBL(wsNote(w)+"<br>損益計算書欄と貸借対照表欄をうめよう。",t.cols,t.rows,"試算表と修正記入が同じ側なら足し、反対側なら引く。当期純利益は損益欄の差額。","精算表"),
     MC("当期純利益は、貸借対照表欄のどちらに記入する?",["貸方","借方"],"貸方","もうけは純資産を増やすので貸方。損益欄では借方に書いて左右をそろえる。")]}},
   {id:"c14l3",name:"損益計算書と貸借対照表",make:lv=>{const w=wsScenario(lv);return[
     TBL("損益計算書を完成させよう。<br>"+wsNote(w)+`<br>(試算表:売上 ${yn(w.S)} / 仕入 ${yn(w.P)} / 期首商品 ${yn(w.B0)} / 給料 ${yn(w.G)} / 支払保険料 ${yn(w.I)} / 売掛金 ${yn(w.AR)} / 貸倒引当金 ${yn(w.bal)} / 備品 ${yn(w.C)})`,
       ["費用","金額","収益","金額"],[["売上原価",B_(w.cogs),"売上高",w.S],["給料",w.G,"",""],["保険料",B_(w.I-w.pre),"",""],["貸倒引当金繰入",B_(w.need-w.bal),"",""],["減価償却費",B_(w.dep),"",""],["当期純利益",B_(w.NI),"",""]],
       "売上原価=期首+仕入−期末。当期純利益=収益−費用の合計。","損益計算書"),
     TBL("貸借対照表(資産の部の一部)を完成させよう。",["資産","金額","控除","差引"],
       [["売掛金",w.AR,B_(w.need),B_(w.AR-w.need)],["商品",B_(w.E),"",""],["前払費用",B_(w.pre),"",""],["備品",w.C,B_(w.Acc+w.dep),B_(w.C-w.Acc-w.dep)]],
       `貸倒引当金と減価償却累計額は資産から差し引いて表示。累計額は前期までの ${yn(w.Acc)} に当期の ${yn(w.dep)} を足す。`,"貸借対照表"),
     MC("貸借対照表で「繰越商品」は何と表示する?",["商品","繰越商品","仕入"],"商品","財務諸表では「商品」と表示する。")]}}
  ]}
);
Object.assign(BOSSN,{c11:"小口の小鬼",c12:"貸倒れゾンビ",c13:"在庫の迷宮",c14:"精算表の魔王"});
Object.assign(CHCAST,{c11:{react:"robo",spot:"robo"},c12:{react:"luna",spot:"robo"},c13:{react:"gou",spot:"robo"},c14:{react:"niya",spot:"robo"}});

/* ---------- 3級 模擬試験 ---------- */
/* ===== 日商1級 模擬試験の大問 ===== */
function j1PLStep(){
  const n=rpick([5,8,10]),r=rpick([2,3]),A=n*rnd(2,8)*1000,dep=rk(40,120),C=dep*n-A,ai=A*r/100;
  const S=rk(100,300),PBO=rnd(50,200)*10000,PA=rnd(30,150)*10000,rf=S+PBO*2/100-PA*3/100;
  const y=rpick([3,4,5]),F=rpick([100,200,300,500])*10000,cp=rpick([1,2]),Pc=F-y*rnd(2,9)*1000,bi=F*cp/100+(F-Pc)/y;
  const Bv=rk(200,600),Hv=rk(40,Bv/1000-40),bd=(Bv-Hv)/2;
  const d=rnd(10,90)*100,r0=rnd(130,150),r1=r0+rpick([-6,-4,-3,3,4,6]),fx=d*(r1-r0);
  const dT=rk(100,500),tx=dT*3/10;
  const b=B_,cols=["損益計算書の科目(当期)","金額"];
  const rows=[["減価償却費(機械)",b(dep)],["利息費用(資産除去債務)",b(ai)],["退職給付費用",b(rf)],["有価証券利息",b(bi)],["貸倒引当金繰入",b(bd)],[fx>0?"為替差益":"為替差損",b(Math.abs(fx))],["法人税等調整額(貸方)",b(tx)]];
  const q=`<b>決算整理事項等</b>(当期首から1年分)<br>① 当期首に機械 ${yn(C)}円を取得。使用後に除去する義務があり、除去費用の割引現在価値 ${yn(A)}円を資産除去債務として計上した(割引率${r}%)。耐用年数${n}年・残存価額ゼロ・定額法。<br>② 退職給付:勤務費用 ${yn(S)}円、期首退職給付債務 ${yn(PBO)}円(割引率2%)、期首年金資産 ${yn(PA)}円(長期期待運用収益率3%)。数理計算上の差異はない。<br>③ 当期首に満期保有目的の社債(額面 ${yn(F)}円・クーポン年${cp}%・残り${y}年)を ${yn(Pc)}円で取得。償却原価法(定額法)を適用する。<br>④ 貸倒懸念債権 ${yn(Bv)}円に財務内容評価法を適用する。担保処分見込額 ${yn(Hv)}円、残額の50%を引き当てる(期首の引当金はない)。<br>⑤ 外貨建売掛金 ${yn(d)}ドル(取引時 1ドル=${r0}円)、決算時レート 1ドル=${r1}円。<br>⑥ 将来減算一時差異が当期に ${yn(dT)}円増えた(税率30%)。<br>損益計算書(一部)の金額を答えなさい。`;
  const ex=`減価償却 (${yn(C)}+${yn(A)})÷${n}=${yn(dep)}<br>利息費用 ${yn(A)}×${r}%=${yn(ai)}<br>退職給付費用 ${yn(S)}+${yn(PBO)}×2%−${yn(PA)}×3%=${yn(rf)}<br>有価証券利息 ${yn(F)}×${cp}%+(${yn(F)}−${yn(Pc)})÷${y}=${yn(bi)}<br>貸倒 (${yn(Bv)}−${yn(Hv)})×50%=${yn(bd)}<br>為替 ${yn(d)}×(${r1}−${r0})=${yn(fx)}<br>税効果 ${yn(dT)}×30%=${yn(tx)}`;
  return TBL(q,cols,rows,ex,"損益計算書(一部)")}
function j1StdStep(){
  for(let t=0;t<500;t++){
    const p=rnd(20,50)*10,qs=rpick([2,3,4]),w=rpick([1000,1200,1500]),hs=rpick([2,3]),v=rpick([300,400,500]),f=rpick([600,800,1000]),N=rnd(20,32)*100,F=f*N;
    const Q=rnd(8,12)*100,Hs=Q*hs,ha=Hs+rnd(-10,15)*10,qa=Q*qs+rnd(-20,30)*10,pa=p+rpick([-10,-5,5,10]),wa=w+rpick([-50,-20,20,50]),Oa=F+v*ha+rnd(-50,50)*1000;
    if(ha===Hs||qa===Q*qs)continue;
    const d1=(p-pa)*qa,d2=p*(Q*qs-qa),d3=(w-wa)*ha,d4=w*(Hs-ha),d5=F+v*ha-Oa,d6=(v+f)*(Hs-ha),d7=f*(ha-N);
    const b=B_,cols=["差異","金額(有利は+、不利は−)"];
    const rows=[["材料 価格差異",b(d1)],["材料 数量差異",b(d2)],["労務費 賃率差異",b(d3)],["労務費 時間差異",b(d4)],["製造間接費 予算差異",b(d5)],["製造間接費 能率差異",b(d6)],["製造間接費 操業度差異",b(d7)]];
    const q=`<b>標準原価計算(パーシャル・プラン)</b><br>原価標準(製品1個):直接材料 @${p}円×${qs}kg、直接労務 @${yn(w)}円×${hs}時間、製造間接費は直接作業時間基準(変動費率 @${v}円/時間、固定費予算 ${yn(F)}円、基準操業度 ${yn(N)}時間)。<br>当月実績:完成品 ${yn(Q)}個(仕掛品なし)、材料 ${yn(qa)}kg @${pa}円、直接作業 ${yn(ha)}時間 @${yn(wa)}円、製造間接費 ${yn(Oa)}円。<br>差異を分析しなさい(能率差異は変動費と固定費の両方から計算する)。`;
    const ex=`価格 (${p}−${pa})×${yn(qa)}=${yn(d1)}<br>数量 ${p}×(${yn(Q*qs)}−${yn(qa)})=${yn(d2)}<br>賃率 (${yn(w)}−${yn(wa)})×${yn(ha)}=${yn(d3)}<br>時間 ${yn(w)}×(${yn(Hs)}−${yn(ha)})=${yn(d4)}<br>予算 (${yn(F)}+${v}×${yn(ha)})−${yn(Oa)}=${yn(d5)}<br>能率 (${v}+${f})×(${yn(Hs)}−${yn(ha)})=${yn(d6)}<br>操業度 ${f}×(${yn(ha)}−${yn(N)})=${yn(d7)}`;
    return TBL(q,cols,rows,ex,"標準原価差異分析")}}
const OX1=[["のれんは20年以内のその効果の及ぶ期間にわたって、定額法その他の合理的な方法により規則的に償却する。","○"],
 ["資産除去債務は、除去に要する割引前の将来キャッシュ・フローで計上する。","×"],["満期保有目的の債券を債券金額より低い価額で取得し、差額が金利の調整と認められる場合は償却原価法を適用する。","○"],
 ["その他有価証券の評価差額は、全部純資産直入法の場合、当期の損益として計上する。","×"],["ファイナンス・リース取引は、通常の売買取引に係る方法に準じて会計処理を行う。","○"],
 ["減損損失を認識するかどうかは、資産グループの帳簿価額と回収可能価額を比べて判定する。","×"],["退職給付会計で、数理計算上の差異は原則として発生年度から平均残存勤務期間内で費用処理する。","○"],
 ["繰延税金資産は、将来の回収可能性にかかわらず全額を計上しなければならない。","×"],["研究開発費は、発生時に費用として処理しなければならない。","○"],
 ["自己株式は、取得原価で純資産の部の株主資本から控除する形式で表示する。","○"],["工事進捗度にもとづいて収益を認識する場合、進捗度は必ず期間の経過割合で見積もる。","×"],
 ["外貨建の売買目的有価証券の評価差額は、決算時の為替相場で換算した時価と取得原価の差額であり、当期の損益とする。","○"],["連結財務諸表で、子会社の資産・負債は支配獲得日の帳簿価額のまま評価する。","×"],
 ["持分法では、投資会社は被投資会社の純資産と損益のうち持分に見合う額を投資勘定に反映させる。","○"]];
function ox1Steps(k){return rshuf(OX1.slice()).slice(0,k).map(([q,a])=>MC(`正しければ○、誤っていれば×を選びなさい。<br>「${q}」`,["○","×"],a,a==="○"?"この記述は正しい。":"この記述は誤り。"))}
/* ===== 日商2級 模擬試験の大問(表を作る問題) ===== */
const rk=(a,b)=>rnd(a,b)*1000;
function ws2Scenario(){
  for(let t=0;t<2000;t++){
    const NR=rnd(2,8)*50000,AR=rnd(4,12)*50000,need=(NR+AR)/50,bal=rk(1,Math.max(1,need/1000-1)),
      SV=rk(200,600),SM=SV+rk(-60,80),B0=rk(150,400),E=rk(150,400),gl=rk(2,12),vl=rk(2,12),
      k=rnd(2,8),BL=30*k*10000,BA=BL/30*rnd(3,12),depB=BL/30,EQ=rnd(5,20)*40000,EA=rnd(1,4)*40000,depE=(EQ-EA)/4,
      TP=rk(50,150),NP=rk(100,300),AP=rk(200,500),LN=rk(300,800),RA=rk(100,400),rf=rk(20,60),
      Cap=rpick([3000000,4000000,5000000]),LR=rk(100,300),RE=rk(200,600),S=rk(4000,7000),P=Math.round(S*rpick([.55,.6,.65])/1000)*1000,
      G=rk(500,900),u=rnd(2,6),pm=rpick([2,3,4,5]),I=12*u*1000,pre=u*1000*pm,IT=rk(10,40),ai=rk(2,9),tax=rk(150,350);
    if(SM===SV||bal>=need||vl+gl>=E)continue;
    const dr=NR+AR+SV+B0+BL+EQ+TP+P+G+I+IT,cr=NP+AP+LN+bal+BA+EA+RA+Cap+LR+RE+S,X=cr-dr;if(X<300000)continue;
    const cogs=B0+P-E,sec=SM-SV,NI=S-cogs-gl-vl-G-(I-pre)-(IT+ai)-(need-bal)-depB-depE-rf+sec-tax;if(NI<100000||tax>=NI)continue;
    return{NR,AR,need,bal,SV,SM,sec,B0,E,gl,vl,BL,BA,depB,EQ,EA,depE,TP,NP,AP,LN,RA,rf,Cap,LR,RE,S,P,G,u,pm,I,pre,IT,ai,tax,X,cogs,NI};
  }}
function ws2Step(){
  const w=ws2Scenario(),b=v=>v===""?"":B_(v);
  const R=(n,tD,tC,aD,aC,pD,pC,bD,bC)=>[n,tD,tC,b(aD),b(aC),b(pD),b(pC),b(bD),b(bC)];
  const gain=w.sec>0,sv=Math.abs(w.sec);
  const cols=["勘定科目","試算表 借方","試算表 貸方","修正 借方","修正 貸方","損益 借方","損益 貸方","貸借 借方","貸借 貸方"];
  const rows=[
    R("現金預金",w.X,"","","","","",w.X,""),R("受取手形",w.NR,"","","","","",w.NR,""),R("売掛金",w.AR,"","","","","",w.AR,""),
    R("売買目的有価証券",w.SV,"",gain?sv:"",gain?"":sv,"","",w.SM,""),
    R("繰越商品",w.B0,"",w.E,w.B0+w.gl+w.vl,"","",w.E-w.gl-w.vl,""),
    R("仮払法人税等",w.TP,"","",w.TP,"","","",""),
    R("建物",w.BL,"","","","","",w.BL,""),R("備品",w.EQ,"","","","","",w.EQ,""),
    R("支払手形","",w.NP,"","","","","",w.NP),R("買掛金","",w.AP,"","","","","",w.AP),R("借入金","",w.LN,"","","","","",w.LN),
    R("貸倒引当金","",w.bal,"",w.need-w.bal,"","","",w.need),
    R("建物減価償却累計額","",w.BA,"",w.depB,"","","",w.BA+w.depB),R("備品減価償却累計額","",w.EA,"",w.depE,"","","",w.EA+w.depE),
    R("退職給付引当金","",w.RA,"",w.rf,"","","",w.RA+w.rf),
    R("資本金","",w.Cap,"","","","","",w.Cap),R("利益準備金","",w.LR,"","","","","",w.LR),R("繰越利益剰余金","",w.RE,"","","","","",w.RE),
    R("売上","",w.S,"","","",w.S,"",""),R("仕入",w.P,"","",w.P,"","","",""),R("給料",w.G,"","","",w.G,"","",""),
    R("保険料",w.I,"","",w.pre,w.I-w.pre,"","",""),R("支払利息",w.IT,"",w.ai,"",w.IT+w.ai,"","",""),
    R("売上原価","","",w.B0+w.P,w.E,w.cogs,"","",""),R("棚卸減耗損","","",w.gl,"",w.gl,"","",""),R("商品評価損","","",w.vl,"",w.vl,"","",""),
    R("貸倒引当金繰入","","",w.need-w.bal,"",w.need-w.bal,"","",""),R("減価償却費","","",w.depB+w.depE,"",w.depB+w.depE,"","",""),
    R(gain?"有価証券評価益":"有価証券評価損","","",gain?"":sv,gain?sv:"",gain?"":sv,gain?sv:"","",""),
    R("退職給付費用","","",w.rf,"",w.rf,"","",""),R("前払保険料","","",w.pre,"","","",w.pre,""),R("未払利息","","","",w.ai,"","","",w.ai),
    R("法人税等","","",w.tax,"",w.tax,"","",""),R("未払法人税等","","","",w.tax-w.TP,"","","",w.tax-w.TP),
    R("当期純利益","","","","",w.NI,"","",w.NI)];
  const note=`<b>決算整理事項</b>(売上原価は「売上原価」の行で計算する)<br>① 期末商品 帳簿棚卸高 ${yn(w.E)}円。棚卸減耗損 ${yn(w.gl)}円、商品評価損 ${yn(w.vl)}円(いずれも独立の科目で表示)<br>② 受取手形と売掛金の期末残高に2%の貸倒引当金を設定する(差額補充法)<br>③ 建物:定額法・耐用年数30年・残存価額ゼロ/備品:200%定率法・耐用年数8年(償却率25%)<br>④ 売買目的有価証券の期末時価は ${yn(w.SM)}円<br>⑤ 保険料は毎年同じ月に1年分を支払っており、前払分が ${w.pm}か月分ある/支払利息の未払分 ${yn(w.ai)}円<br>⑥ 退職給付引当金の当期繰入額 ${yn(w.rf)}円<br>⑦ 法人税等 ${yn(w.tax)}円を計上する(仮払法人税等との差額は未払法人税等)`;
  const ex=`売上原価 ${yn(w.B0)}+${yn(w.P)}−${yn(w.E)}=${yn(w.cogs)}<br>貸倒引当金 (${yn(w.NR)}+${yn(w.AR)})×2%=${yn(w.need)}<br>建物 ${yn(w.BL)}÷30=${yn(w.depB)}/備品 (${yn(w.EQ)}−${yn(w.EA)})×25%=${yn(w.depE)}<br>前払保険料 ${yn(w.I)}×${w.pm}/12=${yn(w.pre)}<br>当期純利益 ${yn(w.NI)}`;
  return TBL(note+"<br>精算表を完成させなさい。",cols,rows,ex,"精算表")}
function ssStep(){
  for(let t=0;t<2000;t++){
    const C0=rpick([10000,12000,15000,20000])*1000,CR0=rk(500,1500),O0=rk(100,600),LR0=rk(200,800),RE0=rk(1000,3000),
      n=rpick([100,200,300,500]),p=rpick([40,50,60,80])*1000,iss=n*p,h=iss/2,D=rk(200,900),r=Math.min(D/10,C0/4-(CR0+LR0)),NI=rk(500,2000);
    if(r<=0||r%1000)continue;
    const T0=C0+CR0+O0+LR0+RE0,b=B_;
    const cols=["","資本金","資本準備金","その他資本剰余金","利益準備金","繰越利益剰余金","株主資本合計"];
    const rows=[["当期首残高",C0,CR0,O0,LR0,RE0,T0],
      ["新株の発行",b(h),b(h),"","","",b(iss)],["剰余金の配当","","","",b(r),b(-(D+r)),b(-D)],["当期純利益","","","","",b(NI),b(NI)],
      ["当期末残高",b(C0+h),b(CR0+h),O0,b(LR0+r),b(RE0-D-r+NI),b(T0+iss-D+NI)]];
    const q=`<b>当期の株主資本の変動</b><br>① 新株 ${n}株を1株 ${yn(p)}円で発行し、払込金は当座預金とした。資本金は会社法が定める最低額とする。<br>② 繰越利益剰余金を財源に ${yn(D)}円の配当を行い、会社法が定める額の利益準備金を積み立てた。<br>③ 当期純利益は ${yn(NI)}円だった。<br>株主資本等変動計算書を完成させなさい(減少はマイナスで入力)。`;
    const ex=`新株:払込額 ${yn(iss)}円の1/2=${yn(h)}円が資本金、残りが資本準備金<br>利益準備金:配当の1/10(${yn(D/10)})と、資本金の1/4−(資本準備金+利益準備金)=${yn(C0/4-CR0-LR0)} の小さい方 → ${yn(r)}<br>繰越利益剰余金の減少 ${yn(D)}+${yn(r)}=${yn(D+r)}`;
    return TBL(q,cols,rows,ex,"株主資本等変動計算書")}}
function pcStep(){
  for(let t=0;t<2000;t++){
    const q0=rpick([100,200,300]),a0=rpick([.4,.5,.6]),qf=rpick([800,1000,1200,1500]),qe=rpick([100,200,300,400]),ae=rpick([.25,.5,.75]),q1=qf+qe-q0;if(q1<=0)continue;
    const um=rnd(5,20)*10,uk=rnd(5,25)*10,M=um*(qf+qe),K=uk*(qf+qe*ae),M0=Math.round(M*rpick([.08,.1,.12])/1000)*1000,K0=Math.round(K*rpick([.04,.05,.06])/1000)*1000,M1=M-M0,K1=K-K0;
    const Me=um*qe,Ke=uk*qe*ae;if(!Number.isInteger(Ke))continue;
    const b=B_,cols=["","直接材料費","加工費","合計"];
    const rows=[["月初仕掛品",M0,K0,M0+K0],["当月製造費用",M1,K1,M1+K1],["月末仕掛品",b(Me),b(Ke),b(Me+Ke)],["完成品総合原価",b(M-Me),b(K-Ke),b(M+K-Me-Ke)],["完成品単位原価",b(um),b(uk),b(um+uk)]];
    const q=`<b>単純総合原価計算(平均法)</b><br>月初仕掛品 ${q0}個(加工進捗度${a0*100}%)、当月投入 ${q1}個、完成品 ${qf}個、月末仕掛品 ${qe}個(加工進捗度${ae*100}%)。直接材料はすべて工程の始点で投入する。<br>総合原価計算表を完成させなさい。`;
    const ex=`材料:(${yn(M0)}+${yn(M1)})÷(${qf}+${qe})=@${um} → 月末 ${qe}×${um}=${yn(Me)}<br>加工費:換算量 月末 ${qe}×${ae*100}%=${qe*ae}個 → (${yn(K0)}+${yn(K1)})÷(${qf}+${qe*ae})=@${uk} → 月末 ${yn(Ke)}`;
    return TBL(q,cols,rows,ex,"総合原価計算表")}}
/* ===== 模擬試験(3級・2級・1級) ===== */
const EXAMS={
  "3":{title:"日商3級 模擬試験",lim:3600,pass:70,secs:[{n:"第1問",name:"仕訳",pts:45},{n:"第2問",name:"商品有高帳",pts:20},{n:"第3問",name:"精算表",pts:35}],
    desc:"第1問 仕訳 15題(45点)<br>第2問 商品有高帳(20点)<br>第3問 精算表(35点)"},
  "2":{title:"日商2級 模擬試験",lim:5400,pass:70,secs:[{n:"第1問",name:"仕訳",pts:20,ch:["k1","k2","k3","k4","k5","k6","k7","k8","k10","k11","k12"],t:["jr"],k:5},
      {n:"第2問",name:"株主資本等変動計算書",pts:20,build:()=>[ssStep()]},
      {n:"第3問",name:"精算表",pts:20,build:()=>[ws2Step()]},
      {n:"第4問",name:"工業簿記",pts:28,parts:[{ch:["k13","k14"],t:["jr"],k:3,pts:12},{build:()=>[pcStep()],pts:16}]},
      {n:"第5問",name:"標準原価計算・CVP",pts:12,ch:["k16"],t:["calc"],k:3}],
    desc:"第1問 仕訳 5題(20点)<br>第2問 株主資本等変動計算書(20点)<br>第3問 精算表(20点)<br>第4問 工業簿記 仕訳3題+総合原価計算表(28点)<br>第5問 標準原価計算・CVP(12点)"},
  "1":{title:"日商1級 模擬試験",lim:10800,pass:70,cut:10,secs:[{n:"商業簿記",name:"商業簿記",pts:25,build:()=>[j1PLStep()]},
      {n:"会計学",name:"会計学",pts:25,parts:[{build:()=>ox1Steps(5),pts:10},{ch:["j3","j6","j7","j8","j9","j11"],t:["calc"],k:3,pts:15}]},
      {n:"工業簿記",name:"工業簿記",pts:25,build:()=>[j1StdStep()]},
      {n:"原価計算",name:"原価計算",pts:25,ch:["j16","j15","j14"],t:["calc","mc"],k:5}],
    desc:"商業簿記:損益計算書(一部)の作成(25点)<br>会計学:正誤問題5問+計算3問(25点)<br>工業簿記:標準原価計算の差異分析(25点)<br>原価計算:CVP・意思決定など5問(25点)<br>合計70点以上、かつ各科目10点以上で合格"}};
function exPool(R,chs,types){let pool=[];const seen=new Set();
  for(let k=0;k<3;k++)R.filter(ch=>chs.includes(ch.id)).forEach(ch=>ch.lessons.filter(l=>!l.dq).forEach(l=>{try{l.make(2).forEach(s=>{if(!types.includes(s.t))return;const key=s.t+String(s.q).replace(/[\d,]/g,"");if(seen.has(key))return;seen.add(key);s.lid=l.id;pool.push(s)})}catch(e){}}));
  return rshuf(pool)}
function examSteps(gr){
  gr=gr||"3";
  if(gr==="3"){
    let q1=[];ROAD3.slice(0,12).forEach(ch=>ch.lessons.forEach(l=>{q1=q1.concat(l.make(2).filter(s=>s.t==="jr").map(s=>(s.lid=l.id,s)))}));
    q1=rshuf(q1).slice(0,15).map((s,i)=>Object.assign(s,{sec:1,pts:3,no:i+1,of:15}));
    const m=mvScenario(2),t=mvTable(m,true);
    const q2=[Object.assign(TBL("商品有高帳(移動平均法)を完成させなさい。",t.cols,t.rows,"","商品有高帳"),{sec:2,pts:20,no:1,of:1})];
    const w=wsScenario(2),ws=wsTable(w,"all");
    const q3=[Object.assign(TBL(wsNote(w)+"<br>精算表を完成させなさい。",ws.cols,ws.rows,"","精算表"),{sec:3,pts:35,no:1,of:1})];
    return q1.concat(q2,q3);
  }
  const E=EXAMS[gr],R=gr==="2"?ROAD2:ROAD1;let out=[];
  E.secs.forEach((sc,si)=>{const parts=sc.parts||[sc.build?{build:sc.build,pts:sc.pts}:{ch:sc.ch,t:sc.t,k:sc.k,pts:sc.pts}];const sec=[];
    parts.forEach(p=>{const pool=p.build?p.build():exPool(R,p.ch,p.t);const k=p.build?pool.length:p.k;const each=p.pts/k;pool.slice(0,k).forEach(s=>sec.push(Object.assign(s,{sec:si+1,pts:each})))});
    sec.forEach((s,i)=>out.push(Object.assign(s,{no:i+1,of:sec.length})))});
  return out;
}
function examRec(gr){const r=rdInit();const k=gr==="3"?"exam":"exam"+gr;return r[k]=r[k]||{best:0,n:0,pass:0}}

/* ================= 日商2級ロード ================= */
Object.assign(ACCT,{商品:"資産",売上原価:"費用",棚卸減耗損:"費用",商品評価損:"費用",手形売却損:"費用",電子記録債権売却損:"費用",
  売買目的有価証券:"資産",満期保有目的債券:"資産",子会社株式:"資産",その他有価証券:"資産",有価証券売却益:"収益",有価証券売却損:"費用",有価証券評価益:"収益",有価証券評価損:"費用",有価証券利息:"収益",
  建設仮勘定:"資産",固定資産除却損:"費用",未決算:"資産",保険差益:"収益",火災損失:"費用",リース資産:"資産",リース債務:"負債",ソフトウェア:"資産",ソフトウェア償却:"費用",研究開発費:"費用",
  賞与引当金:"負債",賞与引当金繰入:"費用",賞与:"費用",退職給付引当金:"負債",退職給付費用:"費用",修繕引当金:"負債",修繕引当金繰入:"費用",商品保証引当金:"負債",商品保証引当金繰入:"費用",
  繰延税金資産:"資産",繰延税金負債:"負債",資本準備金:"純資産",別途積立金:"純資産",その他有価証券評価差額金:"純資産",契約資産:"資産",契約負債:"負債",返金負債:"負債",役務収益:"収益",役務原価:"費用",
  のれん:"資産",のれん償却:"費用",非支配株主持分:"純資産",材料:"資産",仕掛品:"資産",製品:"資産",賃金:"費用",製造間接費:"費用"});
const ROAD2=[];
const K2=(o)=>ROAD2.push(o);
const r10=(a,b)=>rnd(a,b)*10, r100=(a,b)=>rnd(a,b)*100, r1k=(a,b)=>rnd(a,b)*1000;

K2({id:"k1",no:1,month:"株式会社 1年目",title:"商品売買の応用",story:"よね屋は株式会社になった!まずは在庫の数え方からレベルアップ。",color:"#1f8a5b",lessons:[
 {id:"k1l1",name:"売上原価対立法",make:lv=>{const c=A(lv,50000,150000),s=Math.round(c*rpick([1.3,1.4,1.5])/1000)*1000;return[
   TALK([["tencho","会社になったから、商品の記帳も本格的にするよ。売るたびに原価も記録する「売上原価対立法」だよ。"]],{n:"売上原価対立法",g:"",d:"仕入れたとき:商品 / 買掛金<br>売ったとき:売掛金 / 売上 と 売上原価 / 商品"}),
   JR(`商品 ${yn(c)}円を掛けで仕入れた(売上原価対立法)。`,[["商品",c]],[["買掛金",c]],["仕入","繰越商品"]),
   JR(`原価 ${yn(c)}円の商品を ${yn(s)}円で掛けで売り上げた(売上原価対立法)。`,[["売掛金",s],["売上原価",c]],[["売上",s],["商品",c]],["仕入","繰越商品"]),
   MC("売上原価対立法では、決算で「しーくりくりしー」は必要?",["必要ない","必要","期末だけ必要"],"必要ない","売るたびに売上原価を計上しているので、決算での振り替えはいらない。")]}},
 {id:"k1l2",name:"棚卸減耗と評価損",make:lv=>{const p=r100(8,30),Q=rnd(80,200),q=Q-rnd(3,12),n=p-r10(5,40),gen=(Q-q)*p,hyo=q*(p-n);return[
   TALK([["luna","…帳簿より実際の数が少ない(減耗)、値打ちが下がった(評価損)。2段階で考える。"]],{n:"棚卸減耗損・商品評価損",g:"",d:"減耗損 = (帳簿数量 − 実地数量) × 原価<br>評価損 = 実地数量 × (原価 − 正味売却価額)"}),
   CALC(`帳簿数量 ${Q}個、実地数量 ${q}個、原価 @${yn(p)}円。棚卸減耗損は?`,"棚卸減耗損",gen,`(${Q}−${q})×${yn(p)}=${yn(gen)}`),
   CALC(`実地数量 ${q}個、原価 @${yn(p)}円、正味売却価額 @${yn(n)}円。商品評価損は?`,"商品評価損",hyo,`${q}×(${yn(p)}−${yn(n)})=${yn(hyo)}`),
   JR(`決算。棚卸減耗損 ${yn(gen)}円と商品評価損 ${yn(hyo)}円を計上する(三分法)。`,[["棚卸減耗損",gen],["商品評価損",hyo]],[["繰越商品",gen+hyo]],["仕入","売上原価"]),
   CALC(`貸借対照表に表示する商品の金額は?(実地 ${q}個 × 正味売却価額 @${yn(n)}円)`,"商品",q*n,`${q}×${yn(n)}=${yn(q*n)}`)]}},
 {id:"k1l3",name:"決算整理のまとめ",make:lv=>{const b=A(lv,80000,200000),p=r100(10,30),Q=rnd(60,150),q=Q-rnd(2,8),n=p-r10(5,30),E=Q*p,gen=(Q-q)*p,hyo=q*(p-n);return[
   JR(`期首商品棚卸高 ${yn(b)}円を仕入勘定に振り替えた。`,[["仕入",b]],[["繰越商品",b]],["売上原価","商品"]),
   JR(`期末商品の帳簿棚卸高(${Q}個 @${yn(p)}円)を繰越商品に振り替えた。`,[["繰越商品",E]],[["仕入",E]],["商品","売上原価"]),
   JR(`期末商品:帳簿数量 ${Q}個、実地数量 ${q}個、原価 @${yn(p)}円、正味売却価額 @${yn(n)}円。棚卸減耗損と商品評価損を計上する(三分法)。`,[["棚卸減耗損",gen],["商品評価損",hyo]],[["繰越商品",gen+hyo]],["仕入","売上原価"]),
   MC("商品評価損は、損益計算書ではふつうどこに含める?",["売上原価","営業外費用","特別損失"],"売上原価","評価損は売上原価の内訳として表示する。")]}}
]});
K2({id:"k2",no:2,month:"株式会社 1年目",title:"預金と手形の応用",story:"銀行の残高と帳簿が合わない!?手形の裏書や割引にも挑戦。",color:"#146b8f",lessons:[
 {id:"k2l1",name:"銀行勘定調整表",make:lv=>{const bk=A(lv,400000,800000),ji=A(lv,20000,80000),mi=A(lv,10000,60000),uw=A(lv,10000,50000),adj=bk+ji-mi;return[
   TALK([["robo","ピピッ。銀行ノ残高ト、帳簿ノ当座預金ガ一致シマセン"],["tencho","原因を調べて、帳簿を直すものと直さなくていいものに分けるよ。"]],{n:"銀行勘定調整表",g:"",d:"<b>帳簿を直さない</b>:時間外預入・未取付小切手(銀行側のズレ)<br><b>帳簿を直す</b>:未渡小切手・誤記入・連絡未通知"}),
   MC("時間外預入(銀行の営業時間後に預けた)の修正仕訳は?",["仕訳しない","当座預金 / 現金","現金 / 当座預金"],"仕訳しない","銀行が翌日記帳するだけ。帳簿は正しい。"),
   JR(`買掛金の支払いのために作成した小切手 ${yn(uw)}円が、まだ仕入先に渡されていなかった(未渡小切手)。`,[["当座預金",uw]],[["買掛金",uw]],["未払金","現金"]),
   CALC(`銀行の残高証明書 ${yn(bk)}円。時間外預入 ${yn(ji)}円、未取付小切手 ${yn(mi)}円がある。調整後の銀行残高は?`,"調整後残高",adj,`${yn(bk)}+${yn(ji)}−${yn(mi)}=${yn(adj)}`),
   MC("未取付小切手(渡したが、まだ銀行に持ち込まれていない)の修正仕訳は?",["仕訳しない","当座預金 / 買掛金","買掛金 / 当座預金"],"仕訳しない","相手が持ち込めば銀行も減らす。帳簿は正しい。")]}},
 {id:"k2l2",name:"手形の裏書・割引",make:lv=>{const a=A(lv,100000,400000),b=r1k(100,500),d=rpick([73,146,219]),rate=rpick([2,3,5]),fee=Math.round(b*rate/100*d/365);return[
   TALK([["tencho","受け取った手形は、支払いに使ったり(裏書)、銀行で早めに換金したり(割引)できるんだよ。"]],{n:"裏書と割引",g:"",d:"裏書:受取手形を他人に渡して支払う<br>割引:満期前に銀行で換金。割引料は「手形売却損」"}),
   JR(`買掛金 ${yn(a)}円の支払いのため、受け取っていた約束手形を裏書譲渡した。`,[["買掛金",a]],[["受取手形",a]],["支払手形","当座預金"]),
   CALC(`額面 ${yn(b)}円の手形を、満期の ${d}日前に年利 ${rate}%で割り引いた。割引料は?(1年=365日)`,"手形売却損",fee,`${yn(b)}×${rate}%×${d}/365=${yn(fee)}`),
   JR(`額面 ${yn(b)}円の受取手形を銀行で割り引き、割引料 ${yn(fee)}円を差し引いた残りが当座預金に入金された。`,[["当座預金",b-fee],["手形売却損",fee]],[["受取手形",b]],["支払利息","支払手形"])]}},
 {id:"k2l3",name:"電子記録債権の譲渡",make:lv=>{const a=A(lv,100000,300000),b=r1k(100,400),f=r100(5,40);return[
   JR(`買掛金 ${yn(a)}円の支払いのため、電子記録債権を譲渡記録した。`,[["買掛金",a]],[["電子記録債権",a]],["電子記録債務","当座預金"]),
   JR(`電子記録債権 ${yn(b)}円を銀行に譲渡し、割引料 ${yn(f)}円を差し引いた残りが普通預金に入金された。`,[["普通預金",b-f],["電子記録債権売却損",f]],[["電子記録債権",b]],["手形売却損","支払利息"]),
   MC("電子記録債権を割り引いたときの割引料の科目は?",["電子記録債権売却損","手形売却損","支払利息"],"電子記録債権売却損","手形なら手形売却損、電子記録債権なら電子記録債権売却損。")]}}
]});
K2({id:"k3",no:3,month:"株式会社 1年目",title:"有価証券",story:"余ったお金で株や社債を買うことに。目的ごとに記帳が変わる!",color:"#5a4ab0",lessons:[
 {id:"k3l1",name:"売買目的有価証券",make:lv=>{const pr=r10(50,300),n=rpick([100,200,500,1000]),fee=n*rnd(1,5),cost=pr*n+fee,u=cost/n,sp=pr+r10(-20,40),sn=n/2,gl=(sp-u)*sn;return[
   TALK([["niya","株で一攫千金とか勝ち確で草"],["luna","…短期で売り買いするのは「売買目的有価証券」。手数料は取得原価に含める。"]],{n:"売買目的有価証券",g:"資産",d:"値上がりで利益を得るために持つ株や債券。<br>取得原価 = 購入代価 + 手数料"}),
   CALC(`A社株式 ${n}株を @${yn(pr)}円で買い、手数料 ${yn(fee)}円を払った。取得原価は?`,"取得原価",cost,`${yn(pr)}×${n}+${yn(fee)}=${yn(cost)}`),
   JR(`売買目的でA社株式 ${n}株を @${yn(pr)}円で購入し、手数料 ${yn(fee)}円とともに普通預金から支払った。`,[["売買目的有価証券",cost]],[["普通預金",cost]],["子会社株式","支払手数料"]),
   ...(Number.isInteger(gl)&&gl!==0?[JR(`A社株式のうち ${sn}株を @${yn(sp)}円で売却し、代金は普通預金に入金された。(1株あたりの帳簿価額 ${yn(u)}円)`,[["普通預金",sp*sn]].concat(gl<0?[["有価証券売却損",-gl]]:[]),[["売買目的有価証券",u*sn]].concat(gl>0?[["有価証券売却益",gl]]:[]),[gl>0?"有価証券売却損":"有価証券売却益","現金"])]:[]),
   MC("売買目的有価証券を買うときの手数料は?",["取得原価に含める","支払手数料にする","有価証券売却損にする"],"取得原価に含める","付随費用は取得原価に含める。")]}},
 {id:"k3l2",name:"決算の評価替え",make:lv=>{const bv=A(lv,200000,600000),up=Math.random()<.5,fv=up?bv+A(lv,5000,40000):bv-A(lv,5000,40000),face=1000000,yrs=rpick([4,5]),disc=rpick([20000,30000,40000,50000]),cost=face-disc,am=disc/yrs;return[
   TALK([["tencho","売買目的の株は、決算日の時価に評価し直すんだよ。"]],{n:"評価替え",g:"",d:"売買目的 → 時価にする(評価益・評価損)<br>満期保有目的 → 償却原価法<br>子会社株式 → 評価替えしない"}),
   JR(`決算。売買目的有価証券(帳簿価額 ${yn(bv)}円)の時価は ${yn(fv)}円だった。`,up?[["売買目的有価証券",fv-bv]]:[["有価証券評価損",bv-fv]],up?[["有価証券評価益",fv-bv]]:[["売買目的有価証券",bv-fv]],[up?"有価証券評価損":"有価証券評価益","有価証券売却益"]),
   TALK([["luna","…満期まで持つ社債は、額面との差を毎年少しずつ帳簿価額に足す。償却原価法(定額法)。"]],null),
   CALC(`額面 ${yn(face)}円の社債を ${yn(cost)}円で取得した(満期まで ${yrs}年)。1年分の償却額は?`,"償却額",am,`(${yn(face)}−${yn(cost)})÷${yrs}=${yn(am)}`),
   JR(`決算。満期保有目的債券について、償却原価法(定額法)で ${yn(am)}円を計上する。`,[["満期保有目的債券",am]],[["有価証券利息",am]],["受取利息","有価証券評価益"])]}},
 {id:"k3l3",name:"子会社株式とその他有価証券",make:lv=>{const a=A(lv,1000000,3000000),bv=A(lv,200000,500000),fv=bv+A(lv,10000,60000);return[
   JR(`B社の発行済株式の60%を取得して子会社とし、代金 ${yn(a)}円を当座預金から支払った。`,[["子会社株式",a]],[["当座預金",a]],["売買目的有価証券","その他有価証券"]),
   MC("子会社株式は、決算で時価に評価替えする?",["しない","する","値下がりしたときだけ必ずする"],"しない","子会社株式は取得原価のまま(大きく値下がりした場合などを除く)。"),
   TALK([["tencho","長く持つけど売るかもしれない株は「その他有価証券」。評価差額は純資産に直接入れるよ。"]],{n:"その他有価証券評価差額金",g:"純資産",d:"その他有価証券の時価との差額。損益にせず、純資産に直接計上する(全部純資産直入法)。"}),
   JR(`決算。その他有価証券(取得原価 ${yn(bv)}円)の時価は ${yn(fv)}円だった(税効果は考えない)。`,[["その他有価証券",fv-bv]],[["その他有価証券評価差額金",fv-bv]],["有価証券評価益","繰延税金負債"])]}}
]});
K2({id:"k4",no:4,month:"株式会社 1年目",title:"固定資産の応用",story:"新しい倉庫を建てて、古い機械を処分。固定資産の上級編!",color:"#7a5a1a",lessons:[
 {id:"k4l1",name:"200%定率法",make:lv=>{const n=rpick([4,5,8,10]),rate=2/n,C=rnd(10,90)*10000,d1=Math.round(C*rate),d2=Math.round((C-d1)*rate);return[
   TALK([["robo","ピピッ。200%定率法。償却率 = 1 ÷ 耐用年数 × 2"]],{n:"200%定率法",g:"",d:"減価償却費 = (取得原価 − 減価償却累計額) × 償却率<br>償却率 = 1/耐用年数 × 2"}),
   CALC(`耐用年数 ${n}年の200%定率法の償却率は?(%で答える)`,"償却率(%)",Math.round(rate*100),`1÷${n}×2=${rate}(${Math.round(rate*100)}%)`),
   CALC(`備品 ${yn(C)}円、償却率 ${Math.round(rate*100)}%。1年目の減価償却費は?`,"減価償却費",d1,`${yn(C)}×${Math.round(rate*100)}%=${yn(d1)}`),
   CALC(`備品 ${yn(C)}円、200%定率法の償却率 ${Math.round(rate*100)}%。1年目の償却額は ${yn(d1)}円だった。2年目の減価償却費は?`,"減価償却費",d2,`(${yn(C)}−${yn(d1)})×${Math.round(rate*100)}%=${yn(d2)}`),
   JR(`決算。2年目の減価償却費 ${yn(d2)}円を計上する(間接法)。`,[["減価償却費",d2]],[["減価償却累計額",d2]],["備品","未払金"])]}},
 {id:"k4l2",name:"建設仮勘定と除却",make:lv=>{const tot=A(lv,3000000,8000000),pre=Math.round(tot*.3/1000)*1000,C=A(lv,300000,800000),acc=Math.round(C*rpick([.6,.7,.8])/1000)*1000,ev=r1k(5,30),loss=C-acc-ev;return[
   TALK([["gou","倉庫の工事、半分払ったけどまだ完成してないッス!"],["luna","…完成前に払ったお金は「建設仮勘定」。"]],{n:"建設仮勘定",g:"資産",d:"建設中の固定資産への支払い。完成したら建物などに振り替える。"}),
   JR(`倉庫の建設工事の前払いとして ${yn(pre)}円を当座預金から支払った。`,[["建設仮勘定",pre]],[["当座預金",pre]],["建物","前払金"]),
   JR(`倉庫(総工費 ${yn(tot)}円)が完成し引き渡しを受けた。前払い ${yn(pre)}円を差し引いた残りを当座預金から支払った。`,[["建物",tot]],[["建設仮勘定",pre],["当座預金",tot-pre]],["前払金","未払金"]),
   JR(`備品(取得原価 ${yn(C)}円、減価償却累計額 ${yn(acc)}円)を除却した。処分価値は ${yn(ev)}円と見積もった。`,[["減価償却累計額",acc],["貯蔵品",ev],["固定資産除却損",loss]],[["備品",C]],["固定資産売却損","未収入金"])]}},
 {id:"k4l3",name:"火災と未決算",make:lv=>{const C=A(lv,2000000,5000000),acc=Math.round(C*rpick([.3,.4,.5])/1000)*1000,bv=C-acc,ins=Math.random()<.5,pay=ins?bv+A(lv,50000,200000):bv-A(lv,50000,200000);return[
   TALK([["tencho","あらまぁ、倉庫が火事に…。保険金が決まるまでは「未決算」にしておくよ。"]],{n:"未決算",g:"",d:"保険金の額が決まるまで、焼けた資産の帳簿価額を一時的に入れておく科目。"}),
   JR(`倉庫(取得原価 ${yn(C)}円、減価償却累計額 ${yn(acc)}円)が焼失した。保険をかけているので保険会社に請求した。`,[["減価償却累計額",acc],["未決算",bv]],[["建物",C]],["火災損失","保険差益"]),
   JR(`保険金 ${yn(pay)}円の支払いが決まった(未決算 ${yn(bv)}円)。`,[["未収入金",pay]].concat(ins?[]:[["火災損失",bv-pay]]),[["未決算",bv]].concat(ins?[["保険差益",pay-bv]]:[]),[ins?"火災損失":"保険差益","現金"]),
   MC("保険金が帳簿価額より多かったときの科目は?",["保険差益","火災損失","固定資産売却益"],"保険差益","差額は保険差益(収益)。少なければ火災損失。")]}}
]});
K2({id:"k5",no:5,month:"株式会社 1年目",title:"リースとソフトウェア",story:"配達車をリースで借りて、レジのソフトも導入。目に見えない資産も記帳しよう。",color:"#1f6f8a",lessons:[
 {id:"k5l1",name:"ファイナンス・リース(利子込み法)",make:lv=>{const yr=rpick([4,5]),pay=r1k(100,300),tot=pay*yr,dep=tot/yr;return[
   TALK([["tencho","途中でやめられないリースは、買ったのと同じように「リース資産」にするんだよ。"]],{n:"ファイナンス・リース",g:"",d:"リース資産(資産)とリース債務(負債)を計上。<br>利子込み法:支払総額で計上する。"}),
   JR(`配達車を年 ${yn(pay)}円・${yr}年のファイナンス・リースで借りた(利子込み法)。`,[["リース資産",tot]],[["リース債務",tot]],["車両運搬具","未払金"]),
   JR(`1年分のリース料 ${yn(pay)}円を普通預金から支払った(利子込み法)。`,[["リース債務",pay]],[["普通預金",pay]],["支払利息","支払家賃"]),
   JR(`決算。リース資産 ${yn(tot)}円を耐用年数 ${yr}年・残存ゼロの定額法で減価償却する。`,[["減価償却費",dep]],[["減価償却累計額",dep]],["リース債務","リース資産"])]}},
 {id:"k5l2",name:"利子抜き法",make:lv=>{const yr=rpick([4,5]),pay=r1k(100,300),cash=pay*yr-r1k(10,40)*yr,prin=cash/yr,it=pay-prin;return[
   TALK([["luna","…利子抜き法は、見積現金購入価額で計上。払うたびに利息を分ける。"]],null),
   JR(`年 ${yn(pay)}円・${yr}年のリース契約(見積現金購入価額 ${yn(cash)}円)を結んだ(利子抜き法)。`,[["リース資産",cash]],[["リース債務",cash]],["支払利息","車両運搬具"]),
   CALC(`リース料 年 ${yn(pay)}円、元本の返済分は ${yn(cash)}÷${yr}年。1年分の利息は?(定額法)`,"支払利息",it,`${yn(pay)}−${yn(prin)}=${yn(it)}`),
   JR(`1年分のリース料 ${yn(pay)}円を普通預金から支払った(利子抜き法、利息は定額法)。`,[["リース債務",prin],["支払利息",it]],[["普通預金",pay]],["リース資産","支払手数料"])]}},
 {id:"k5l3",name:"ソフトウェアと研究開発費",make:lv=>{const sw=r1k(100,500)*5,am=sw/5,rd=A(lv,200000,800000),eq=A(lv,100000,300000);return[
   JR(`レジ用のソフトウェア ${yn(sw)}円を購入し、代金は翌月払いとした。`,[["ソフトウェア",sw]],[["未払金",sw]],["備品","買掛金"]),
   JR(`決算。ソフトウェア ${yn(sw)}円を5年で定額法により償却する(直接法)。`,[["ソフトウェア償却",am]],[["ソフトウェア",am]],["減価償却費","減価償却累計額"]),
   TALK([["gou","新商品の研究で、研究専用の機械も買ったッス!"],["luna","…研究のためだけの支出は、機械でも全部「研究開発費」。"]],{n:"研究開発費",g:"費用",d:"研究開発のための支出。研究専用の機械なども資産にせず、すぐ費用にする。"}),
   JR(`研究所の人件費 ${yn(rd)}円と、研究専用の機械 ${yn(eq)}円を普通預金から支払った。`,[["研究開発費",rd+eq]],[["普通預金",rd+eq]],["機械装置","ソフトウェア"])]}}
]});
K2({id:"k6",no:6,month:"株式会社 1年目",title:"引当金",story:"ボーナス、退職金、修繕…将来のお金の準備も帳簿にのせよう。",color:"#8a2a4a",lessons:[
 {id:"k6l1",name:"賞与引当金",make:lv=>{const a=A(lv,200000,600000),ex=A(lv,10000,80000);return[
   TALK([["gou","ボーナスまだッスか!?"],["tencho","決算までに働いた分は、払う前でも「賞与引当金」にしておくんだよ。"]],{n:"賞与引当金",g:"負債",d:"次期に払うボーナスのうち、当期に負担する分。<br>決算:賞与引当金繰入 / 賞与引当金"}),
   JR(`決算。次期に支給する賞与のうち当期負担分 ${yn(a)}円を引当金に計上する。`,[["賞与引当金繰入",a]],[["賞与引当金",a]],["賞与","未払費用"]),
   JR(`賞与 ${yn(a+ex)}円を普通預金から支給した。このうち ${yn(a)}円は賞与引当金を設定済み。`,[["賞与引当金",a],["賞与",ex]],[["普通預金",a+ex]],["賞与引当金繰入","給料"])]}},
 {id:"k6l2",name:"退職給付・修繕",make:lv=>{const a=A(lv,100000,400000),b=A(lv,50000,200000),c=A(lv,100000,300000),d=c+A(lv,20000,80000);return[
   JR(`決算。退職給付費用 ${yn(a)}円を計上する。`,[["退職給付費用",a]],[["退職給付引当金",a]],["給料","賞与引当金"]),
   JR(`従業員の退職にあたり、退職金 ${yn(b)}円を普通預金から支払った(引当金を取り崩す)。`,[["退職給付引当金",b]],[["普通預金",b]],["退職給付費用","給料"]),
   JR(`決算。次期の大規模修繕にそなえて ${yn(c)}円を引当金に計上する。`,[["修繕引当金繰入",c]],[["修繕引当金",c]],["修繕費","建物"]),
   JR(`修繕を行い ${yn(d)}円を当座預金から支払った。修繕引当金 ${yn(c)}円を取り崩す。`,[["修繕引当金",c],["修繕費",d-c]],[["当座預金",d]],["修繕引当金繰入","建物"])]}},
 {id:"k6l3",name:"商品保証と貸倒の個別評価",make:lv=>{const s=r1k(1000,3000),pc=rpick([1,2]),g=s*pc/100,ar=r1k(300,800),col=Math.round(ar*.4/1000)*1000,ind=(ar-col)/2;return[
   CALC(`当期の売上高 ${yn(s)}円の ${pc}%を商品保証引当金として設定する。金額は?`,"商品保証引当金",g,`${yn(s)}×${pc}%=${yn(g)}`),
   JR(`決算。商品保証引当金 ${yn(g)}円を設定する(前期の残高はない)。`,[["商品保証引当金繰入",g]],[["商品保証引当金",g]],["売上","修繕引当金"]),
   CALC(`経営が悪化したC社への売掛金 ${yn(ar)}円。担保で ${yn(col)}円は回収できる。残りの50%を貸倒引当金に設定する。金額は?`,"貸倒引当金",ind,`(${yn(ar)}−${yn(col)})×50%=${yn(ind)}`)]}}
]});
K2({id:"k7",no:7,month:"株式会社 1年目",title:"外貨建取引",story:"海外の雑貨を輸入することに!ドルの取引は円に直して記帳しよう。",color:"#2a6a3a",lessons:[
 {id:"k7l1",name:"取引日と決済日",make:lv=>{const d=r100(10,50),r1=rnd(105,150),r2=r1+rpick([-4,-3,-2,2,3,4]),y1=d*r1,y2=d*r2,diff=y2-y1;return[
   TALK([["tencho","ドルの取引は、その日のレートで円にするんだよ。"],["niya","円安で草"]],{n:"外貨建取引",g:"",d:"取引日:その日のレートで円に換算<br>決済日のレートとの差 → 為替差損益"}),
   CALC(`商品 ${yn(d)}ドルを掛けで仕入れた。取引日のレートは1ドル=${r1}円。仕入の金額は?`,"仕入",y1,`${yn(d)}×${r1}=${yn(y1)}`),
   JR(`商品 ${yn(d)}ドルを掛けで輸入した(1ドル=${r1}円)。`,[["仕入",y1]],[["買掛金",y1]],["前払金","為替差損益"]),
   JR(`買掛金 ${yn(d)}ドル(取引日 1ドル=${r1}円)を、1ドル=${r2}円で普通預金から支払った。`,[["買掛金",y1]].concat(diff>0?[["為替差損益",diff]]:[]),[["普通預金",y2]].concat(diff<0?[["為替差損益",-diff]]:[]),["仕入","支払手数料"])]}},
 {id:"k7l2",name:"決算の換算",make:lv=>{const d=r100(10,40),r1=rnd(110,145),r3=r1+rpick([-5,-3,3,5]),diff=d*(r3-r1);return[
   TALK([["luna","…決算では「お金で決済するもの」だけ決算日のレートに直す。売掛金・買掛金・現金など。商品や前払金は直さない。"]],null),
   MC("決算日のレートに換算し直すのは?",["買掛金","商品","前払金"],"買掛金","貨幣項目(売掛金・買掛金・外貨預金など)だけ換算替えする。"),
   JR(`決算。外貨建の買掛金 ${yn(d)}ドル(取引日 1ドル=${r1}円)を、決算日のレート1ドル=${r3}円に換算する。`,diff>0?[["為替差損益",diff]]:[["買掛金",-diff]],diff>0?[["買掛金",diff]]:[["為替差損益",-diff]],["仕入","売上"])]}},
 {id:"k7l3",name:"前払金があるとき",make:lv=>{const tot=r100(20,60),pr=Math.max(100,Math.round(tot*rpick([.1,.2,.3])/100)*100),r0=rnd(110,140),r1=r0+rpick([-3,2,4]),py=pr*r0,rest=(tot-pr)*r1;return[
   JR(`商品 ${yn(tot)}ドルの輸入契約をし、手付金 ${yn(pr)}ドルを普通預金から支払った(1ドル=${r0}円)。`,[["前払金",py]],[["普通預金",py]],["仕入","為替差損益"]),
   CALC(`商品を受け取った(1ドル=${r1}円)。前払金は ${yn(py)}円、残り ${yn(tot-pr)}ドルは掛け。仕入の金額は?`,"仕入",py+rest,`前払金 ${yn(py)} + ${yn(tot-pr)}×${r1}=${yn(rest)} → ${yn(py+rest)}`),
   JR(`商品 ${yn(tot)}ドルを受け取り、前払金 ${yn(py)}円を差し引いた残り ${yn(tot-pr)}ドルは掛けとした(1ドル=${r1}円)。`,[["仕入",py+rest]],[["前払金",py],["買掛金",rest]],["為替差損益","普通預金"])]}}
]});
K2({id:"k8",no:8,month:"株式会社 1年目",title:"税効果会計",story:"会計のもうけと税金のもうけはズレる。そのズレを調整する上級テク!",color:"#4a4a6a",lessons:[
 {id:"k8l1",name:"貸倒引当金の損金不算入",make:lv=>{const a=r1k(10,90),t=a*30/100;return[
   TALK([["robo","ピピッ。会計デハ費用、税金ノ計算デハ費用ニナラナイ…ズレ発生"],["luna","…そのズレ×税率を「繰延税金資産」にする。税金の前払いみたいなもの。"]],{n:"税効果会計",g:"",d:"将来の税金が減る差異 × 税率 → 繰延税金資産 / 法人税等調整額<br>(この章では税率30%)"}),
   CALC(`貸倒引当金繰入 ${yn(a)}円が税法上は費用にならなかった。税率30%。繰延税金資産は?`,"繰延税金資産",t,`${yn(a)}×30%=${yn(t)}`),
   JR(`決算。税法上は費用にならなかった貸倒引当金繰入 ${yn(a)}円(将来減算一時差異)について税効果会計を適用する(税率30%)。`,[["繰延税金資産",t]],[["法人税等調整額",t]],["繰延税金負債","法人税等"]),
   MC("法人税等調整額が貸方に出ると、損益計算書の税金は?",["減る","増える","変わらない"],"減る","法人税等から差し引かれる。")]}},
 {id:"k8l2",name:"減価償却の超過",make:lv=>{const book=r1k(100,300),tax=book-r1k(10,60),ex=book-tax,t=ex*30/100;return[
   CALC(`会計上の減価償却費 ${yn(book)}円、税法上の限度額 ${yn(tax)}円。償却超過額は?`,"償却超過額",ex,`${yn(book)}−${yn(tax)}=${yn(ex)}`),
   JR(`決算。償却超過額 ${yn(ex)}円について税効果会計を適用する(税率30%)。`,[["繰延税金資産",t]],[["法人税等調整額",t]],["繰延税金負債","減価償却費"]),
   JR(`その資産を売却し、差異 ${yn(ex)}円が解消した(税率30%)。`,[["法人税等調整額",t]],[["繰延税金資産",t]],["繰延税金負債","法人税等"])]}},
 {id:"k8l3",name:"その他有価証券と税効果",make:lv=>{const bv=r1k(200,500),up=r1k(10,60),t=up*30/100;return[
   TALK([["tencho","その他有価証券の評価差額にも税効果をかけるよ。こっちは法人税等調整額を使わないのがポイント。"]],null),
   JR(`決算。その他有価証券(取得原価 ${yn(bv)}円)の時価は ${yn(bv+up)}円。税効果会計を適用する(税率30%、全部純資産直入法)。`,[["その他有価証券",up]],[["繰延税金負債",t],["その他有価証券評価差額金",up-t]],["法人税等調整額","有価証券評価益"]),
   MC("その他有価証券の評価差額の税効果で使わない科目は?",["法人税等調整額","繰延税金負債","その他有価証券評価差額金"],"法人税等調整額","純資産に直接入れるので、損益の科目(法人税等調整額)は使わない。")]}}
]});
K2({id:"k9",no:9,month:"株式会社 2年目",title:"純資産と配当",story:"株主が増えて、配当のルールもきびしくなった。準備金の計算をマスターしよう。",color:"#6a3a7a",lessons:[
 {id:"k9l1",name:"株式の発行",make:lv=>{const pr=rpick([20000,50000,80000]),n=rpick([100,200,500]),t=pr*n,half=t/2;return[
   TALK([["tencho","株の払込金のうち、最低半分は資本金にしなきゃいけないの。残りは「資本準備金」にできるよ。"]],{n:"資本金と資本準備金",g:"",d:"払込金額のうち 1/2以上 → 資本金<br>残り → 資本準備金(会社法の最低限度)"}),
   CALC(`1株 ${yn(pr)}円で ${n}株を発行。会社法で認められる最低限の資本金は?`,"資本金",half,`${yn(t)}×1/2=${yn(half)}`),
   JR(`株式 ${n}株を1株 ${yn(pr)}円で発行し当座預金に払い込まれた。資本金は会社法の最低限度額とする。`,[["当座預金",t]],[["資本金",half],["資本準備金",t-half]],["利益準備金","繰越利益剰余金"])]}},
 {id:"k9l2",name:"配当と準備金",make:lv=>{const cap=rpick([10000000,20000000]),cr=r1k(500,1200)*1000/1000,div=r1k(500,2000),rr=cap/4-cr-r1k(20,250),need=Math.min(div/10,cap/4-(cr+rr)),bet=r1k(50,300);return[
   TALK([["luna","…配当するとき、準備金は配当の1/10。でも資本準備金と利益準備金の合計が資本金の1/4になったら、そこまで。"]],{n:"利益準備金の積み立て",g:"",d:"積立額 = 配当 × 1/10<br>ただし (資本準備金+利益準備金) が 資本金×1/4 に達するまで"}),
   CALC(`資本金 ${yn(cap)}円、資本準備金 ${yn(cr)}円、利益準備金 ${yn(rr)}円。配当 ${yn(div)}円のとき積み立てる利益準備金は?`,"利益準備金",need,`配当×1/10=${yn(div/10)}、上限 ${yn(cap/4)}−${yn(cr+rr)}=${yn(cap/4-cr-rr)} → 小さいほう ${yn(need)}`),
   JR(`株主総会で、配当 ${yn(div)}円、利益準備金 ${yn(need)}円、別途積立金 ${yn(bet)}円を繰越利益剰余金から処分することが決まった。`,[["繰越利益剰余金",div+need+bet]],[["未払配当金",div],["利益準備金",need],["別途積立金",bet]],["資本準備金","資本金"])]}},
 {id:"k9l3",name:"株主資本等変動計算書",make:lv=>{const cap=r1k(5,9)*1000000/1000,cr=r1k(300,800),rr=r1k(100,400),re=r1k(800,2000),nc=r1k(500,1000),div=r1k(200,600),rv=div/10,ni=r1k(500,1500);return[
   TALK([["tencho","1年間で純資産がどう動いたかをまとめた表だよ。新株発行も配当も利益も全部ここに出てくる。"]],null),
   TBL(`当期:新株を発行し ${yn(nc*2)}円が払い込まれた(1/2を資本金)。配当 ${yn(div)}円(利益準備金 ${yn(rv)}円を積み立て)。当期純利益 ${yn(ni)}円。`,
     ["","資本金","資本準備金","利益準備金","繰越利益剰余金"],
     [["当期首残高",cap,cr,rr,re],["新株の発行",B_(nc),B_(nc),"",""],["剰余金の配当","","",B_(rv),B_(-(div+rv))],["当期純利益","","","",B_(ni)],["当期末残高",B_(cap+nc),B_(cr+nc),B_(rr+rv),B_(re-div-rv+ni)]],
     "減るところはマイナス(−)で入力。電卓で 0 − 金額 = と計算すると入れられる。","株主資本等変動計算書")]}}
]});
K2({id:"k10",no:10,month:"株式会社 2年目",title:"収益認識",story:"商品と保守サービスのセット販売を始めた。売上はいつ計上する?",color:"#2a7a6a",lessons:[
 {id:"k10l1",name:"履行義務が2つ",make:lv=>{const g=A(lv,200000,600000),sv=rnd(1,5)*12000,m=rpick([3,4,6]),rec=sv/12*m;return[
   TALK([["luna","…商品の引き渡しと、1年間の保守サービス。約束(履行義務)が2つ。終わった分だけ売上にする。"]],{n:"契約負債",g:"負債",d:"代金は受け取ったが、まだ果たしていない約束の分。前受金と同じイメージ。"}),
   JR(`商品 ${yn(g)}円と1年間の保守サービス ${yn(sv)}円をセットで販売し、代金は現金で受け取った。商品は引き渡し済み。`,[["現金",g+sv]],[["売上",g],["契約負債",sv]],["前受金","売掛金"]),
   CALC(`保守サービス ${yn(sv)}円(1年分)のうち、決算までに ${m}か月分を提供した。収益にする額は?`,"売上",rec,`${yn(sv)}×${m}/12=${yn(rec)}`),
   JR(`決算。保守サービスのうち当期に提供した ${yn(rec)}円を収益に計上する。`,[["契約負債",rec]],[["売上",rec]],["前受収益","役務収益"])]}},
 {id:"k10l2",name:"契約資産",make:lv=>{const a=A(lv,100000,300000),b=A(lv,100000,300000);return[
   TALK([["tencho","商品AとBをセットで売る契約。Aは先に渡したけど、請求できるのはBも渡してから…そんなときは「契約資産」。"]],{n:"契約資産",g:"資産",d:"約束を果たしたが、まだ請求できない対価。請求できるようになったら売掛金へ。"}),
   JR(`商品A ${yn(a)}円を引き渡した。代金は商品Bの引き渡し後に請求する契約である。`,[["契約資産",a]],[["売上",a]],["売掛金","前受金"]),
   JR(`商品B ${yn(b)}円を引き渡し、AとBの代金 ${yn(a+b)}円を請求した(掛け)。`,[["売掛金",a+b]],[["契約資産",a],["売上",b]],["契約負債","前受金"])]}},
 {id:"k10l3",name:"割戻とサービス業",make:lv=>{const s=A(lv,300000,800000),rb=Math.round(s*.02/100)*100,w=A(lv,100000,300000),rv=w+A(lv,50000,200000);return[
   JR(`商品 ${yn(s)}円を掛けで販売した。うち ${yn(rb)}円は売上割戻しとして返金が見込まれる。`,[["売掛金",s]],[["売上",s-rb],["返金負債",rb]],["契約負債","前受金"]),
   TALK([["gou","うちの配達サービス、他の店からも頼まれるようになったッス!"],["tencho","サービス業は「役務収益」と「役務原価」を使うよ。"]],null),
   JR(`配達サービスのための人件費 ${yn(w)}円を仕掛品に振り替えた(給料として計上済み)。`,[["仕掛品",w]],[["給料",w]],["役務原価","製品"]),
   JR(`配達サービスが完了し、代金 ${yn(rv)}円を掛けとした。対応する仕掛品 ${yn(w)}円を役務原価に振り替える。`,[["売掛金",rv],["役務原価",w]],[["役務収益",rv],["仕掛品",w]],["売上","売上原価"])]}}
]});
K2({id:"k11",no:11,month:"株式会社 2年目",title:"本支店会計",story:"となり町に支店ができた!本店と支店のお金のやりとりを記録しよう。",color:"#3a5a8a",lessons:[
 {id:"k11l1",name:"本店勘定と支店勘定",make:lv=>{const a=A(lv,100000,500000),b=A(lv,50000,200000);return[
   TALK([["tencho","本店の帳簿には「支店」、支店の帳簿には「本店」という勘定を作るんだよ。貸し借りのメモみたいなものさ。"]],{n:"本店・支店勘定",g:"",d:"本店側の「支店」勘定と、支店側の「本店」勘定は、<br>貸借が逆で金額が一致する。"}),
   JR(`(本店の仕訳)支店に現金 ${yn(a)}円を送金した。`,[["支店",a]],[["現金",a]],["本店","未収入金"]),
   JR(`(支店の仕訳)本店から現金 ${yn(a)}円を受け取った。`,[["現金",a]],[["本店",a]],["支店","借入金"]),
   JR(`(支店の仕訳)本店の買掛金 ${yn(b)}円を、支店が現金で支払った。`,[["本店",b]],[["現金",b]],["買掛金","支店"])]}},
 {id:"k11l2",name:"支店間の取引",make:lv=>{const a=A(lv,50000,200000);return[
   TALK([["luna","…支店どうしの取引も、本店を通したことにする。本店集中計算制度。"]],null),
   JR(`(本店の仕訳)A支店がB支店に現金 ${yn(a)}円を送金した。本店集中計算制度による。`,[["B支店",a]],[["A支店",a]],["本店","現金"]),
   JR(`(A支店の仕訳)B支店に現金 ${yn(a)}円を送金した。本店集中計算制度による。`,[["本店",a]],[["現金",a]],["B支店","支店"]),
   MC("合併財務諸表を作るとき、本店勘定と支店勘定はどうする?",["相殺して消す","両方とも表示する","資本金に加える"],"相殺して消す","会社の内部のやりとりなので、外部向けの財務諸表には出さない。")]}},
 {id:"k11l3",name:"合併財務諸表",make:lv=>{const h=A(lv,2000000,4000000),s=A(lv,800000,1500000),hc=A(lv,1000000,2000000),sc=A(lv,400000,800000);return[
   CALC(`本店の売上 ${yn(h)}円、支店の売上 ${yn(s)}円(本支店間の取引はない)。合併損益計算書の売上高は?`,"売上高",h+s,`${yn(h)}+${yn(s)}`),
   CALC(`本店の売上原価 ${yn(hc)}円、支店 ${yn(sc)}円。合併後の売上総利益は?(売上高 ${yn(h+s)}円)`,"売上総利益",h+s-hc-sc,`${yn(h+s)}−${yn(hc+sc)}`),
   MC("支店の当期純利益を本店に振り替えたとき、本店の仕訳は?",["支店 / 損益","損益 / 支店","本店 / 損益"],"支店 / 損益","支店のもうけが本店の損益に入る。支店の帳簿では「損益 / 本店」。")]}}
]});
K2({id:"k12",no:12,month:"株式会社 2年目",title:"連結会計",story:"ついにポン吉商店を子会社に!親子まとめて1つの会社として決算書を作る。",color:"#9a2a2a",lessons:[
 {id:"k12l1",name:"資本連結",make:lv=>{const c=r1k(10,30)*100,re=r1k(2,10)*100,pct=rpick([60,70,80]),eq=c+re,par=eq*pct/100,gw=r1k(2,8)*100,cost=par+gw,nci=eq-par;return[
   TALK([["pon","まさか、ぼくの店が子会社になるとは…ポン"],["tencho","親会社の投資(子会社株式)と、子会社の資本を消し合うのが連結の第一歩だよ。"]],{n:"資本連結",g:"",d:"子会社の資本 × 親の持分 と 子会社株式 の差 → のれん<br>子会社の資本 × 他の株主の持分 → 非支配株主持分"}),
   CALC(`子会社の資本金 ${yn(c)}円・利益剰余金 ${yn(re)}円。親会社が${pct}%を ${yn(cost)}円で取得。のれんは?`,"のれん",gw,`(${yn(c)}+${yn(re)})×${pct}%=${yn(par)}、${yn(cost)}−${yn(par)}=${yn(gw)}`),
   CALC(`子会社の資本金 ${yn(c)}円・利益剰余金 ${yn(re)}円。親会社が${pct}%を取得した。非支配株主持分は?`,"非支配株主持分",nci,`${yn(eq)}×${100-pct}%=${yn(nci)}`),
   JR(`支配獲得日の資本連結の仕訳。子会社の資本金 ${yn(c)}円、利益剰余金 ${yn(re)}円、子会社株式 ${yn(cost)}円(持分${pct}%)。`,[["資本金",c],["利益剰余金",re],["のれん",gw]],[["子会社株式",cost],["非支配株主持分",nci]],["資本準備金","繰越利益剰余金"])]}},
 {id:"k12l2",name:"のれん償却と利益の按分",make:lv=>{const gw=r1k(1,9)*1000,am=gw/10,ni=r1k(100,500),pct=rpick([60,70,80]),nci=ni*(100-pct)/100,dv=r1k(50,200),dp=dv*pct/100,dn=dv-dp;return[
   JR(`連結。のれん ${yn(gw)}円を10年で定額法により償却する。`,[["のれん償却",am]],[["のれん",am]],["減価償却費","利益剰余金"]),
   JR(`連結。子会社の当期純利益 ${yn(ni)}円のうち非支配株主の持分(${100-pct}%)を振り替える。`,[["非支配株主に帰属する当期純利益",nci]],[["非支配株主持分",nci]],["のれん","利益剰余金"]),
   JR(`連結。子会社が配当 ${yn(dv)}円を行った(親会社の持分${pct}%)。`,[["受取配当金",dp],["非支配株主持分",dn]],[["剰余金の配当",dv]],["のれん","未払配当金"])]}},
 {id:"k12l3",name:"内部取引と未実現利益",make:lv=>{const s=A(lv,500000,1500000),inv=r1k(50,200),rate=rpick([20,25,30]),un=inv*rate/100,ar=A(lv,100000,300000);return[
   TALK([["luna","…親子間の売買は、グループの中でお金が回っただけ。外部に売ってないから消す。"]],{n:"内部取引の消去",g:"",d:"親子間の売上と仕入(売上原価)を相殺<br>親子間の売掛金と買掛金を相殺<br>子会社の在庫に残る親の利益(未実現利益)も消す"}),
   JR(`連結。親会社から子会社への売上高 ${yn(s)}円を相殺消去する。`,[["売上高",s]],[["売上原価",s]],["売掛金","仕入"]),
   JR(`連結。親会社の子会社に対する売掛金 ${yn(ar)}円を相殺消去する。`,[["買掛金",ar]],[["売掛金",ar]],["売上高","未払金"]),
   CALC(`子会社の期末在庫のうち ${yn(inv)}円は親会社から仕入れたもの。親会社の利益率は${rate}%。未実現利益は?`,"未実現利益",un,`${yn(inv)}×${rate}%=${yn(un)}`),
   JR(`連結。子会社の期末商品に含まれる、親会社が付けた利益(未実現利益)${yn(un)}円を消去する(ダウンストリーム)。`,[["売上原価",un]],[["商品",un]],["売上高","繰越商品"])]}}
]});
/* ===== 大問チャレンジ(連結精算表を手順どおりに解く) ===== */
const DQ_PROC=[["開始仕訳","投資と資本の相殺","資料1"],["のれんの償却","","資料1"],["子会社の利益の振替","非支配株主へ","資料2"],["配当の修正","","資料2"],["債権債務・取引高の相殺","","資料3"],["貸倒引当金の修正","","資料3・4"],["未実現利益の消去","商品・土地","資料5・6"],["連結の列を集計","","表"]];
const DQ_ROWS=[["貸借対照表"],["売掛金","BS"],["貸倒引当金","BS"],["商品","BS"],["貸付金","BS"],["土地","BS"],["のれん","BS"],["子会社株式","BS"],["買掛金","BS"],["借入金","BS"],["非支配株主持分","BS"],
  ["損益計算書"],["売上高","PL"],["売上原価","PL"],["販売費及び一般管理費","PL"],["のれん償却","PL"],["受取配当金","PL"],["受取利息","PL"],["支払利息","PL"],["土地売却益","PL"],["非支配株主に帰属する当期純利益","PL"],
  ["株主資本等変動計算書"],["資本金期首残高","SS"],["資本剰余金期首残高","SS"],["利益剰余金期首残高","SS"],["剰余金の配当","SS"]];
const DQ_MAP={資本金:"資本金期首残高",資本剰余金:"資本剰余金期首残高",利益剰余金:"利益剰余金期首残高",貸倒引当金繰入:"販売費及び一般管理費"};
function dqGen(lv){
  const R=(a,b,u)=>(a+Math.floor(Math.random()*(b-a+1)))*(u||1000);
  const P={pct:rpick([60,70,80]),C:R(5,15,10000),RE0:R(4,10,10000),gw:R(5,30),NI:R(20,60),DIV:R(8,24),AR:R(4,10,10000),LOAN:R(3,8,10000),SALES:R(30,70,10000),INV:R(5,15,4000),rate:rpick([20,25,30]),LB:R(4,8,5000),lv:lv||0};
  P.CS=P.C/2;P.LS=P.LB+R(5,15);
  const eq=P.C+P.CS+P.RE0;P.cost=eq*P.pct/100+P.gw;
  /* 個別財務諸表(P社・S社) */
  const ar=R(200,400),sar=R(80,200);
  P.ind={売掛金:[P.AR+ar,sar],貸倒引当金:[-(P.AR+ar)*2/100,-sar*2/100],商品:[R(150,300),P.INV+R(10,40)],貸付金:[P.LOAN+R(0,8,10000),0],土地:[R(500,800),P.LS+R(0,30)],のれん:[0,0],子会社株式:[P.cost,0],
    買掛金:[R(150,250),P.AR+R(30,80)],借入金:[R(100,200),P.LOAN+R(0,30)],非支配株主持分:[0,0]};
  const ps=P.SALES+R(2000,3500),ss=R(800,1600);P.INT=P.LOAN/100;
  Object.assign(P.ind,{売上高:[ps,ss],売上原価:[Math.round(ps*.6/1000)*1000,Math.max(P.SALES+P.INV,Math.round(ss*.65/1000)*1000)],販売費及び一般管理費:[R(800,1200),R(200,500)],のれん償却:[0,0],
    受取配当金:[P.DIV*P.pct/100+R(0,20),0],受取利息:[P.INT+R(5,15,100),0],支払利息:[R(10,30,100),P.INT+R(0,5,100)],土地売却益:[P.LS-P.LB+R(0,10),0],非支配株主に帰属する当期純利益:[0,0],
    資本金期首残高:[R(80,120,10000),P.C],資本剰余金期首残高:[R(20,40,10000),P.CS],利益剰余金期首残高:[R(100,160,10000),P.RE0],剰余金の配当:[R(50,100),P.DIV]});
  return P}
/* 資料(数字に線を引いた形)。hl=この問題で使う数字 */
function dqMat(P,refs,hl){
  hl=hl||[];const f=(k,v,suf)=>`<span class="${hl.includes(k)?"dqhl":"dqn"}">${v}${suf||""}</span>`,y=k=>f(k,yn(P[k]));
  const M={1:`P社はX1年3月31日にS社の発行済株式の${f("pct",P.pct,"%")}を${y("cost")}で取得し、支配を獲得した。この日のS社の純資産は、資本金${y("C")}、資本剰余金${y("CS")}、利益剰余金${y("RE0")}。のれんは翌年度から${f("ten",10,"年")}で定額法により償却する。`,
    2:`X1年度のS社の当期純利益は${y("NI")}。期中にS社は${y("DIV")}の剰余金の配当を行った。`,
    3:`P社からS社への債権・取引(X1年度):売掛金${y("AR")}、貸付金${y("LOAN")}、売上高${y("SALES")}、受取利息${y("INT")}。`,
    4:`P社は期末の売掛金に${f("two",2,"%")}の貸倒引当金を設定している。`,
    5:`S社の期末商品のうち${y("INV")}はP社から仕入れたもの。P社の売上総利益率は${f("rate",P.rate,"%")}。`,
    6:`X1年度中にP社は土地(帳簿価額${y("LB")})をS社に${y("LS")}で売却した。`};
  return refs.map(i=>`<div class="dqmi"><b>${i}.</b>${M[i]}</div>`).join("")}
function dqSteps(P){
  const pct=P.pct,np=100-pct,eq=P.C+P.CS+P.RE0,nci0=eq*np/100,am=P.gw/10,nciNI=P.NI*np/100,dp=P.DIV*pct/100,dn=P.DIV-dp,bad=P.AR*2/100,un=P.INV*P.rate/100,gain=P.LS-P.LB;
  const out=[],ADJ=[];let first=0,lastL=0;
  const Z=(st,refs,hl)=>{const d={no:st,mat:dqMat(P,refs,hl),first:first!==st};first=st;return d};
  const add=(s,st,refs,hl)=>{if(st!==lastL){lastL=st;const t=!(P.y2&&st===1)&&dqLessonTalk(P.y2?2:1,st,P.y2?DQ2_PROC:DQ_PROC);if(t)out.push(t)}s.dm=Z(st,refs,hl);s.dm.y=P.y2?2:1;s.dqP=1;out.push(s);if(s.t==="jr"){s.L.forEach(x=>ADJ.push({st,row:DQ_MAP[x[0]]||x[0],sd:"L",v:x[1]}));s.R.forEach(x=>ADJ.push({st,row:DQ_MAP[x[0]]||x[0],sd:"R",v:x[1]}))}return s};
  const talk=(kind,o,line)=>out.push(Object.assign(TALK([["tencho",line,"nikkori"]],null),{dq:Object.assign({kind},o)}));
  talk("sheet",{mat:dqMat(P,[1,2,3,4,5,6])},"今日は本番形式の大問だよ。いきなり表を埋めようとしないで、まずは資料と表を全体からながめるんだ。");
  talk("map",{cur:1},"連結はね、<b>解く順番</b>がいちばん大事さね。この順に1つずつ片づけていけば、どんなに長い問題でもこわくないよ。");
  add(CALC("支配獲得日のS社の純資産の合計は?","S社の純資産",eq,`${yn(P.C)}+${yn(P.CS)}+${yn(P.RE0)}=${yn(eq)}`),1,[1],["C","CS","RE0"]);
  add(CALC(`支配獲得日の非支配株主持分は?(親会社の持分は${pct}%)`,"非支配株主持分",nci0,`${yn(eq)}×${np}%=${yn(nci0)}`),1,[1],["pct"]);
  add(CALC("のれんの金額は?","のれん",P.gw,`${yn(P.cost)}−${yn(eq)}×${pct}%=${yn(P.gw)}`),1,[1],["cost","pct"]);
  add(JR("開始仕訳(投資と資本の相殺消去)を完成させよう。",[["資本金",P.C],["資本剰余金",P.CS],["利益剰余金",P.RE0],["のれん",P.gw]],[["子会社株式",P.cost],["非支配株主持分",nci0]],["受取配当金"]),1,[1],["C","CS","RE0","cost"]);
  talk("fill",{from:1,to:1},"開始仕訳が修正・消去欄に入ったよ。子会社株式とS社の資本が消えて、のれんと非支配株主持分が出てきたね。");
  add(JR(`のれん ${yn(P.gw)} を10年で償却する仕訳は?`,[["のれん償却",am]],[["のれん",am]],["利益剰余金"],[P.gw]),2,[1],["ten"]);
  add(CALC(`S社の当期純利益のうち、非支配株主(${np}%)のぶんは?`,"非支配株主に帰属する当期純利益",nciNI,`${yn(P.NI)}×${np}%=${yn(nciNI)}`),3,[2],["NI"]);
  add(JR("S社の当期純利益を非支配株主に振り替える仕訳は?",[["非支配株主に帰属する当期純利益",nciNI]],[["非支配株主持分",nciNI]],["利益剰余金"]),3,[2],["NI"]);
  add(JR(`S社の配当 ${yn(P.DIV)} を修正する仕訳は?(P社の持分${pct}%)`,[["受取配当金",dp],["非支配株主持分",dn]],[["剰余金の配当",P.DIV]],["のれん"]),4,[2],["DIV"]);
  talk("fill",{from:2,to:4},"のれんの償却、利益の振替、配当の修正まで入った。ここまでが「資本連結」。次はP社とS社の間の取引を消していくよ。");
  add(JR("P社からS社への売上高と、S社の仕入(売上原価)を相殺する仕訳は?",[["売上高",P.SALES]],[["売上原価",P.SALES]],["売掛金"]),5,[3],["SALES"]);
  add(JR("P社とS社の間の債権・債務を相殺する仕訳は?",[["買掛金",P.AR],["借入金",P.LOAN]],[["売掛金",P.AR],["貸付金",P.LOAN]],["売上高"]),5,[3],["AR","LOAN"]);
  add(JR("貸付金の利息を相殺する仕訳は?",[["受取利息",P.INT]],[["支払利息",P.INT]],["貸付金"]),5,[3],["INT"]);
  add(CALC("消した売掛金にかかっていた貸倒引当金は?","貸倒引当金の修正",bad,`${yn(P.AR)}×2%=${yn(bad)}`),6,[3,4],["AR","two"]);
  add(JR("貸倒引当金を修正する仕訳は?",[["貸倒引当金",bad]],[["貸倒引当金繰入",bad]],["売掛金"]),6,[3,4],["AR","two"]);
  talk("fill",{from:5,to:6},"グループの中だけの取引は、外から見ればなかったのと同じ。だから全部消すんだよ。貸倒引当金も、消した売掛金のぶんは要らなくなるね。");
  add(CALC("S社の期末商品に含まれる未実現利益は?","未実現利益(商品)",un,`${yn(P.INV)}×${P.rate}%=${yn(un)}`),7,[5],["INV","rate"]);
  add(JR("商品の未実現利益を消去する仕訳は?(ダウンストリーム)",[["売上原価",un]],[["商品",un]],["売上高"]),7,[5],["INV","rate"]);
  add(CALC("土地の売却で出た未実現利益は?","未実現利益(土地)",gain,`${yn(P.LS)}−${yn(P.LB)}=${yn(gain)}`),7,[6],["LB","LS"]);
  add(JR("土地の未実現利益を消去する仕訳は?",[["土地売却益",gain]],[["土地",gain]],["売上原価"]),7,[6],["LB","LS"]);
  talk("fill",{from:7,to:7},"これで修正・消去欄は全部うまった!あとは科目ごとに足し引きして、連結の列を出すだけさね。");
  const adjOf=row=>ADJ.filter(a=>a.row===row).map(a=>(a.sd==="L"?"借":"貸")+yn(a.v)).join(" ")||"―";
  const sum=(row,plusL)=>{const [p,s]=P.ind[row];return p+s+ADJ.filter(a=>a.row===row).reduce((t,a)=>t+((a.sd==="L")===plusL?a.v:-a.v),0)};
  const trow=(row,plusL)=>[row,P.ind[row][0],P.ind[row][1],adjOf(row),{a:sum(row,plusL)}];
  const tq="P社+S社に修正・消去欄を足し引きして、連結の列をうめよう。資産・費用は<b>借で+、貸で−</b>。負債・純資産・収益は<b>貸で+、借で−</b>。";
  add({t:"tbl",title:"連結貸借対照表",q:tq,cols:["科目","P社","S社","修正・消去","連結"],rows:[trow("のれん",true),trow("商品",true),trow("土地",true),trow("非支配株主持分",false)],
    ex:`のれん ${yn(P.gw)}−${yn(am)}=${yn(P.gw-am)} / 非支配株主持分 ${yn(nci0)}+${yn(nciNI)}−${yn(dn)}=${yn(nci0+nciNI-dn)}`},8,[],[]);
  add({t:"tbl",title:"連結損益計算書",q:tq,cols:["科目","P社","S社","修正・消去","連結"],rows:[trow("売上高",false),trow("売上原価",true),trow("受取利息",false),trow("非支配株主に帰属する当期純利益",true)],
    ex:`売上原価は、相殺で${yn(P.SALES)}減り、未実現利益で${yn(un)}増える`},8,[],[]);
  talk("fill",{from:1,to:7,end:1},"よくやったね!これが本番の連結精算表の解き方さ。<b>開始仕訳 → のれん → 利益 → 配当 → 内部取引 → 未実現</b>。この順番を体に覚えさせるんだよ。");
  out.forEach(s=>{if(s.dq&&s.dq.kind==="fill")s.dq.adj=ADJ.filter(a=>a.st<=s.dq.to).map(a=>Object.assign({nw:a.st>=s.dq.from&&!s.dq.end},a))});
  out.forEach(s=>{if(s.dq&&s.dq.kind==="sheet")s.dq.ind=P.ind});
  return out}
function dqSheetHTML(ind,adj,mode,ROWS){/* mode: "ind"=個別のみ / "adj"=修正・消去 */
  const used=new Set((adj||[]).map(a=>a.row));
  return`<table class="dqtb"><thead><tr><th>科目</th>${mode==="ind"?"<th>P社</th><th>S社</th><th>連結</th>":"<th>借方</th><th>貸方</th>"}</tr></thead><tbody>${(ROWS||DQ_ROWS).map(([n,k])=>{
    if(!k)return`<tr class="sec"><td colspan="${mode==="ind"?4:3}">${n}</td></tr>`;
    if(mode==="ind"){const [p,s]=ind[n];const v=x=>x?(x<0?"△"+yn(-x):yn(x)):"";return`<tr><td>${n}</td><td class="n">${v(p)}</td><td class="n">${v(s)}</td><td class="q"></td></tr>`}
    if(!used.has(n))return"";const L=adj.filter(a=>a.row===n&&a.sd==="L"),R=adj.filter(a=>a.row===n&&a.sd==="R");
    const c=a=>`<span class="${a.nw?"nw":""}">${yn(a.v)}</span>`;
    return`<tr><td>${n}</td><td class="n">${L.map(c).join("<br>")}</td><td class="n">${R.map(c).join("<br>")}</td></tr>`}).join("")}</tbody></table>`}
function dqZoom(d){const PR=d.proc||DQ_PROC;return`<div class="dqz ${d.first?"first":""}"><div class="dqst">${PR.map((_,i)=>`<i class="${i+1<d.no?"on":i+1===d.no?"cur":""}"></i>`).join("")}</div>
  <div class="dqzt">${"①②③④⑤⑥⑦⑧"[d.no-1]} ${PR[d.no-1][0]}</div>${d.mat?`<div class="dqpp">${d.mat}</div>`:""}</div>`}
function dqTalkRender(s,body,chk){
  const d=s.dq,[w,line,f]=s.lines[0],PR=d.proc||DQ_PROC;
  let main="";
  if(d.kind==="sheet")main=`<div class="dqpp big"><div class="dqph">大問 連結精算表 <small>(単位:千円)</small></div><div class="dqsub">次の資料にもとづいて、${d.lead||"連結第1年度(X1年4月1日〜X2年3月31日)"}の連結精算表を作成しなさい。</div>${d.mat}<div class="dqsub">【連結精算表】</div>${dqSheetHTML(d.ind,null,"ind",d.rows)}</div>`;
  if(d.kind==="map")main=`<div class="dqmap">${PR.map(([n,sub,rf],i)=>`<div class="dqmr ${i+1===d.cur?"cur":""}" style="animation-delay:${i*.08}s"><b>${"①②③④⑤⑥⑦⑧"[i]}</b><span>${n}${sub?`<small>${sub}</small>`:""}</span><em>${rf}</em></div>`).join("")}</div>`;
  if(d.kind==="lesson"){const L=DQL[d.y][d.no];main=`<div class="dqst">${PR.map((_,i)=>`<i class="${i+1<d.no?"on":i+1===d.no?"cur":""}"></i>`).join("")}</div><div class="dqzt">${"①②③④⑤⑥⑦⑧"[d.no-1]} ${PR[d.no-1][0]}<small> ・ ミニ授業</small></div><div class="rdcard dqcard"><div class="rdcn">📇 ポイント</div><div class="rdcd">${L.t}</div>${L.f.length?`<div class="rdcn" style="margin-top:8px">✍️ 仕訳の形</div>${dqFormHTML(L.f)}`:""}</div>`}
  if(d.kind==="tt")main=`<div class="dqzt">🗓 タイムテーブル</div><div class="dqpp">${dqTT(d.tt,d.upto)}</div>`;
  if(d.kind==="fill")main=`<div class="dqst">${PR.map((_,i)=>`<i class="${i+1<=d.to?"on":""}"></i>`).join("")}</div><div class="dqzt">${d.end?"🎉 修正・消去欄 完成":"📋 精算表にもどる"}</div><div class="dqpp">${dqSheetHTML(null,d.adj,"adj",d.rows)}</div>`;
  body.innerHTML=`<div class="rdtag">📜 大問チャレンジ</div>${main}<div class="rdl">${castFace(w,f)}<div class="rdbb"></div></div>`;
  if(d.kind==="sheet"){const pp=body.querySelector(".dqpp");pp.classList.add("dqin")}
  body.querySelectorAll(".dqtb .nw").forEach((e,i)=>e.style.animationDelay=(.3+i*.12)+"s");
  const bb=body.querySelector(".rdl .rdbb");let tw=typeOut(bb,line,w,()=>{chk.textContent=d.kind==="sheet"?"解く順番を見る":d.end?"結果へ":"つぎへ"});
  chk.textContent="▶ スキップ";chk.disabled=false;
  chk.onclick=()=>{se("key","IN");if(!tw.done){tw.skip();return}rdNext()};
}
function dqHas(){return!!(REC.dmSave&&REC.dmSave.P)}
/* ===== 大問:A ミニ授業 / B 段階ヒント / D まちがえ方の診断 ===== */
const DQ_SIGN=`<div class="dqsg"><div><b>借で+ 貸で−</b><small>資産・費用</small></div><div><b>貸で+ 借で−</b><small>負債・純資産・収益</small></div></div>`;
const DQL={1:{
  1:{l:"まずは開始仕訳。P社が払ったお金(子会社株式)と、S社の資本を消し合うよ。",t:"子会社株式(P社の投資)と、S社の資本のうちP社のぶんを消し合う。その差が<b>のれん</b>。S社の資本のうち他の株主のぶんは<b>非支配株主持分</b>になる。",f:[[["資本金","資本剰余金","利益剰余金","のれん"],["子会社株式","非支配株主持分"]]]},
  2:{l:"次は、のれんの償却。毎年少しずつ費用にしていくんだ。",t:"のれんは、のれんの金額 ÷ 償却年数 を毎年<b>のれん償却</b>(費用)にする。",f:[[["のれん償却"],["のれん"]]]},
  3:{l:"S社のもうけを、P社のぶんと他の株主のぶんに分けるよ。",t:"S社の当期純利益のうち、非支配株主のぶんは親会社のものじゃない。だから<b>非支配株主に帰属する当期純利益</b>に振り替える。",f:[[["非支配株主に帰属する当期純利益"],["非支配株主持分"]]]},
  4:{l:"S社が配当したお金は、グループの中でお金が動いただけ。消すよ。",t:"P社のぶん → P社の<b>受取配当金</b>を消す。非支配株主のぶん → <b>非支配株主持分</b>を減らす。",f:[[["受取配当金","非支配株主持分"],["剰余金の配当"]]]},
  5:{l:"P社とS社の間の売り買いや貸し借りは、外から見たらなかったのと同じさね。",t:"グループ内の取引は、<b>同じ金額を左右で消し合う</b>。売上と仕入、売掛金と買掛金、貸付金と借入金、受取利息と支払利息がペア。",f:[[["売上高"],["売上原価"]],[["買掛金","借入金"],["売掛金","貸付金"]],[["受取利息"],["支払利息"]]]},
  6:{l:"消した売掛金に、貸倒引当金がかかってたね。それも要らなくなるよ。",t:"消した売掛金 × 設定率 のぶん、<b>貸倒引当金を減らし</b>、繰入(費用)も減らす。",f:[[["貸倒引当金"],["貸倒引当金繰入"]]]},
  7:{l:"S社の在庫や土地に、P社が乗せたもうけが残っている。まだグループの外に売れてないもうけは消すんだよ。",t:"商品:期末商品 × 利益率 = 未実現利益。土地:売った値段 − 帳簿価額。どちらも<b>もうけを消して、資産を元の値段に戻す</b>。",f:[[["売上原価"],["商品"]],[["土地売却益"],["土地"]]]},
  8:{l:"最後に、科目ごとに足し引きして連結の数字を出すよ。足すか引くかは科目のグループで決まる。",t:"<b>P社 + S社</b> に、修正・消去欄を足し引きする。"+DQ_SIGN,f:[]}},
 2:{
  2:{l:"タイムテーブルの前期末の列を見て、開始仕訳を書くよ。",t:"開始仕訳は、<b>前の年までの連結の仕訳を全部まとめたもの</b>。前の年の損益の科目(のれん償却など)は全部「利益剰余金」になる。<br>利益剰余金 = 前期末の利益剰余金 − 増えたぶん × P社の持分 + のれん償却",f:[[["資本金","資本剰余金","利益剰余金","のれん"],["子会社株式","非支配株主持分"]]]},
  3:{l:"ここからは当期の仕訳。まずは当期1年分ののれん償却だよ。",t:"当期の償却は<b>1年分だけ</b>。前の年の分は開始仕訳に入っているからね。",f:[[["のれん償却"],["のれん"]]]},
  4:{l:"当期のS社のもうけを、非支配株主のぶんだけ振り替えるよ。",t:"<b>当期の</b>当期純利益 × 非支配株主の持分。",f:[[["非支配株主に帰属する当期純利益"],["非支配株主持分"]]]},
  5:{l:"当期の配当を修正するよ。1年目と同じ形さね。",t:"P社のぶん → 受取配当金を消す。非支配株主のぶん → 非支配株主持分を減らす。",f:[[["受取配当金","非支配株主持分"],["剰余金の配当"]]]},
  6:{l:"グループ内の売り買いと、売掛金・買掛金を消すよ。",t:"<b>同じ金額を左右で消し合う</b>。",f:[[["売上高"],["売上原価"]],[["買掛金"],["売掛金"]]]},
  7:{l:"2年目のいちばんの山場。期首と期末で、向きが逆になるよ。",t:"<b>期首</b>の在庫のもうけ → 当期に売れて実現した → 売上原価を<b>減らす</b>。<br><b>期末</b>の在庫のもうけ → まだ売れてない → 売上原価を<b>増やす</b>。",f:[[["利益剰余金"],["売上原価"]],[["売上原価"],["商品"]]]},
  8:{l:"最後に、科目ごとに足し引きして連結の数字を出すよ。",t:"<b>P社 + S社</b> に、修正・消去欄を足し引きする。"+DQ_SIGN,f:[]}}};
function dqLessonTalk(y,no,proc){const L=DQL[y]&&DQL[y][no];if(!L)return null;
  return Object.assign(TALK([["tencho",L.l,"nikkori"]],null),{dq:{kind:"lesson",no,y,proc}})}
function dqFormHTML(f){return f.map(([L,R])=>`<div class="dqfm"><div><small>借方</small>${L.map(a=>`<span>${a}</span>`).join("")}</div><div><small>貸方</small>${R.map(a=>`<span>${a}</span>`).join("")}</div></div>`).join("")}
/* B:段階ヒント */
function dqTblParse(row){const P=row[1],S=row[2],adj=String(row[3]||"").match(/[借貸][\d,]+/g)||[];return{P:+P||0,S:+S||0,adj:adj.map(x=>({sd:x[0]==="借"?"L":"R",v:+x.slice(1).replace(/,/g,"")}))}}
function dqPlusL(row){const c=row[4];if(!c||typeof c!=="object")return null;const {P,S,adj}=dqTblParse(row);const net=adj.reduce((t,a)=>t+(a.sd==="L"?a.v:-a.v),0);return P+S+net===c.a?true:P+S-net===c.a?false:null}
function dqHints(s){const y=s.dm.y||1,L=(DQL[y]||{})[s.dm.no]||{};const h=[];
  h.push(s.t==="tbl"&&s.cols[3]==="修正・消去"?"表の<b>P社・S社・修正・消去</b>の列を使うよ。まずP社とS社を足してごらん。":s.dm.mat?"資料の<b>マーカーが引いてある数字</b>を使うよ。ほかの数字は、いまは気にしなくていい。":"表の数字を使うよ。");
  h.push(L.t||"");
  if(s.t==="calc")h.push(`式はこうなるよ:<br><b>${String(s.ex||"").replace(/=[^=]*$/,"= ?")}</b>`);
  else if(s.t==="jr")h.push(`仕訳の形はこう:<br>借方 <b>${s.L.map(x=>x[0]).join("・")}</b> / 貸方 <b>${s.R.map(x=>x[0]).join("・")}</b><br>あとは金額を入れるだけ。`);
  else if(s.t==="tbl"&&s.cols[3]==="修正・消去")h.push(s.rows.filter(r=>r[4]&&typeof r[4]==="object").map(r=>{const {P,S,adj}=dqTblParse(r),pl=dqPlusL(r);return`${r[0]}:${yn(P)} + ${yn(S)}${adj.map(a=>` ${(a.sd==="L")===pl?"+":"−"} ${yn(a.v)}`).join("")} = ?`}).join("<br>"));
  else h.push(`途中の式:<br><b>${String(s.ex||"").replace(/=\s*[\d,]+/g,"= ?")}</b>`);
  return h.filter(Boolean)}
function dqHintMount(s,body){if(!s.dm||body.querySelector(".dqhw"))return;const hs=dqHints(s);if(!hs.length)return;let k=0;
  const at=body.querySelector(".dqz")||body.querySelector(".rdtag");
  at.insertAdjacentHTML("afterend",`<div class="dqhw"><button class="dqhb" type="button">💡 ヒント <small>(1/${hs.length})</small></button><div class="dqhx"></div></div>`);
  const b=body.querySelector(".dqhb"),x=body.querySelector(".dqhx");
  b.onclick=()=>{if(k>=hs.length)return;RD.hintUsed=1;s._hint=1;se("key","IN");
    x.insertAdjacentHTML("beforeend",`<div class="rdl dqhl2">${castFace("tencho",k<2?"nikkori":"tsujo")}<div class="rdbb">${hs[k]}</div></div>`);k++;
    b.innerHTML=k>=hs.length?"💡 ヒントはここまで":`💡 もっとヒント <small>(${k+1}/${hs.length})</small>`;b.disabled=k>=hs.length;s._hk=k};
  const n=s._hk||0;s._hk=0;for(let i=0;i<n;i++)b.onclick();}
/* D:まちがえ方に合わせたひとこと */
function dqDiag(s,v){const y=s.dm.y||1,tip=((DQL[y]||{})[s.dm.no]||{}).t||"";
  try{
  if(s.t==="calc"){const L=calcMistakes(s),i=myMistake(s,v,L);
    if(i>=0)return`もしかして、<b>${L[i].t}</b>んじゃないかい? 式は <b>${String(s.ex).replace(/=[^=]*$/,"")}</b> だよ。`;
    return`惜しいね。使う数字はマーカーのところ。式は <b>${String(s.ex).replace(/=[^=]*$/,"")}</b> さね。`}
  if(s.t==="jr"){const uL=[],uR=[];for(let i=0;i<(v||[]).length;i+=2){const a=v[i]&&v[i].v,m=+(v[i+1]&&v[i+1].v);if(!a)continue;(v[i].sd==="L"?uL:uR).push([a,m])}
    const nm=a=>a.map(x=>x[0]).sort().join(),cL=s.L.map(x=>x[0]),cR=s.R.map(x=>x[0]);
    if(nm(uL)===nm(s.R)&&nm(uR)===nm(s.L))return`<b>借方と貸方が逆</b>になってるよ。${cL.join("・")}は借方(左)、${cR.join("・")}は貸方(右)さね。`;
    const wrongSide=uL.find(x=>cR.includes(x[0]))||uR.find(x=>cL.includes(x[0]));if(wrongSide)return`「${wrongSide[0]}」は${cL.includes(wrongSide[0])?"借方(左)":"貸方(右)"}に書くんだよ。`;
    const extra=[...uL,...uR].find(x=>!cL.includes(x[0])&&!cR.includes(x[0]));if(extra)return`「${extra[0]}」はこの仕訳では使わないよ。使うのは ${[...cL,...cR].join("・")} さね。`;
    const bad=[...uL,...uR].find(x=>{const c=[...s.L,...s.R].find(z=>z[0]===x[0]);return c&&c[1]!==x[1]});if(bad){const c=[...s.L,...s.R].find(z=>z[0]===bad[0]);return`科目はあってる!「${bad[0]}」の金額がちがうよ。${c[1]===bad[1]*2||bad[1]===c[1]*2?"半分や2倍になってないかい?":"資料の数字をもう一度見てごらん。"}`}
    return"仕訳の形をもう一度たしかめよう。💡ヒントの3つめに形がのってるよ。"}
  if(s.t==="tbl"){const out=[];s.rows.forEach((r,ri)=>r.forEach((c,ci)=>{if(!c||typeof c!=="object")return;const got=v&&v[ri+"-"+ci];if(Math.abs((got??NaN)-c.a)<0.5)return;
      if(s.cols[3]!=="修正・消去"){out.push(`「${r[0]}」がちがうよ。`);return}
      const {P,S,adj}=dqTblParse(r),pl=dqPlusL(r),net=adj.reduce((t,a)=>t+(a.sd==="L"?a.v:-a.v),0),grp=pl?"資産・費用":"収益・負債・純資産";
      if(got===P+S-(pl?net:-net)||(adj.length>1&&adj.some(a=>got===c.a+2*((a.sd==="L")===pl?a.v:-a.v))))out.push(`「${r[0]}」は<b>${grp}</b>だから、<b>${pl?"借で+、貸で−":"貸で+、借で−"}</b>。足し引きが逆になってるよ。`);
      else if(got===P+S)out.push(`「${r[0]}」は修正・消去欄の数字を<b>入れ忘れてる</b>ね。`);
      else if(got===P+(c.a-P-S)||got===S+(c.a-P-S))out.push(`「${r[0]}」は<b>P社とS社の両方</b>を足すんだよ。`);
      else out.push(`「${r[0]}」は ${yn(P)} + ${yn(S)} から始めて、修正・消去欄を足し引きしよう。`)}));
    return out.slice(0,2).join("<br>")}
  }catch(e){}
  return tip}
/* ----- 大問 連結2年目(タイムテーブル方式) ----- */
const DQ2_PROC=[["タイムテーブルを書く","S社の資本の動き","資料1・2"],["開始仕訳","前期までをまとめて","表"],["のれんの償却","当期分","資料1"],["子会社の利益の振替","当期分","資料2"],["配当の修正","当期分","資料2"],["内部取引の相殺","売上・債権","資料3"],["未実現利益","期首と期末","資料4"],["連結の列を集計","","表"]];
const DQ2_ROWS=[["貸借対照表"],["売掛金","BS"],["商品","BS"],["のれん","BS"],["子会社株式","BS"],["買掛金","BS"],["非支配株主持分","BS"],
  ["損益計算書"],["売上高","PL"],["売上原価","PL"],["のれん償却","PL"],["受取配当金","PL"],["非支配株主に帰属する当期純利益","PL"],
  ["株主資本等変動計算書"],["資本金期首残高","SS"],["資本剰余金期首残高","SS"],["利益剰余金期首残高","SS"],["剰余金の配当","SS"]];
function dq2Gen(lv){
  const R=(a,b,u)=>(a+Math.floor(Math.random()*(b-a+1)))*(u||1000);
  const P={y2:1,pct:rpick([60,70,80]),C:R(5,15,10000),RE0:R(4,10,10000),gw:R(5,30),NI1:R(20,50),D1:R(5,15),NI2:R(25,60),D2:R(8,20),AR:R(4,10,10000),SALES:R(30,70,10000),INV0:R(3,10,4000),INV1:R(5,15,4000),rate:rpick([20,25,30]),lv:lv||0};
  P.CS=P.C/2;const eq0=P.C+P.CS+P.RE0;P.cost=eq0*P.pct/100+P.gw;P.RE1=P.RE0+P.NI1-P.D1;P.RE2=P.RE1+P.NI2-P.D2;
  const ar=R(200,400),ps=P.SALES+R(2000,3500),ss=R(800,1600);
  P.ind={売掛金:[P.AR+ar,R(80,200)],商品:[R(150,300),P.INV1+R(10,40)],のれん:[0,0],子会社株式:[P.cost,0],買掛金:[R(150,250),P.AR+R(30,80)],非支配株主持分:[0,0],
    売上高:[ps,ss],売上原価:[Math.round(ps*.6/1000)*1000,Math.max(P.SALES+P.INV1,Math.round(ss*.65/1000)*1000)],のれん償却:[0,0],受取配当金:[P.D2*P.pct/100+R(0,20),0],非支配株主に帰属する当期純利益:[0,0],
    資本金期首残高:[R(80,120,10000),P.C],資本剰余金期首残高:[R(20,40,10000),P.CS],利益剰余金期首残高:[R(100,160,10000),P.RE1],剰余金の配当:[R(50,100),P.D2]};
  return P}
function dq2Mat(P,refs,hl){
  hl=hl||[];const f=(k,v,suf)=>`<span class="${hl.includes(k)?"dqhl":"dqn"}">${v}${suf||""}</span>`,y=k=>f(k,yn(P[k]));
  const M={1:`P社はX1年3月31日にS社の発行済株式の${f("pct",P.pct,"%")}を${y("cost")}で取得し、支配を獲得した。この日のS社の純資産は、資本金${y("C")}、資本剰余金${y("CS")}、利益剰余金${y("RE0")}。のれんは翌年度から${f("ten",10,"年")}で定額法により償却する。`,
    2:`S社の当期純利益と配当:X1年度 当期純利益${y("NI1")}・配当${y("D1")}、X2年度 当期純利益${y("NI2")}・配当${y("D2")}。`,
    3:`X2年度、P社はS社に商品を販売している。売上高${y("SALES")}、期末のS社への売掛金${y("AR")}。`,
    4:`S社の商品のうちP社から仕入れたもの:期首${y("INV0")}、期末${y("INV1")}。P社の売上総利益率は${f("rate",P.rate,"%")}。`};
  return refs.map(i=>`<div class="dqmi"><b>${i}.</b>${M[i]}</div>`).join("")}
/* タイムテーブルの表。upto=何列目まで数字を見せるか(1〜3) */
function dq2TT(P){const np=100-P.pct,eq=[P.C+P.CS+P.RE0,P.C+P.CS+P.RE1,P.C+P.CS+P.RE2],am=P.gw/10;
  return{eq,nci:eq.map(e=>e*np/100),gwv:[P.gw,P.gw-am,P.gw-am*2],np,am}}
function dqTT(tt,upto){const c=i=>i<upto;const v=(i,x)=>c(i)?(typeof x==="number"?yn(x):x):"";
  return`<div class="dqtt"><table class="dqtb tt"><thead><tr><th></th>${tt.cols.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${tt.rows.map(r=>`<tr class="${r[4]||""}"><td>${r[0]}</td>${[1,2,3].map(i=>`<td class="n">${v(i-1,r[i])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
function dq2Steps(P){
  const pct=P.pct,{eq,nci,gwv,np,am}=dq2TT(P),nciNI=P.NI2*np/100,dp=P.D2*pct/100,dn=P.D2-dp,u0=P.INV0*P.rate/100,u1=P.INV1*P.rate/100;
  const reOpen=P.RE1-(P.RE1-P.RE0)*pct/100+am;
  const out=[],ADJ=[];let first=0,lastL=0;const base={proc:DQ2_PROC};
  const Z=(st,refs,hl)=>{const d={no:st,mat:dq2Mat(P,refs,hl),first:first!==st,proc:DQ2_PROC};first=st;return d};
  const MAP={資本金:"資本金期首残高",資本剰余金:"資本剰余金期首残高",利益剰余金:"利益剰余金期首残高"};
  const add=(s,st,refs,hl)=>{if(st!==lastL){lastL=st;const t=!(P.y2&&st===1)&&dqLessonTalk(P.y2?2:1,st,P.y2?DQ2_PROC:DQ_PROC);if(t)out.push(t)}s.dm=Z(st,refs,hl);s.dm.y=P.y2?2:1;s.dqP=1;out.push(s);if(s.t==="jr"){s.L.forEach(x=>ADJ.push({st,row:MAP[x[0]]||x[0],sd:"L",v:x[1]}));s.R.forEach(x=>ADJ.push({st,row:MAP[x[0]]||x[0],sd:"R",v:x[1]}))}return s};
  const talk=(kind,o,line)=>out.push(Object.assign(TALK([["tencho",line,"nikkori"]],null),{dq:Object.assign({kind,rows:DQ2_ROWS},base,o)}));
  const TT={cols:["X1.3.31<br><small>支配獲得</small>","X2.3.31<br><small>前期末</small>","X3.3.31<br><small>当期末</small>"],rows:[
    ["資本金",P.C,P.C,P.C],["資本剰余金",P.CS,P.CS,P.CS],["利益剰余金",P.RE0,P.RE1,P.RE2],
    ["",`<small>当期純利益</small>`,`<small>+${yn(P.NI1)} −配当${yn(P.D1)}</small>`,`<small>+${yn(P.NI2)} −配当${yn(P.D2)}</small>`,"note"],
    ["合計",eq[0],eq[1],eq[2],"tot"],[`非支配株主持分(${np}%)`,nci[0],nci[1],nci[2],"nci"],["のれん",gwv[0],gwv[1],gwv[2],"gw"]]};
  talk("sheet",{mat:dq2Mat(P,[1,2,3,4]),lead:"連結第2年度(X2年4月1日〜X3年3月31日)",ind:P.ind},"今日は連結の2年目だよ。2年目からは、前の年までの仕訳もまとめて書かなきゃいけない。だから<b>タイムテーブル</b>を使うんだ。");
  talk("map",{cur:1},"いちばん最初に、S社の資本の動きを1枚の表にまとめる。これがタイムテーブル。あとの仕訳は、ほとんどこの表から読み取れるよ。");
  talk("tt",{tt:TT,upto:0},"左から「支配獲得日」「前期末」「当期末」の3つの時点を並べて、S社の資本金・資本剰余金・利益剰余金を書く。下には非支配株主持分とのれんを書くよ。");
  const ttStep=(col,blanks,q,ex,hl,refs)=>{const rows=TT.rows.filter(r=>r[0]).map(r=>{const o=[r[0]];for(let i=1;i<=3;i++){if(i-1===col&&blanks.includes(r[0].replace(/\(.*/,"")))o.push({a:r[i]});else if(i-1<=col)o.push(r[i]);else o.push("")}return o});
    return add({t:"tbl",title:"タイムテーブル",q,cols:["",...TT.cols.map(c=>c.replace(/<br>.*$/,""))],rows,ex},1,refs,hl)};
  ttStep(0,["合計","非支配株主持分","のれん"],`まず<b>支配獲得日</b>の列。合計を出して、非支配株主持分(${np}%)と、のれん(取得原価 ${yn(P.cost)} − P社の持分)を出そう。`,
    `合計 ${yn(eq[0])}、非支配 ${yn(eq[0])}×${np}%=${yn(nci[0])}、のれん ${yn(P.cost)}−${yn(eq[0])}×${pct}%=${yn(P.gw)}`,["C","CS","RE0","cost","pct"],[1]);
  ttStep(1,["利益剰余金","合計","非支配株主持分","のれん"],`次は<b>前期末</b>。利益剰余金は X1年度の当期純利益を足して配当を引く。のれんは1年分(1/10)償却した残り。`,
    `利益剰余金 ${yn(P.RE0)}+${yn(P.NI1)}−${yn(P.D1)}=${yn(P.RE1)}、非支配 ${yn(eq[1])}×${np}%=${yn(nci[1])}、のれん ${yn(P.gw)}−${yn(am)}=${yn(gwv[1])}`,["NI1","D1"],[2]);
  ttStep(2,["利益剰余金","合計","非支配株主持分","のれん"],`最後に<b>当期末</b>。同じように X2年度の数字で動かそう。`,
    `利益剰余金 ${yn(P.RE1)}+${yn(P.NI2)}−${yn(P.D2)}=${yn(P.RE2)}、非支配 ${yn(eq[2])}×${np}%=${yn(nci[2])}、のれん ${yn(gwv[1])}−${yn(am)}=${yn(gwv[2])}`,["NI2","D2"],[2]);
  talk("tt",{tt:TT,upto:3},"タイムテーブルの完成!<b>前期末の列</b>を見れば開始仕訳が書ける。<b>前期末→当期末の動き</b>が、当期の仕訳になるんだよ。");
  add(CALC(`開始仕訳の「利益剰余金」は?(前期末の利益剰余金 − 増えたぶんのうちP社の持分${pct}% + 前期までのれん償却)`,"開始仕訳の利益剰余金",reOpen,`${yn(P.RE1)}−(${yn(P.RE1)}−${yn(P.RE0)})×${pct}%+${yn(am)}=${yn(reOpen)}`),2,[],[]);
  out[out.length-1].dm.mat=`<div class="dqmi">タイムテーブルの<b>前期末</b>:資本金 <span class="dqhl">${yn(P.C)}</span>・資本剰余金 <span class="dqhl">${yn(P.CS)}</span>・利益剰余金 <span class="dqhl">${yn(P.RE1)}</span>(支配獲得日 ${yn(P.RE0)})/ 非支配株主持分 <span class="dqhl">${yn(nci[1])}</span> / のれん <span class="dqhl">${yn(gwv[1])}</span></div>`;
  add(JR("開始仕訳を完成させよう(前期までの連結修正をまとめたもの)。",[["資本金",P.C],["資本剰余金",P.CS],["利益剰余金",reOpen],["のれん",gwv[1]]],[["子会社株式",P.cost],["非支配株主持分",nci[1]]],["受取配当金"],[P.RE1,P.gw]),2,[],[]);
  out[out.length-1].dm.mat=out[out.length-2].dm.mat;
  talk("fill",{from:2,to:2},"開始仕訳は「1年目の仕訳を全部、利益剰余金にまとめたもの」。のれんは前期末の残り、非支配株主持分も前期末の金額になるね。");
  add(JR(`当期ののれん償却の仕訳は?(のれん ${yn(P.gw)}・10年)`,[["のれん償却",am]],[["のれん",am]],["利益剰余金"],[P.gw]),3,[1],["ten","gw"]);
  add(CALC(`X2年度のS社の当期純利益のうち、非支配株主(${np}%)のぶんは?`,"非支配株主に帰属する当期純利益",nciNI,`${yn(P.NI2)}×${np}%=${yn(nciNI)}`),4,[2],["NI2"]);
  add(JR("当期純利益を非支配株主に振り替える仕訳は?",[["非支配株主に帰属する当期純利益",nciNI]],[["非支配株主持分",nciNI]],["利益剰余金"]),4,[2],["NI2"]);
  add(JR(`X2年度の配当 ${yn(P.D2)} を修正する仕訳は?(P社の持分${pct}%)`,[["受取配当金",dp],["非支配株主持分",dn]],[["剰余金の配当",P.D2]],["のれん"]),5,[2],["D2"]);
  talk("fill",{from:3,to:5},`非支配株主持分を見てごらん。前期末 ${yn(nci[1])} に、利益のぶん ${yn(nciNI)} を足して、配当のぶん ${yn(dn)} を引くと ${yn(nci[2])}。タイムテーブルの当期末と同じだね!`);
  add(JR("P社からS社への売上高と、S社の仕入(売上原価)を相殺する仕訳は?",[["売上高",P.SALES]],[["売上原価",P.SALES]],["売掛金"]),6,[3],["SALES"]);
  add(JR("P社とS社の間の売掛金・買掛金を相殺する仕訳は?",[["買掛金",P.AR]],[["売掛金",P.AR]],["売上高"]),6,[3],["AR"]);
  add(CALC("期首商品に含まれる未実現利益は?","期首の未実現利益",u0,`${yn(P.INV0)}×${P.rate}%=${yn(u0)}`),7,[4],["INV0","rate"]);
  add(JR("期首の未実現利益の仕訳は?(前期に消した利益が、当期に売れて実現する。開始仕訳と実現をまとめた形)",[["利益剰余金",u0]],[["売上原価",u0]],["商品"]),7,[4],["INV0","rate"]);
  add(CALC("期末商品に含まれる未実現利益は?","期末の未実現利益",u1,`${yn(P.INV1)}×${P.rate}%=${yn(u1)}`),7,[4],["INV1","rate"]);
  add(JR("期末の未実現利益を消去する仕訳は?",[["売上原価",u1]],[["商品",u1]],["利益剰余金"]),7,[4],["INV1","rate"]);
  talk("fill",{from:6,to:7},"期首のぶんは売上原価を<b>減らし</b>、期末のぶんは売上原価を<b>増やす</b>。ここが2年目でいちばんまちがえやすいところさね。");
  const adjOf=row=>ADJ.filter(a=>a.row===row).map(a=>(a.sd==="L"?"借":"貸")+yn(a.v)).join(" ")||"―";
  const sum=(row,plusL)=>{const [p,s]=P.ind[row];return p+s+ADJ.filter(a=>a.row===row).reduce((t,a)=>t+((a.sd==="L")===plusL?a.v:-a.v),0)};
  const trow=(row,plusL)=>[row,P.ind[row][0],P.ind[row][1],adjOf(row),{a:sum(row,plusL)}];
  const tq="P社+S社に修正・消去欄を足し引きして、連結の列をうめよう。資産・費用は<b>借で+、貸で−</b>。負債・純資産・収益は<b>貸で+、借で−</b>。";
  add({t:"tbl",title:"連結貸借対照表",q:tq,cols:["科目","P社","S社","修正・消去","連結"],rows:[trow("売掛金",true),trow("商品",true),trow("のれん",true),trow("非支配株主持分",false)],
    ex:`のれん ${yn(gwv[1])}−${yn(am)}=${yn(gwv[2])}(タイムテーブルの当期末と同じ) / 非支配株主持分 ${yn(nci[1])}+${yn(nciNI)}−${yn(dn)}=${yn(nci[2])}`},8,[],[]);
  add({t:"tbl",title:"連結損益計算書",q:tq,cols:["科目","P社","S社","修正・消去","連結"],rows:[trow("売上高",false),trow("売上原価",true),trow("のれん償却",true),trow("非支配株主に帰属する当期純利益",true)],
    ex:`売上原価は、相殺で${yn(P.SALES)}減り、期首の未実現で${yn(u0)}減り、期末の未実現で${yn(u1)}増える`},8,[],[]);
  talk("fill",{from:1,to:7,end:1},"よくやったね!2年目は<b>タイムテーブル → 開始仕訳 → 当期の仕訳</b>。のれんと非支配株主持分は、最後にタイムテーブルの当期末と一致するか確かめるクセをつけるんだよ。");
  out.forEach(s=>{if(s.dq&&s.dq.kind==="fill")s.dq.adj=ADJ.filter(a=>a.st<=s.dq.to).map(a=>Object.assign({nw:a.st>=s.dq.from&&!s.dq.end},a))});
  return out}
ROAD2.find(c=>c.id==="k12").lessons.push({id:"k12dq",name:"大問チャレンジ",sub:"連結精算表(第1年度)",dq:1,gen:dqGen,make:(lv,P)=>dqSteps(P||dqGen(lv))},{id:"k12dq2",name:"大問 連結2年目",sub:"連結精算表(第2年度)・タイムテーブル",dq:1,gen:dq2Gen,make:(lv,P)=>dq2Steps(P||dq2Gen(lv))});
/* ---------- 工業簿記 ---------- */
K2({id:"k13",no:13,month:"工場編",title:"工業簿記のしくみ",story:"よね屋がオリジナル商品の工場を作った!材料・労務・経費で製品の原価を計算しよう。",color:"#8a5a14",lessons:[
 {id:"k13l1",name:"材料費",make:lv=>{const q=r10(10,50)*10,p=r10(10,50),fr=q*rnd(1,5),cost=q*p+fr,dq=Math.round(q*.7/10)*10,iq=Math.round(q*.2/10)*10,u=cost/q,pp=p+rpick([-3,-2,2,3])*1;return[
   TALK([["robo","ピピッ。工業簿記。材料ヲ買ッテ、使ッテ、製品ニシマス"],["gou","材料を使って筋肉…じゃなくて製品を作るッス!"]],{n:"材料費の流れ",g:"",d:"購入:材料 / 買掛金(引取費用も含める)<br>消費:直接材料費 → 仕掛品、間接材料費 → 製造間接費"}),
   CALC(`材料 ${q}kgを @${yn(p)}円で買い、引取運賃 ${yn(fr)}円を払った。材料の購入原価は?`,"材料",cost,`${q}×${yn(p)}+${yn(fr)}=${yn(cost)}`),
   JR(`材料 ${q}kg(@${yn(p)}円)を掛けで購入し、引取運賃 ${yn(fr)}円を現金で支払った。`,[["材料",cost]],[["買掛金",q*p],["現金",fr]],["仕掛品","製造間接費"]),
   ...(Number.isInteger(u)?[JR(`材料を消費した:直接材料 ${dq}kg、間接材料 ${iq}kg(消費単価 @${yn(u)}円)。`,[["仕掛品",dq*u],["製造間接費",iq*u]],[["材料",(dq+iq)*u]],["製品","賃金"])]:[]),
   MC("製品に直接使った材料の費用は、どの勘定に振り替える?",["仕掛品","製造間接費","製品"],"仕掛品","直接材料費は仕掛品へ。間接材料費は製造間接費へ。")]}},
 {id:"k13l2",name:"労務費と経費",make:lv=>{const rate=r100(10,20),dh=rnd(200,500),ih=rnd(30,100),dep=A(lv,50000,200000);return[
   TALK([["luna","…工場の人の給料は「賃金」。製品を作った時間の分が直接労務費。"]],{n:"労務費",g:"",d:"直接労務費 = 賃率 × 直接作業時間 → 仕掛品<br>間接作業・手待時間など → 製造間接費"}),
   CALC(`賃率 @${yn(rate)}円/時間、直接作業時間 ${dh}時間。直接労務費は?`,"直接労務費",rate*dh,`${yn(rate)}×${dh}=${yn(rate*dh)}`),
   JR(`賃金を消費した:直接作業 ${dh}時間、間接作業 ${ih}時間(賃率 @${yn(rate)}円)。`,[["仕掛品",rate*dh],["製造間接費",rate*ih]],[["賃金",rate*(dh+ih)]],["製品","材料"]),
   JR(`工場の機械の減価償却費 ${yn(dep)}円を計上する(製造間接費として処理)。`,[["製造間接費",dep]],[["減価償却累計額",dep]],["仕掛品","減価償却費"])]}},
 {id:"k13l3",name:"製品ができるまで",make:lv=>{const oh=A(lv,100000,300000),fin=A(lv,500000,1200000),sold=Math.round(fin*.8/1000)*1000;return[
   TALK([["tencho","材料・労務・経費 → 仕掛品 → 製品 → 売上原価。この流れが工業簿記の全部だよ。"]],null),
   JR(`製造間接費 ${yn(oh)}円を製品に配賦した。`,[["仕掛品",oh]],[["製造間接費",oh]],["製品","売上原価"]),
   JR(`製品 ${yn(fin)}円が完成した。`,[["製品",fin]],[["仕掛品",fin]],["売上原価","材料"]),
   JR(`製品のうち原価 ${yn(sold)}円分を販売した(売上原価の振り替え)。`,[["売上原価",sold]],[["製品",sold]],["仕掛品","売上"]),
   MC("完成した製品の原価は、どの勘定からどの勘定へ?",["仕掛品 → 製品","製品 → 仕掛品","材料 → 製品"],"仕掛品 → 製品","作りかけ(仕掛品)が完成して製品になる。")]}}
]});
K2({id:"k14",no:14,month:"工場編",title:"個別原価計算と部門別",story:"お客さんの注文ごとに原価を計算しよう。工場の部門ごとの費用の分け方も。",color:"#5a3a8a",lessons:[
 {id:"k14l1",name:"予定配賦",make:lv=>{const base=rpick([1000,1200,1500,2000]),rate=r100(5,15),bud=base*rate,act=Math.round(base*rpick([.85,.9,.95])),app=act*rate;return[
   TALK([["robo","ピピッ。製造間接費ハ、予定ノ配賦率デ先ニ配リマス"]],{n:"予定配賦",g:"",d:"予定配賦率 = 年間予算 ÷ 基準操業度<br>予定配賦額 = 予定配賦率 × 実際操業度"}),
   CALC(`製造間接費の予算 ${yn(bud)}円、基準操業度 ${yn(base)}時間。予定配賦率は?`,"予定配賦率",rate,`${yn(bud)}÷${yn(base)}=${yn(rate)}`),
   CALC(`予定配賦率 @${yn(rate)}円/時間、実際の直接作業時間 ${yn(act)}時間。予定配賦額は?`,"予定配賦額",app,`${yn(rate)}×${yn(act)}=${yn(app)}`),
   JR(`製造間接費 ${yn(app)}円を予定配賦した。`,[["仕掛品",app]],[["製造間接費",app]],["製品","製造間接費配賦差異"])]}},
 {id:"k14l2",name:"配賦差異の分析",make:lv=>{const base=rpick([1000,2000]),vr=r100(2,6),fix=r1k(250,750)*2,fr=fix/base,act=Math.round(base*rpick([.8,.9])),real=vr*act+fix+(r1k(-30,50)||12000),app=(vr+fr)*act,diff=app-real,allow=vr*act+fix,bud=allow-real,op=fr*(act-base);return[
   TALK([["luna","…予定と実際の差が配賦差異。予算差異と操業度差異に分ける。公式法。"]],{n:"差異分析(公式法)",g:"",d:"予算差異 = 予算許容額 − 実際発生額<br>操業度差異 = 固定費率 × (実際操業度 − 基準操業度)<br>マイナスは不利差異"}),
   ...(Number.isInteger(fr)?[
   CALC(`変動費率 @${yn(vr)}円、固定費予算 ${yn(fix)}円、実際操業度 ${yn(act)}時間。予算許容額は?`,"予算許容額",allow,`${yn(vr)}×${yn(act)}+${yn(fix)}=${yn(allow)}`),
   CALC(`予算許容額 ${yn(allow)}円、実際発生額 ${yn(real)}円。予算差異は?(不利ならマイナスで)`,"予算差異",bud,`${yn(allow)}−${yn(real)}=${yn(bud)}`),
   CALC(`固定費率 @${yn(fr)}円、実際 ${yn(act)}時間、基準 ${yn(base)}時間。操業度差異は?(不利ならマイナスで)`,"操業度差異",op,`${yn(fr)}×(${yn(act)}−${yn(base)})=${yn(op)}`)]:[]),
   MC("予定配賦額より実際発生額が多いとき、その差異は?",["不利差異(借方差異)","有利差異(貸方差異)"],"不利差異(借方差異)","思ったより費用がかかった=不利。")]}},
 {id:"k14l3",name:"部門別配賦",make:lv=>{const aux=r1k(100,300),a=rnd(1,4),b=5-a,toA=aux*a/5;return[
   TALK([["tencho","工場には、製品を作る部門(切削・組立)と、それを助ける部門(修繕・動力)があるんだ。助ける部門の費用を作る部門に配るよ。"]],{n:"直接配賦法",g:"",d:"補助部門費を、製造部門だけに配賦する方法。<br>補助部門どうしのやりとりは無視する。"}),
   CALC(`修繕部門費 ${yn(aux)}円を、切削部門と組立部門に修繕時間の比 ${a}:${b} で配賦する。切削部門への配賦額は?`,"切削部門",toA,`${yn(aux)}×${a}/5=${yn(toA)}`),
   MC("直接配賦法で、補助部門から補助部門への用役提供は?",["無視する","配賦する","2回配賦する"],"無視する","製造部門にだけ配る。")]}}
]});
K2({id:"k15",no:15,month:"工場編",title:"総合原価計算",story:"人気商品を大量生産!同じものを作り続けるときの原価計算。",color:"#1f5a7a",lessons:[
 {id:"k15l1",name:"平均法",make:lv=>{const bq=rnd(1,4)*100,cq=rnd(8,15)*100,eq=rnd(1,4)*100,tot=bq+cq,fq=tot-eq,unit=r10(30,80),bm=bq*(unit-r10(1,5)),cm=unit*tot-bm;
   const em=Number.isInteger(unit)?unit*eq:Math.round(unit*eq);return[
   TALK([["robo","ピピッ。総合原価計算。月初ト当月ノ原価ヲ、完成品ト月末仕掛品ニ分ケマス"],["luna","…材料が最初に全部入るなら、材料費は数量の比でそのまま分ける。"]],{n:"平均法",g:"",d:"(月初+当月)の原価 ÷ (完成品+月末)の数量<br>= 平均単価 → 月末仕掛品にかける"}),
   ...(Number.isInteger(unit)?[TBL("仕掛品のボックス図(材料費・始点投入・平均法)をうめよう。",["","数量","材料費"],[["月初仕掛品",bq,bm],["当月投入",cq,cm],["完成品",fq,B_(bm+cm-em)],["月末仕掛品",eq,B_(em)]],`平均単価 (${yn(bm)}+${yn(cm)})÷${tot}個=${yn(unit)}円`,"総合原価計算")]:[
     CALC(`月初 ${bq}個 ${yn(bm)}円、当月投入 ${cq}個 ${yn(cm)}円、月末 ${eq}個(材料は始点投入・平均法)。月末仕掛品の材料費は?(円未満四捨五入)`,"月末仕掛品",em,`(${yn(bm)}+${yn(cm)})÷${tot}×${eq}`)]),
   MC("加工費の計算で月末仕掛品の数量に使うのは?",["完成品換算量(数量×加工進捗度)","そのままの数量","完成品の数量"],"完成品換算量(数量×加工進捗度)","加工はまだ途中なので、進み具合をかける。")]}},
 {id:"k15l2",name:"加工費と先入先出法",make:lv=>{const cq=rnd(8,15)*100,eq=rnd(2,5)*100,pr=rpick([40,50,60]),bq=rnd(1,3)*100,bp=rpick([30,50]),fq=bq+cq-eq,ceq=eq*pr/100,cbq=bq*bp/100,cur=fq-cbq+ceq,unit=r10(20,60),conv=cur*unit,em=ceq*unit;return[
   TALK([["luna","…先入先出法は、月初の分から先に完成すると考える。月末仕掛品は全部「当月投入分」から計算する。"]],{n:"先入先出法",g:"",d:"月末仕掛品 = 当月投入の単価 × 月末の数量(換算量)<br>当月投入の換算量 = 完成品 − 月初換算量 + 月末換算量"}),
   CALC(`月末仕掛品 ${eq}個、加工進捗度 ${pr}%。完成品換算量は?`,"換算量",ceq,`${eq}×${pr}%=${ceq}`),
   CALC(`完成品 ${fq}個、月初仕掛品 ${bq}個(進捗 ${bp}%)、月末仕掛品の換算量 ${ceq}個。当月投入の加工換算量は?(先入先出法)`,"当月換算量",cur,`${fq}−${cbq}+${ceq}=${cur}`),
   CALC(`当月の加工費 ${yn(conv)}円、当月換算量 ${cur}個。月末仕掛品の加工費は?(換算量 ${ceq}個)`,"月末加工費",em,`${yn(conv)}÷${cur}×${ceq}=${yn(em)}`)]}},
 {id:"k15l3",name:"正常仕損",make:lv=>{const in_=rnd(10,20)*100,sp=rnd(1,5)*10,eq=rnd(1,4)*100,fq=in_-sp-eq,cost=in_*r10(20,50),u=cost/in_,emv=u*eq,fin=cost-emv;return[
   TALK([["robo","ピピッ。ERROR…製品ガ一部、不良品ニ"],["tencho","工程の終わりで出る正常な仕損は、完成品だけに負担させるんだよ。"]],{n:"正常仕損(終点発生)",g:"",d:"終点で発生 → 仕損品の原価は<b>完成品だけ</b>が負担<br>月末仕掛品は仕損の原価を負担しない"}),
   CALC(`当月投入 ${in_}個(材料費 ${yn(cost)}円・始点投入)。完成品 ${fq}個、正常仕損 ${sp}個(終点)、月末仕掛品 ${eq}個。月末仕掛品の材料費は?`,"月末仕掛品",emv,`${yn(cost)}÷${in_}個×${eq}=${yn(emv)}`),
   CALC(`当月投入 ${in_}個(材料費 ${yn(cost)}円・始点投入)。完成品 ${fq}個、正常仕損 ${sp}個(終点発生)、月末仕掛品 ${eq}個。完成品の材料費は?(仕損分は完成品が負担)`,"完成品",fin,`${yn(cost)}−${yn(emv)}=${yn(fin)}`),
   MC("仕損が工程の途中(月末仕掛品の進捗より前)で発生したら?",["完成品と月末仕掛品の両方で負担","完成品だけで負担","仕損品は費用にしない"],"完成品と月末仕掛品の両方で負担","月末仕掛品もその地点を通過しているので両者負担。")]}}
]});
K2({id:"k16",no:16,month:"工場編",title:"標準原価計算とCVP",story:"目標の原価と実際をくらべて、どこで損したか分析。損益分岐点も計算しよう。",color:"#7a1f4a",lessons:[
 {id:"k16l1",name:"標準原価の差異",make:lv=>{const sp=r10(10,30),ap=sp+rpick([-2,-1,1,2,3])*1,sq=rnd(500,1000),aq0=sq+rnd(-40,60),aq=aq0===sq?sq+10:aq0,pv=(sp-ap)*aq,qv=sp*(sq-aq);return[
   TALK([["gou","目標タイム(標準)と実際のタイムをくらべるのは、トレーニングと同じッス!"],["luna","…価格差異と数量差異。プラスなら有利、マイナスなら不利。"]],{n:"直接材料費の差異",g:"",d:"価格差異 = (標準価格 − 実際価格) × 実際消費量<br>数量差異 = 標準価格 × (標準消費量 − 実際消費量)"}),
   CALC(`標準価格 @${yn(sp)}円、実際価格 @${yn(ap)}円、実際消費量 ${yn(aq)}kg。価格差異は?(不利ならマイナス)`,"価格差異",pv,`(${sp}−${ap})×${aq}=${yn(pv)}`),
   CALC(`標準価格 @${yn(sp)}円、標準消費量 ${yn(sq)}kg、実際消費量 ${yn(aq)}kg。数量差異は?(不利ならマイナス)`,"数量差異",qv,`${sp}×(${sq}−${aq})=${yn(qv)}`),
   MC(`数量差異が ${yn(qv)}円。これは?`,["有利差異","不利差異"],qv>=0?"有利差異":"不利差異",qv>=0?"標準より少ない材料で作れた=有利。":"標準より材料を多く使った=不利。")]}},
 {id:"k16l2",name:"直接原価計算",make:lv=>{const q=rnd(5,20)*100,p=r100(10,30),v=Math.round(p*rpick([.4,.5,.6])/10)*10,S=p*q,V=v*q,CM=S-V,F=Math.round(CM*rpick([.3,.4,.5,.6])/1000)*1000;return[
   TALK([["tencho","費用を「売れた数で増える変動費」と「いつも同じ固定費」に分けると、もうけの見通しが立てやすいんだよ。"]],{n:"直接原価計算",g:"",d:"売上高 − 変動費 = 貢献利益<br>貢献利益 − 固定費 = 営業利益"}),
   CALC(`販売価格 @${yn(p)}円、変動費 @${yn(v)}円、販売数量 ${q}個。貢献利益は?`,"貢献利益",CM,`(${yn(p)}−${yn(v)})×${q}=${yn(CM)}`),
   CALC(`貢献利益 ${yn(CM)}円、固定費 ${yn(F)}円。営業利益は?`,"営業利益",CM-F,`${yn(CM)}−${yn(F)}=${yn(CM-F)}`)]}},
 {id:"k16l3",name:"損益分岐点",make:lv=>{const p=r100(10,30),rate=rpick([20,25,40,50]),v=p*(100-rate)/100,F=r1k(100,500),be=F*100/rate,tp=r1k(50,200),tg=(F+tp)*100/rate,S=Math.ceil(be*1.25/10000)*10000,ms=Math.round((S-be)/S*1000)/10;return[
   TALK([["niya","もうけゼロの売上とか計算する意味ある?草"],["luna","…ある。いくら売れば赤字じゃないか。経営の基本。"]],{n:"損益分岐点",g:"",d:"損益分岐点売上高 = 固定費 ÷ 貢献利益率<br>目標利益の売上高 = (固定費+目標利益) ÷ 貢献利益率"}),
   CALC(`貢献利益率 ${rate}%、固定費 ${yn(F)}円。損益分岐点売上高は?`,"損益分岐点売上高",be,`${yn(F)}÷${rate}%=${yn(be)}`),
   CALC(`貢献利益率 ${rate}%、固定費 ${yn(F)}円。営業利益 ${yn(tp)}円を出すための売上高は?`,"売上高",tg,`(${yn(F)}+${yn(tp)})÷${rate}%=${yn(tg)}`),
   MC("貢献利益率が上がると、損益分岐点売上高は?",["下がる","上がる","変わらない"],"下がる","1円の売上で回収できる固定費が増えるので、少ない売上で黒字になる。")]}}
]});
Object.assign(BOSSN,{k1:"在庫の亡霊",k2:"銀行の窓口番",k3:"相場の妖怪",k4:"焼け跡の主",k5:"リース屋の影",k6:"引当金の門番",k7:"為替の魔術師",k8:"税効果の番人",k9:"株主総会の議長",k10:"契約の守護者",k11:"支店長",k12:"ポン吉商店(真の姿)",k13:"工場長",k14:"配賦の迷い子",k15:"ラインの番人",k16:"原価の大魔王"});
ROAD2.forEach((c,i)=>{CHCAST[c.id]={react:["luna","gou","niya","robo"][i%4],spot:"robo"}});

/* ================= 日商1級ロード ================= */
const ROAD1=[];
const K1=(o)=>ROAD1.push(o);
const pct=(a,p)=>a*p/100;
K1({id:"j1",no:1,month:"上場準備編",title:"収益認識の応用",story:"よね屋グループ、ついに上場をめざす!会計のルールも一気にプロ仕様へ。",color:"#1f8a5b",lessons:[
 {id:"j1l1",name:"変動対価",make:lv=>{const q=rnd(5,20)*100,p=r100(10,50),tot=q*p,r=rpick([2,4,5,10]),rb=tot*r/100;return[
   TALK([["luna","…リベートや返品が見込まれるなら、その分は売上にしない。変動対価。"]],{n:"変動対価",g:"",d:"受け取る対価が変わりうる部分(リベート・返品など)は、<br>見込額を<b>返金負債</b>にして売上から除く。"}),
   CALC(`商品 ${q}個を @${yn(p)}円で掛け販売。売上の ${r}%はリベートとして返金が見込まれる。計上する売上高は?`,"売上高",tot-rb,`${yn(tot)}×(100−${r})%=${yn(tot-rb)}`),
   JR(`商品 ${q}個を @${yn(p)}円で掛け販売した。売上の${r}%(${yn(rb)}円)はリベートとして返金が見込まれる。`,[["売掛金",tot]],[["売上",tot-rb],["返金負債",rb]],["契約負債","売上割戻引当金"]),
   MC("百貨店が仕入先の商品を預かって売る「消化仕入」。百貨店が代理人なら売上は?",["手数料だけ(純額)","販売額の総額","売上は計上しない"],"手数料だけ(純額)","代理人は手数料部分を純額で収益にする。")]}},
 {id:"j1l2",name:"重要な金融要素",make:lv=>{const Y=r1k(5,20)*100,i=rpick([2,4,5]),X=Math.round(Y*(1+i/100)*(1+i/100)),y1=Y*i/100;return[
   TALK([["tencho","2年後にお金をもらう約束で売ったら、その中には利息が含まれているんだよ。"]],{n:"重要な金融要素",g:"",d:"売上は<b>現金販売価格</b>で計上。<br>差額は時の経過に応じて受取利息に配分する。"}),
   JR(`商品を販売し、代金 ${yn(X)}円は2年後に受け取る。現金販売価格は ${yn(Y)}円である。`,[["売掛金",Y]],[["売上",Y]],["受取利息","契約負債"]),
   CALC(`1年目の受取利息は?(現金販売価格 ${yn(Y)}円、利率 年${i}%、利息法)`,"受取利息",y1,`${yn(Y)}×${i}%=${yn(y1)}`),
   JR(`決算。1年目の利息 ${yn(y1)}円を計上する。`,[["売掛金",y1]],[["受取利息",y1]],["売上","前受収益"])]}},
 {id:"j1l3",name:"工事契約(原価比例法)",make:lv=>{const R=r1k(100,300)*100,ratio=rpick([60,70,75,80]),Cst=R*ratio/100,p1=rpick([20,25,40]),c1=Cst*p1/100,rev=R*p1/100;return[
   TALK([["gou","倉庫の工事を請け負ったッス!完成まで2年!"],["luna","…一定期間にわたり義務を果たすなら、進み具合(進捗度)に応じて収益を計上。原価比例法。"]],{n:"原価比例法",g:"",d:"進捗度 = 当期までの発生原価 ÷ 見積工事原価総額<br>当期の収益 = 工事収益総額 × 進捗度"}),
   CALC(`見積工事原価総額 ${yn(Cst)}円、当期の発生原価 ${yn(c1)}円。進捗度は?(%)`,"進捗度(%)",p1,`${yn(c1)}÷${yn(Cst)}=${p1}%`),
   CALC(`工事収益総額 ${yn(R)}円、進捗度 ${p1}%。当期の工事収益は?`,"工事収益",rev,`${yn(R)}×${p1}%=${yn(rev)}`),
   JR(`決算。当期の工事収益 ${yn(rev)}円を計上する(代金は未請求)。`,[["契約資産",rev]],[["完成工事高",rev]],["売掛金","契約負債"])]}}
]});
K1({id:"j2",no:2,month:"上場準備編",title:"金融商品",story:"貸したお金、買った債券、先物取引…金融商品の評価をきっちり。",color:"#146b8f",lessons:[
 {id:"j2l1",name:"貸倒見積(CF見積法)",make:lv=>{const B=r1k(50,200)*100,cf=B,f=rpick([0.9070,0.8900,0.9246]),pv=Math.round(cf*f),al=B-pv;return[
   TALK([["luna","…貸倒懸念債権。将来もらえるお金を、最初の利子率で割り引いた現在価値と、帳簿価額の差が貸倒見積高。"]],{n:"キャッシュ・フロー見積法",g:"",d:"貸倒見積高 = 債権の帳簿価額 − 将来CFの現在価値<br>(当初の約定利子率で割り引く)"}),
   CALC(`貸付金 ${yn(B)}円。条件緩和後、2年後に元本 ${yn(cf)}円だけ回収できる見込み(利息免除)。現価係数 ${f}。将来CFの現在価値は?(円未満四捨五入)`,"現在価値",pv,`${yn(cf)}×${f}=${yn(pv)}`),
   CALC(`貸付金 ${yn(B)}円。将来CFの現在価値は ${yn(pv)}円と計算された(キャッシュ・フロー見積法)。貸倒見積高は?`,"貸倒見積高",al,`${yn(B)}−${yn(pv)}=${yn(al)}`),
   JR(`決算。貸倒引当金 ${yn(al)}円を設定する(残高なし)。`,[["貸倒引当金繰入",al]],[["貸倒引当金",al]],["貸付金","貸倒損失"])]}},
 {id:"j2l2",name:"償却原価法(利息法)",make:lv=>{const F=rpick([1000000,2000000]),c=rpick([1,2]),e=c+rpick([1,2]),P=F-r1k(2,9)*10,int=P*e/100,cp=F*c/100,am=int-cp;return[
   TALK([["robo","ピピッ。利息法。帳簿価額 × 実効利子率 ガ 利息配分額デス"]],{n:"利息法",g:"",d:"利息配分額 = 帳簿価額 × 実効利子率<br>償却額 = 利息配分額 − クーポン受取額"}),
   CALC(`満期保有目的債券(帳簿価額 ${yn(P)}円)、実効利子率 ${e}%。利息配分額は?`,"利息配分額",int,`${yn(P)}×${e}%=${yn(int)}`),
   CALC(`額面 ${yn(F)}円、クーポン利率 ${c}%。償却額は?(利息配分額 ${yn(int)}円)`,"償却額",am,`${yn(int)}−${yn(F)}×${c}%(${yn(cp)})=${yn(am)}`),
   JR(`利払日。クーポン ${yn(cp)}円を現金で受け取り、償却額 ${yn(am)}円を計上する。`,[["現金",cp],["満期保有目的債券",am]],[["有価証券利息",int]],["受取利息","その他有価証券"])]}},
 {id:"j2l3",name:"先物と減損処理",make:lv=>{const u=rpick([10,20,50]),p0=r100(950,1000),p1=p0+r100(1,15),gain=(p1-p0)*u*100,cost=r1k(300,800),fv=Math.round(cost*rpick([.3,.4,.45])/1000)*1000;return[
   TALK([["niya","先物で一発逆転とかギャンブルで草"],["tencho","決算日には、先物の値動きを「先物取引差金」として計上するんだよ。"]],null),
   JR(`決算。買建てた国債先物の値上がりにより評価益 ${yn(gain)}円が生じた。`,[["先物取引差金",gain]],[["先物損益",gain]],["売買目的有価証券","有価証券評価益"]),
   TALK([["luna","…その他有価証券の時価が取得原価の50%以上下がって回復の見込みがなければ、減損。差額は損失。"]],null),
   JR(`決算。その他有価証券(取得原価 ${yn(cost)}円)の時価が ${yn(fv)}円に著しく下落し、回復の見込みはない。`,[["投資有価証券評価損",cost-fv]],[["その他有価証券",cost-fv]],["その他有価証券評価差額金","有価証券評価損"].slice(0,1).concat(["繰延税金資産"]))]}}
]});
K1({id:"j3",no:3,month:"上場準備編",title:"棚卸資産",story:"百貨店との取引が始まって、売価で在庫を管理する方法を覚えることに。",color:"#5a4ab0",lessons:[
 {id:"j3l1",name:"売価還元法",make:lv=>{const r=rpick([60,65,70,75,80]),bs=r1k(100,300)*100,ps=r1k(500,900)*100,bc=bs*r/100,pc=ps*r/100,es=r1k(80,200)*100,ec=es*r/100;return[
   TALK([["tencho","商品の数が多いお店は、売価で在庫を数えて、原価率で原価に直すんだよ。"]],{n:"売価還元法",g:"",d:"原価率 = (期首原価+当期仕入原価) ÷ (期首売価+当期仕入売価)<br>期末商品原価 = 期末売価 × 原価率"}),
   CALC(`期首商品 原価 ${yn(bc)}円・売価 ${yn(bs)}円、当期仕入 原価 ${yn(pc)}円・売価 ${yn(ps)}円。原価率は?(%)`,"原価率(%)",r,`(${yn(bc)}+${yn(pc)})÷(${yn(bs)}+${yn(ps)})=${r}%`),
   CALC(`期末商品の売価は ${yn(es)}円。期末商品の原価は?(原価率 ${r}%)`,"期末商品原価",ec,`${yn(es)}×${r}%=${yn(ec)}`),
   MC("売価還元法の原価率で、値下額を分母から除く(値下額を含めない)方法を使うと?",["期末商品が低く評価される(低価法の効果)","期末商品が高く評価される","結果は変わらない"],"期末商品が低く評価される(低価法の効果)","分母が大きくなり原価率が下がるので、期末商品は低くなる。")]}},
 {id:"j3l2",name:"低価法 切放と洗替",make:lv=>{const c=r1k(100,400),n=c-r1k(10,60);return[
   TALK([["luna","…評価損を次の期に戻すなら洗替法、戻さないなら切放法。"]],null),
   JR(`決算。期末商品(原価 ${yn(c)}円)の正味売却価額は ${yn(n)}円だった。`,[["商品評価損",c-n]],[["繰越商品",c-n]],["棚卸減耗損","仕入"]),
   JR(`翌期首。洗替法により、前期末の商品評価損 ${yn(c-n)}円を戻し入れる。`,[["繰越商品",c-n]],[["商品評価損",c-n]],["仕入","雑益"]),
   MC("切放法では、翌期首に評価損を戻し入れる?",["戻し入れない","戻し入れる","半分だけ戻す"],"戻し入れない","切り下げた後の価額が新しい取得原価になる。")]}},
 {id:"j3l3",name:"減耗と評価損の表示",make:lv=>[
   MC("原価性がある(毎年ふつうに発生する)棚卸減耗損の表示区分は?",["売上原価または販売費","特別損失","営業外費用"],"売上原価または販売費","原価性がない(異常な)ものは営業外費用か特別損失。"),
   MC("収益性の低下による商品評価損(通常の範囲)の表示区分は?",["売上原価","営業外費用","特別損失"],"売上原価","臨時かつ多額なら特別損失。"),
   MC("期末の棚卸資産の評価基準は?",["取得原価と正味売却価額の低いほう","いつも取得原価","いつも時価"],"取得原価と正味売却価額の低いほう","収益性が下がったら簿価を切り下げる(低価法)。")]}
]});
K1({id:"j4",no:4,month:"上場準備編",title:"固定資産と減損",story:"工場の機械が思ったほどもうからない…減損会計の出番。",color:"#7a5a1a",lessons:[
 {id:"j4l1",name:"資産除去債務",make:lv=>{const C=r1k(100,500)*10,E=r1k(5,30)*100,n=rpick([5,10]),f=n===5?0.8626:0.7441,pv=Math.round(E*f),ir=3,it=Math.round(pv*ir/100);return[
   TALK([["tencho","機械を捨てるときにお金がかかるのが決まっていたら、最初から負債にするんだよ。"]],{n:"資産除去債務",g:"",d:"除去費用の見積額を現在価値に割り引いて負債に。<br>同じ額を固定資産の取得原価に加える。"}),
   CALC(`除去費用の見積額 ${yn(E)}円、${n}年後に除去、割引率3%の現価係数 ${f}。資産除去債務は?(円未満四捨五入)`,"資産除去債務",pv,`${yn(E)}×${f}=${yn(pv)}`),
   JR(`機械 ${yn(C)}円を当座預金で購入した。資産除去債務 ${yn(pv)}円を計上する。`,[["機械装置",C+pv]],[["当座預金",C],["資産除去債務",pv]],["減価償却累計額","未払金"]),
   CALC(`1年後、資産除去債務 ${yn(pv)}円の時の経過による増加(利息費用、3%)は?(円未満四捨五入)`,"利息費用",it,`${yn(pv)}×3%=${yn(it)}`)]}},
 {id:"j4l2",name:"減損損失",make:lv=>{const BV=r1k(300,900)*10,U=Math.round(BV*rpick([.6,.7,.8])/1000)*1000,net=Math.round(BV*rpick([.4,.45,.5])/1000)*1000,use=Math.round(BV*rpick([.5,.55,.6])/1000)*1000,rec=Math.max(net,use),loss=BV-rec;return[
   TALK([["luna","…減損は3ステップ。兆候 → 認識(割引前CF < 帳簿価額?) → 測定(回収可能価額まで下げる)。"]],{n:"減損会計",g:"",d:"割引前将来CF < 帳簿価額 なら減損を認識<br>回収可能価額 = 正味売却価額 と 使用価値 の<b>高いほう</b><br>減損損失 = 帳簿価額 − 回収可能価額"}),
   MC(`帳簿価額 ${yn(BV)}円、割引前将来CF ${yn(U)}円。減損損失を認識する?`,["認識する","認識しない"],U<BV?"認識する":"認識しない","割引前将来CFが帳簿価額より小さいので認識する。"),
   CALC(`正味売却価額 ${yn(net)}円、使用価値 ${yn(use)}円。回収可能価額は?`,"回収可能価額",rec,`高いほう → ${yn(rec)}`),
   JR(`機械(帳簿価額 ${yn(BV)}円)の減損損失を計上する(回収可能価額 ${yn(rec)}円、直接控除)。`,[["減損損失",loss]],[["機械装置",loss]],["減価償却累計額","固定資産除却損"])]}},
 {id:"j4l3",name:"級数法と見積りの変更",make:lv=>{const n=rpick([4,5]),S=n*(n+1)/2,C=S*r1k(20,80)*100,d1=C*n/S,d2=C*(n-1)/S,BV=r1k(300,900)*100,rem=rpick([3,4,5]);return[
   TALK([["robo","ピピッ。級数法。耐用年数ノ数字ヲ足シタ合計デ割リマス"]],{n:"級数法",g:"",d:"減価償却費 = 要償却額 × (残り年数) ÷ (1+2+…+耐用年数)"}),
   CALC(`機械 ${yn(C)}円、耐用年数 ${n}年、残存ゼロ、級数法。1年目の減価償却費は?`,"1年目",d1,`${yn(C)}×${n}/${S}=${yn(d1)}`),
   CALC(`機械 ${yn(C)}円、耐用年数 ${n}年、残存ゼロ、級数法。2年目の減価償却費は?`,"2年目",d2,`${yn(C)}×${n-1}/${S}=${yn(d2)}`),
   CALC(`期首の帳簿価額 ${yn(BV)}円。当期から残りの耐用年数を ${rem}年に見直した(定額法・残存ゼロ)。当期の減価償却費は?(円未満四捨五入)`,"減価償却費",Math.round(BV/rem),`${yn(BV)}÷${rem}(見積りの変更は将来に向かって)`)]}}
]});
K1({id:"j5",no:5,month:"上場準備編",title:"リース会計",story:"大型の機械をリースで調達。利息法で計算しよう。",color:"#1f6f8a",lessons:[
 {id:"j5l1",name:"借手の利息法",make:lv=>{const pv=r1k(100,500)*10,r=rpick([3,4,5]),it=pv*r/100,pay=Math.round(pv*rpick([.22,.25,.28])/1000)*1000,prin=pay-it;return[
   TALK([["luna","…1級は利息法。リース債務の残高 × 利子率 がその年の利息。"]],{n:"リース(利息法)",g:"",d:"支払利息 = 期首リース債務 × 利子率<br>元本返済 = リース料 − 支払利息"}),
   CALC(`期首のリース債務 ${yn(pv)}円、利子率 ${r}%。当期の支払利息は?`,"支払利息",it,`${yn(pv)}×${r}%=${yn(it)}`),
   JR(`リース料 ${yn(pay)}円を普通預金から支払った(支払利息 ${yn(it)}円)。`,[["リース債務",prin],["支払利息",it]],[["普通預金",pay]],["リース資産","前払費用"]),
   CALC(`期首のリース債務 ${yn(pv)}円。リース料 ${yn(pay)}円(うち支払利息 ${yn(it)}円)を支払った。支払後のリース債務残高は?`,"リース債務",pv-prin,`${yn(pv)}−${yn(prin)}=${yn(pv-prin)}`)]}},
 {id:"j5l2",name:"リースの判定",make:lv=>{const fair=r1k(100,300)*100,pvL=Math.round(fair*rpick([.85,.92,.95])/10000)*10000,ratio=Math.round(pvL/fair*100),life=rpick([6,8,10]),term=rpick([4,5,6,8]);const fin=ratio>=90||term/life>=.75;return[
   TALK([["tencho","リースが「ファイナンス」か「オペレーティング」かは、数字の基準で判定するよ。"]],{n:"ファイナンス・リースの判定",g:"",d:"現在価値基準:リース料総額の現在価値 ≧ 見積現金購入価額の<b>90%</b><br>経済的耐用年数基準:リース期間 ≧ 経済的耐用年数の<b>75%</b><br>どちらかを満たせばファイナンス・リース"}),
   CALC(`リース料総額の現在価値 ${yn(pvL)}円、見積現金購入価額 ${yn(fair)}円。現在価値は購入価額の何%?`,"割合(%)",ratio,`${yn(pvL)}÷${yn(fair)}=${ratio}%`),
   MC(`現在価値 ${ratio}%、リース期間 ${term}年、経済的耐用年数 ${life}年。判定は?`,["ファイナンス・リース","オペレーティング・リース"],fin?"ファイナンス・リース":"オペレーティング・リース",`90%基準:${ratio>=90?"満たす":"満たさない"}、75%基準:${term}/${life}=${Math.round(term/life*100)}%で${term/life>=.75?"満たす":"満たさない"}`)]}},
 {id:"j5l3",name:"貸手の処理",make:lv=>{const c=r1k(100,300)*10,pay=Math.round(c*.3/1000)*1000,int=Math.round(c*.04/1000)*1000;return[
   TALK([["robo","ピピッ。貸手ハ「リース投資資産」。受ケ取ルリース料ヲ回収シマス"]],null),
   JR(`ファイナンス・リース(所有権移転外)で機械 ${yn(c)}円を購入し、貸し出した(代金は買掛金)。`,[["リース投資資産",c]],[["買掛金",c]],["リース資産","リース債権"]),
   JR(`リース料 ${yn(pay)}円を現金で受け取った。うち利息相当額は ${yn(int)}円。`,[["現金",pay]],[["リース投資資産",pay-int],["受取利息",int]],["売上","リース債務"])]}}
]});
K1({id:"j6",no:6,month:"上場準備編",title:"退職給付会計",story:"従業員が増えて、退職金の積立もスケールアップ。数字の多さに負けるな!",color:"#8a2a4a",lessons:[
 {id:"j6l1",name:"退職給付費用",make:lv=>{const pbo=r1k(500,2000)*10,dr=rpick([1,2]),asst=r1k(300,1500)*10,er=rpick([2,3,4]),sc=r1k(50,200)*10,ic=pbo*dr/100,ex=asst*er/100,cost=sc+ic-ex;return[
   TALK([["luna","…退職給付費用 = 勤務費用 + 利息費用 − 期待運用収益(+ 差異の償却)。"]],{n:"退職給付費用",g:"",d:"利息費用 = 期首退職給付債務 × 割引率<br>期待運用収益 = 期首年金資産 × 長期期待運用収益率"}),
   CALC(`期首の退職給付債務 ${yn(pbo)}円、割引率 ${dr}%。利息費用は?`,"利息費用",ic,`${yn(pbo)}×${dr}%=${yn(ic)}`),
   CALC(`期首の年金資産 ${yn(asst)}円、期待運用収益率 ${er}%。期待運用収益は?`,"期待運用収益",ex,`${yn(asst)}×${er}%=${yn(ex)}`),
   CALC(`勤務費用 ${yn(sc)}円。当期の退職給付費用は?(利息費用 ${yn(ic)}円、期待運用収益 ${yn(ex)}円)`,"退職給付費用",cost,`${yn(sc)}+${yn(ic)}−${yn(ex)}=${yn(cost)}`),
   JR(`決算。退職給付費用 ${yn(cost)}円を計上する。`,[["退職給付費用",cost]],[["退職給付引当金",cost]],["給料","賞与引当金"])]}},
 {id:"j6l2",name:"数理計算上の差異",make:lv=>{const d=r1k(10,90)*1000,y=10,am=d/y;return[
   TALK([["robo","ピピッ。予想ト実際ノ退職給付債務ガ ズレマシタ"],["tencho","そのズレ(数理計算上の差異)は、平均残存勤務期間で少しずつ費用にするんだよ。"]],null),
   CALC(`当期末に数理計算上の差異(不利差異)${yn(d)}円が発生。翌期から10年で定額法により償却する。翌期の償却額は?`,"償却額",am,`${yn(d)}÷10=${yn(am)}`),
   MC("不利差異の償却額は、退職給付費用を?",["増やす","減らす","変えない"],"増やす","不利差異(債務が予想より大きい)は費用を増やす。")]}},
 {id:"j6l3",name:"掛金と一時金",make:lv=>{const a=r1k(50,200)*10,b=r1k(20,100)*10;return[
   JR(`年金基金に掛金 ${yn(a)}円を普通預金から拠出した。`,[["退職給付引当金",a]],[["普通預金",a]],["退職給付費用","年金資産"].slice(0,1).concat(["前払費用"])),
   JR(`従業員の退職にあたり、退職一時金 ${yn(b)}円を現金で支払った。`,[["退職給付引当金",b]],[["現金",b]],["退職給付費用","給料"]),
   MC("連結財務諸表で、退職給付引当金に相当する科目は?",["退職給付に係る負債","退職給付引当金","未払退職金"],"退職給付に係る負債","連結では「退職給付に係る負債」と表示する。")]}}
]});
K1({id:"j7",no:7,month:"海外展開編",title:"外貨換算の応用",story:"海外の取引先が増え、為替予約で円安・円高に備えることに。",color:"#2a6a3a",lessons:[
 {id:"j7l1",name:"為替予約(取引前)",make:lv=>{const d=r100(10,90),fr=rnd(105,150),y=d*fr;return[
   TALK([["tencho","取引の前に為替予約をしていたら、予約したレートで換算してしまえばいいんだよ(振当処理)。"]],{n:"為替予約(振当処理)",g:"",d:"取引発生時までに予約 → 予約レート(先物レート)で換算。<br>決済時に差損益は出ない。"}),
   CALC(`商品 ${yn(d)}ドルを掛けで輸入。取引前に1ドル=${fr}円で為替予約済み。仕入の金額は?`,"仕入",y,`${yn(d)}×${fr}=${yn(y)}`),
   JR(`商品 ${yn(d)}ドルを掛けで輸入した。取引前に1ドル=${fr}円で為替予約をしている(振当処理)。`,[["仕入",y]],[["買掛金",y]],["為替差損益","前払費用"])]}},
 {id:"j7l2",name:"為替予約(取引後)",make:lv=>{const d=r100(10,50),s0=rnd(110,140),s1=s0+rpick([-3,-2,2,3]),f1=s1+rpick([-2,-1,1,2]),dd=(s1-s0)*d,df=(f1-s1)*d;return[
   TALK([["luna","…取引のあとで予約したら、ズレを2つに分ける。直直差額(取引日→予約日の直物)は当期の損益、直先差額(予約日の直物→先物)は期間配分。"]],null),
   CALC(`買掛金 ${yn(d)}ドル。取引日の直物 ${s0}円、予約日の直物 ${s1}円。直直差額は?(買掛金が増える向きを+)`,"直直差額",dd,`(${s1}−${s0})×${yn(d)}=${yn(dd)}`),
   CALC(`予約日の直物 ${s1}円、先物レート ${f1}円。直先差額は?(買掛金が増える向きを+)`,"直先差額",df,`(${f1}−${s1})×${yn(d)}=${yn(df)}`),
   MC("直先差額の処理は?",["予約日から決済日までの期間に配分","全額を当期の損益","資本に直接計上"],"予約日から決済日までの期間に配分","未経過分は前払費用・前受収益として繰り延べる。")]}},
 {id:"j7l3",name:"外貨建有価証券",make:lv=>{const d=r100(50,200),fd=d+r100(1,20),cr=rnd(110,150),hr=cr-rpick([3,5,8]);return[
   TALK([["robo","ピピッ。外貨建ノ その他有価証券ハ、外貨ノ時価 × 決算日レート"]],null),
   CALC(`その他有価証券(取得 ${yn(d)}ドル、取得時 1ドル=${hr}円)。決算日の時価 ${yn(fd)}ドル、決算日レート ${cr}円。貸借対照表価額は?`,"貸借対照表価額",fd*cr,`${yn(fd)}×${cr}=${yn(fd*cr)}`),
   CALC(`その他有価証券(取得 ${yn(d)}ドル、取得時 1ドル=${hr}円)。決算日の時価 ${yn(fd)}ドル、決算日レート ${cr}円。評価差額(時価の円額 − 取得原価の円額)は?`,"評価差額",fd*cr-d*hr,`${yn(fd*cr)}−${yn(d)}×${hr}=${yn(fd*cr-d*hr)}`),
   MC("外貨建の子会社株式の決算時の換算レートは?",["取得時の為替相場","決算日の為替相場","期中平均相場"],"取得時の為替相場","子会社株式・関連会社株式は取得時レートのまま。")]}}
]});
K1({id:"j8",no:8,month:"海外展開編",title:"税効果会計の応用",story:"税率の変更、回収できるかどうかの判断…税効果の上級テク。",color:"#4a4a6a",lessons:[
 {id:"j8l1",name:"税率の変更",make:lv=>{const t=r1k(100,500)*10,o=30,n=rpick([25,28]),a0=t*o/100,a1=t*n/100;return[
   TALK([["luna","…資産負債法。繰延税金資産は、回収されるときの税率で計算する。税率が変わったら、期末に計算し直す。"]],null),
   CALC(`将来減算一時差異 ${yn(t)}円。税率が${o}%から${n}%に変わった。期末の繰延税金資産は?`,"繰延税金資産",a1,`${yn(t)}×${n}%=${yn(a1)}`),
   CALC(`期首の繰延税金資産は ${yn(a0)}円(同じ差異×${o}%)。税率変更による法人税等調整額の金額は?(借方なら+)`,"法人税等調整額",a0-a1,`${yn(a0)}−${yn(a1)}=${yn(a0-a1)}(資産が減るので借方)`),
   JR(`決算。税率変更で繰延税金資産を ${yn(a0-a1)}円減額する。`,[["法人税等調整額",a0-a1]],[["繰延税金資産",a0-a1]],["法人税等","繰延税金負債"])]}},
 {id:"j8l2",name:"回収可能性",make:lv=>{const t=r1k(200,800)*10,ok=Math.round(t*rpick([.5,.6,.7])/1000)*1000,dta=ok*30/100;return[
   TALK([["tencho","将来もうからない見込みなら、税金が減るはずの分も回収できないよね。だから繰延税金資産を減らすの。"]],{n:"回収可能性",g:"",d:"将来の課税所得の見込みなどから、<br>回収できる分だけ繰延税金資産を計上する(評価性引当額)。"}),
   CALC(`将来減算一時差異 ${yn(t)}円のうち、回収可能と判断されたのは ${yn(ok)}円。繰延税金資産は?(税率30%)`,"繰延税金資産",dta,`${yn(ok)}×30%=${yn(dta)}`),
   CALC(`将来減算一時差異 ${yn(t)}円のうち、回収可能と判断されたのは ${yn(ok)}円。評価性引当額(回収できない差異×税率30%)は?`,"評価性引当額",(t-ok)*30/100,`${yn(t-ok)}×30%`)]}},
 {id:"j8l3",name:"連結の税効果",make:lv=>{const u=r1k(10,90)*10,t=u*30/100;return[
   TALK([["robo","ピピッ。連結デ消シタ未実現利益ニモ、税効果ヲカケマス"]],null),
   JR(`連結。棚卸資産に含まれる未実現利益 ${yn(u)}円を消去する(ダウンストリーム)。`,[["売上原価",u]],[["商品",u]],["売上高","繰延税金資産"]),
   JR(`連結。消去した棚卸資産の未実現利益 ${yn(u)}円について税効果会計を適用する(税率30%)。`,[["繰延税金資産",t]],[["法人税等調整額",t]],["繰延税金負債","法人税等"])]}}
]});
K1({id:"j9",no:9,month:"上場編",title:"純資産の応用",story:"ついに上場!自己株式、新株予約権、ストック・オプション…株主との関係が複雑に。",color:"#6a3a7a",lessons:[
 {id:"j9l1",name:"自己株式",make:lv=>{const n=rpick([100,200,500]),p=r100(5,20),fee=r1k(1,9),cost=n*p,sp=p+r100(1,5),sn=n/2;return[
   TALK([["luna","…自社の株を買い戻したら「自己株式」。純資産のマイナス。手数料は取得原価に入れない。"]],{n:"自己株式",g:"",d:"取得:自己株式 / 当座預金(手数料は支払手数料)<br>処分差益 → その他資本剰余金"}),
   JR(`自己株式 ${n}株を @${yn(p)}円で取得し、手数料 ${yn(fee)}円とともに当座預金から支払った。`,[["自己株式",cost],["支払手数料",fee]],[["当座預金",cost+fee]],["資本金","その他資本剰余金"]),
   JR(`自己株式 ${sn}株(帳簿価額 @${yn(p)}円)を @${yn(sp)}円で処分し、当座預金に入金された。`,[["当座預金",sp*sn]],[["自己株式",p*sn],["その他資本剰余金",(sp-p)*sn]],["資本金","自己株式処分益"].slice(0,1).concat(["利益剰余金"]))]}},
 {id:"j9l2",name:"新株予約権",make:lv=>{const n=rpick([10,20,50]),w=r1k(1,5)*10,ex=r1k(10,50)*10,tw=n*w,tx=n*ex,tot=tw+tx;return[
   TALK([["tencho","「決まった値段で株を買える権利」を売ったら「新株予約権」。権利が使われたら資本金に振り替えるよ。"]],{n:"新株予約権",g:"純資産",d:"発行:当座預金 / 新株予約権<br>権利行使:新株予約権+払込金 → 資本金(・資本準備金)"}),
   JR(`新株予約権 ${n}個を1個 ${yn(w)}円で発行し、払込金は当座預金とした。`,[["当座預金",tw]],[["新株予約権",tw]],["資本金","前受金"]),
   JR(`新株予約権 ${n}個すべてが行使され、払込金 ${yn(tx)}円が当座預金に入金された。全額を資本金とする。`,[["当座預金",tx],["新株予約権",tw]],[["資本金",tot]],["資本準備金","自己株式"])]}},
 {id:"j9l3",name:"ストック・オプション",make:lv=>{const n=rpick([50,100,200]),pr=r100(5,20)*3,per=rpick([24,36]),m=12,cost=n*pr*m/per;return[
   TALK([["gou","社員にストック・オプションが配られたッス!"],["luna","…会社側は、権利が確定するまでの勤務期間にわたって費用にする。株式報酬費用。"]],{n:"ストック・オプション",g:"",d:"各期の費用 = 公正な評価単価 × 付与数 × 経過月数 ÷ 対象勤務期間"}),
   CALC(`ストック・オプション ${n}個、公正な評価単価 ${yn(pr)}円、対象勤務期間 ${per}か月。当期(12か月)の費用は?`,"株式報酬費用",cost,`${yn(pr)}×${n}×12/${per}=${yn(cost)}`),
   JR(`決算。株式報酬費用 ${yn(cost)}円を計上する。`,[["株式報酬費用",cost]],[["新株予約権",cost]],["給料","資本金"])]}}
]});
K1({id:"j10",no:10,month:"上場編",title:"社債",story:"工場の増設資金を社債で調達。利息法で帳簿価額を追いかけよう。",color:"#2a7a6a",lessons:[
 {id:"j10l1",name:"発行と利息法",make:lv=>{const F=rpick([10000000,20000000]),c=rpick([1,2]),e=c+1,P=F-r1k(10,90)*10,int=P*e/100,cp=F*c/100,am=int-cp;return[
   TALK([["tencho","額面より安く発行した社債は、満期までに帳簿価額を額面に近づけていく。1級は利息法だよ。"]],null),
   JR(`額面 ${yn(F)}円の社債を ${yn(P)}円で発行し、当座預金に入金された。`,[["当座預金",P]],[["社債",P]],["社債利息","資本金"]),
   CALC(`帳簿価額 ${yn(P)}円、実効利子率 ${e}%。利息配分額(社債利息)は?`,"社債利息",int,`${yn(P)}×${e}%=${yn(int)}`),
   JR(`利払日。クーポン ${yn(cp)}円を当座預金から支払い、償却額 ${yn(am)}円を計上する(社債利息 ${yn(int)}円)。`,[["社債利息",int]],[["当座預金",cp],["社債",am]],["支払利息","社債発行費"])]}},
 {id:"j10l2",name:"定額法と月割",make:lv=>{const F=10000000,P=F-r1k(12,60)*5,y=5,m=rpick([6,9]),am=(F-P)/y*m/12;return[
   CALC(`額面 ${yn(F)}円を ${yn(P)}円で発行(償還期間 ${y}年、定額法)。期中に発行し、決算まで ${m}か月。当期の償却額は?`,"償却額",am,`(${yn(F)}−${yn(P)})÷${y}×${m}/12=${yn(am)}`),
   JR(`決算。社債の償却額 ${yn(am)}円を計上する。`,[["社債利息",am]],[["社債",am]],["社債発行費償却","支払利息"])]}},
 {id:"j10l3",name:"買入償還",make:lv=>{const bv=r1k(450,490)*10,pay=bv+(r1k(-80,80)||20000),gl=bv-pay;return[
   TALK([["luna","…満期前に市場から社債を買い戻したら、帳簿価額と支払額の差が社債償還益(損)。"]],null),
   CALC(`買入償還する社債の帳簿価額 ${yn(bv)}円、支払額 ${yn(pay)}円。社債償還損益は?(益は+、損は−)`,"社債償還損益",gl,`${yn(bv)}−${yn(pay)}=${yn(gl)}`),
   JR(`社債(帳簿価額 ${yn(bv)}円)を ${yn(pay)}円で買入償還し、当座預金から支払った。`,[["社債",bv]].concat(gl<0?[["社債償還損",-gl]]:[]),[["当座預金",pay]].concat(gl>0?[["社債償還益",gl]]:[]),[gl>0?"社債償還損":"社債償還益","社債利息"])]}}
]});
K1({id:"j11",no:11,month:"M&A編",title:"企業結合",story:"ポン吉商店に続いて、ライバルの問屋を合併!企業結合の会計へ。",color:"#3a5a8a",lessons:[
 {id:"j11l1",name:"合併とのれん",make:lv=>{const n=rpick([1000,2000,5000]),p=r100(5,20)*10,cost=n*p,as=Math.round(cost*rpick([1.4,1.6,1.8])/10000)*10000,li=Math.round(as*rpick([.4,.5])/10000)*10000,net=as-li,gw=cost-net;return[
   TALK([["pon","ぼくの店に続いて、となりの問屋まで…ポン"],["tencho","合併したら、受け入れた資産・負債は時価で、払った対価との差がのれんだよ。"]],{n:"取得の会計処理",g:"",d:"取得原価 = 交付した株式の時価<br>のれん = 取得原価 − (資産の時価 − 負債の時価)"}),
   CALC(`株式 ${yn(n)}株(時価 @${yn(p)}円)を交付して合併した。取得原価は?`,"取得原価",cost,`${yn(n)}×${yn(p)}=${yn(cost)}`),
   CALC(`受け入れた資産の時価 ${yn(as)}円、負債の時価 ${yn(li)}円。のれんは?(負ののれんならマイナス)`,"のれん",gw,`${yn(cost)}−(${yn(as)}−${yn(li)})=${yn(gw)}`),
   ...(gw>0?[JR(`合併の仕訳(諸資産 ${yn(as)}円、諸負債 ${yn(li)}円、増加する資本はすべて資本金)。`,[["諸資産",as],["のれん",gw]],[["諸負債",li],["資本金",cost]],["負ののれん発生益","資本準備金"])]:[])]}},
 {id:"j11l2",name:"負ののれん",make:lv=>{const net=r1k(500,900)*10,cost=net-r1k(20,100)*10;return[
   TALK([["niya","安く買えたら得とか当たり前で草"],["luna","…取得原価が純資産の時価より小さいときは「負ののれん発生益」。発生した年の利益にする。"]],null),
   CALC(`取得原価 ${yn(cost)}円、受け入れた純資産の時価 ${yn(net)}円。負ののれん発生益は?`,"負ののれん発生益",net-cost,`${yn(net)}−${yn(cost)}=${yn(net-cost)}`),
   MC("負ののれん発生益の表示区分は?",["特別利益","営業外収益","純資産"],"特別利益","発生した期の特別利益として処理する。")]}},
 {id:"j11l3",name:"株式交換",make:lv=>{const n=rpick([1000,2000]),p=r100(10,30)*10,cost=n*p;return[
   TALK([["tencho","株式交換なら、相手の会社の株を全部もらって、こっちの株を渡す。もらった株は子会社株式だよ。"]],null),
   JR(`株式交換によりC社を完全子会社とし、自社株式 ${yn(n)}株(時価 @${yn(p)}円)を交付した。増加する資本はすべて資本金とする。`,[["子会社株式",cost]],[["資本金",cost]],["のれん","その他有価証券"]),
   MC("株式交換で完全親会社が受け入れる子会社株式の取得原価は?(取得のケース)",["交付した株式の時価","子会社の純資産の帳簿価額","子会社株式の額面"],"交付した株式の時価","取得の場合は対価の時価で測定する。")]}}
]});
K1({id:"j12",no:12,month:"M&A編",title:"連結会計の応用",story:"子会社・関連会社が増えてグループ経営へ。持分法や段階取得もマスターしよう。",color:"#9a2a2a",lessons:[
 {id:"j12l1",name:"子会社の時価評価",make:lv=>{const lnd=r1k(50,200)*10,fv=lnd+r1k(10,80)*10,d=fv-lnd,t=d*30/100;return[
   TALK([["luna","…支配を獲得したら、子会社の資産・負債を時価に評価し直す。評価差額には税効果も。"]],null),
   CALC(`子会社の土地(帳簿価額 ${yn(lnd)}円)の時価は ${yn(fv)}円。税率30%。評価差額(税効果後)は?`,"評価差額",d-t,`${yn(d)}×(1−30%)=${yn(d-t)}`),
   JR(`連結。子会社の土地を時価評価する(税率30%)。`,[["土地",d]],[["繰延税金負債",t],["評価差額",d-t]],["のれん","利益剰余金"])]}},
 {id:"j12l2",name:"持分法",make:lv=>{const ni=r1k(100,500)*10,r=rpick([20,25,30,40]),sh=ni*r/100,dv=r1k(20,100)*10,dsh=dv*r/100;return[
   TALK([["tencho","20%以上の関連会社は、連結せずに「持分法」で、利益の持分だけ投資の金額に足すんだよ。"]],{n:"持分法",g:"",d:"関連会社の純利益 × 持分 → 投資有価証券を増やす<br>(持分法による投資損益)<br>配当を受けたら投資有価証券を減らす"}),
   CALC(`関連会社の当期純利益 ${yn(ni)}円、持分 ${r}%。持分法による投資利益は?`,"投資利益",sh,`${yn(ni)}×${r}%=${yn(sh)}`),
   JR(`持分法。関連会社の当期純利益のうち持分 ${yn(sh)}円を計上する。`,[["投資有価証券",sh]],[["持分法による投資損益",sh]],["受取配当金","子会社株式"]),
   JR(`持分法。関連会社から配当 ${yn(dsh)}円を受け取った(受取配当金として計上済み)。`,[["受取配当金",dsh]],[["投資有価証券",dsh]],["持分法による投資損益","利益剰余金"])]}},
 {id:"j12l3",name:"段階取得",make:lv=>{const bv=r1k(100,400)*10,fv=bv+r1k(10,80)*10;return[
   TALK([["robo","ピピッ。前カラ持ッテイタ株ニ買イ増シテ子会社ニ。前ノ株ハ時価ニ評価シ直シマス"]],{n:"段階取得",g:"",d:"支配獲得日の時価で、以前から持っていた株式を評価し直す。<br>差額 → 段階取得に係る差益(差損)"}),
   CALC(`以前から持っていたS社株式(帳簿価額 ${yn(bv)}円)の支配獲得日の時価は ${yn(fv)}円。段階取得に係る差益は?`,"段階取得に係る差益",fv-bv,`${yn(fv)}−${yn(bv)}=${yn(fv-bv)}`),
   JR(`連結。段階取得により、以前から持っていたS社株式(帳簿価額 ${yn(bv)}円)を支配獲得日の時価 ${yn(fv)}円に評価替えする。`,[["子会社株式",fv-bv]],[["段階取得に係る差益",fv-bv]],["のれん","その他有価証券評価差額金"])]}}
]});
/* ---------- 工業簿記・原価計算 ---------- */
K1({id:"j13",no:13,month:"工場拡大編",title:"費目別計算の応用",story:"工場が3つに増えた!材料副費、予定賃率、相互配賦…細かい計算に強くなろう。",color:"#8a5a14",lessons:[
 {id:"j13l1",name:"材料副費",make:lv=>{const pr=r1k(500,2000),r=rpick([3,4,5]),app=pr*r/100,act=app+(r100(-50,80)||300);return[
   TALK([["robo","ピピッ。材料副費(引取運賃・検収費ナド)ヲ予定配賦シマス"]],null),
   CALC(`材料の購入代価 ${yn(pr)}円、材料副費の予定配賦率 ${r}%。予定配賦額は?`,"予定配賦額",app,`${yn(pr)}×${r}%=${yn(app)}`),
   CALC(`材料の購入代価 ${yn(pr)}円、材料副費の予定配賦率 ${r}%。材料副費の実際発生額は ${yn(act)}円。材料副費差異は?(有利+・不利−)`,"材料副費差異",app-act,`${yn(app)}−${yn(act)}=${yn(app-act)}`)]}},
 {id:"j13l2",name:"予定賃率と賃率差異",make:lv=>{const r=r100(12,20),h=rnd(400,900),app=r*h,act=app+(r100(-60,60)||2000),pre=r1k(50,150),cur=r1k(50,150),paid=act+pre-cur,diff=app-act;return[
   TALK([["luna","…実際の賃金 = 当月支払 − 前月未払 + 当月未払。予定賃率で消費した額との差が賃率差異。"]],null),
   CALC(`当月支払高 ${yn(paid)}円、前月未払 ${yn(pre)}円、当月未払 ${yn(cur)}円。当月の実際消費賃金は?`,"実際消費額",act,`${yn(paid)}−${yn(pre)}+${yn(cur)}=${yn(act)}`),
   CALC(`予定賃率 @${yn(r)}円、実際作業時間 ${h}時間。賃率差異は?(有利+・不利−、実際消費額 ${yn(act)}円)`,"賃率差異",diff,`${yn(r)}×${h}=${yn(app)}、${yn(app)}−${yn(act)}=${yn(diff)}`)]}},
 {id:"j13l3",name:"相互配賦法(簡便法)",make:lv=>{const A=r1k(100,300)*100,B=r1k(100,300)*100,ab=rpick([10,20]),toB=A*ab/100;return[
   TALK([["tencho","補助部門どうしもお互いに助け合ってる。1回目はお互いにも配って、2回目は製造部門だけに配るのが簡便法だよ。"]],{n:"相互配賦法(簡便法)",g:"",d:"第1次配賦:補助部門にも配賦する<br>第2次配賦:受け取った分を製造部門だけに配賦"}),
   CALC(`動力部門費 ${yn(A)}円。第1次配賦で修繕部門に ${ab}%を配賦する。修繕部門への配賦額は?`,"配賦額",toB,`${yn(A)}×${ab}%=${yn(toB)}`),
   MC("相互配賦法(簡便法)の第2次配賦は?",["製造部門だけに配賦","補助部門にも配賦","配賦しない"],"製造部門だけに配賦","第2次配賦は直接配賦法と同じ。")]}}
]});
K1({id:"j14",no:14,month:"工場拡大編",title:"総合原価計算の応用",story:"工程が2つ、製品も等級ごとに…総合原価計算の1級バージョン。",color:"#5a3a8a",lessons:[
 {id:"j14l1",name:"工程別(累加法)",make:lv=>{const q=rnd(5,10)*100,u1=r10(20,60),u2=r10(10,40),f1=q*u1,f2=q*(u1+u2);return[
   TALK([["robo","ピピッ。第1工程ノ完成品ハ、第2工程デ「前工程費」ニナリマス"]],{n:"累加法",g:"",d:"第1工程の完成品原価 → 第2工程の前工程費として加算<br>(始点投入の材料と同じ扱い)"}),
   CALC(`第1工程の完成品 ${q}個、単位原価 @${yn(u1)}円。第2工程に振り替える前工程費は?`,"前工程費",f1,`${q}×${yn(u1)}=${yn(f1)}`),
   CALC(`第1工程から前工程費 ${yn(f1)}円(${q}個分)を受け入れた。第2工程で1個あたり ${yn(u2)}円の加工費がかかり、${q}個すべて完成(仕掛品なし)。完成品原価は?`,"完成品原価",f2,`${yn(f1)}+${q}×${yn(u2)}=${yn(f2)}`)]}},
 {id:"j14l2",name:"等級別計算",make:lv=>{const qa=rnd(2,6)*100,qb=rnd(2,6)*100,ka=1,kb=rpick([0.5,0.8]),pa=qa*ka,pb=qb*kb,unit=r10(10,50),tot=(pa+pb)*unit;return[
   TALK([["luna","…大きさ違いの製品は等価係数で重みをつけて、積数の比で原価を分ける。"]],{n:"等級別総合原価計算",g:"",d:"積数 = 完成品数量 × 等価係数<br>各等級の原価 = 完成品原価 × 積数の比"}),
   CALC(`1級品 ${qa}個(等価係数 ${ka})、2級品 ${qb}個(等価係数 ${kb})。2級品の積数は?`,"積数",pb,`${qb}×${kb}=${pb}`),
   CALC(`完成品原価 ${yn(tot)}円を積数の比(${pa}:${pb})で分ける。2級品の原価は?`,"2級品",pb*unit,`${yn(tot)}×${pb}/${pa+pb}=${yn(pb*unit)}`)]}},
 {id:"j14l3",name:"仕損(度外視法)",make:lv=>{const in_=rnd(10,20)*100,sp=rnd(1,4)*10,eq=rnd(2,5)*100,fq=in_-sp-eq,u=r10(20,50),cost=in_*u,good=fq+eq,unit=cost/good,emv=Math.round(unit*eq);return[
   TALK([["tencho","仕損が工程の始点や途中の早い段階で出たら、完成品と月末仕掛品の両方で負担するんだよ(度外視法)。"]],null),
   CALC(`材料費 ${yn(cost)}円(始点投入)、完成品 ${fq}個、月末仕掛品 ${eq}個、正常仕損 ${sp}個(始点発生・度外視法)。月末仕掛品の材料費は?(円未満四捨五入)`,"月末仕掛品",emv,`${yn(cost)}÷(${fq}+${eq})×${eq}=${yn(emv)}`),
   MC("度外視法とは?",["仕損品の数量を無視して計算し、自動的に良品に負担させる","仕損費を別に計算する","仕損品を製品として売る"],"仕損品の数量を無視して計算し、自動的に良品に負担させる","非度外視法は、正常仕損費を別に計算して配分する。")]}}
]});
K1({id:"j15",no:15,month:"工場拡大編",title:"標準原価計算の応用",story:"差異分析をもっとくわしく。どこで、なぜ、損したのかを突き止めよう。",color:"#1f5a7a",lessons:[
 {id:"j15l1",name:"製造間接費の四分法",make:lv=>{const base=rpick([1000,2000]),vr=r100(2,5),fr=r100(2,6),fix=fr*base,ah=base-rnd(1,4)*50,sh=ah-rnd(1,4)*20,act=vr*ah+fix+(r1k(-30,30)||8000),bud=vr*ah+fix-act,ve=vr*(sh-ah),fe=fr*(sh-ah),op=fr*(ah-base);return[
   TALK([["luna","…四分法。予算差異・変動費能率差異・固定費能率差異・操業度差異。"]],{n:"四分法",g:"",d:"予算差異 = 予算許容額(実際時間) − 実際発生額<br>能率差異 = 配賦率 × (標準時間 − 実際時間)<br>操業度差異 = 固定費率 × (実際時間 − 基準操業度)"}),
   CALC(`変動費率 @${yn(vr)}円、固定費 ${yn(fix)}円、実際時間 ${ah}時間、実際発生額 ${yn(act)}円。予算差異は?(有利+・不利−)`,"予算差異",bud,`${yn(vr)}×${ah}+${yn(fix)}−${yn(act)}=${yn(bud)}`),
   CALC(`変動費率 @${yn(vr)}円、標準時間 ${sh}時間、実際時間 ${ah}時間。変動費能率差異は?`,"変動費能率差異",ve,`${yn(vr)}×(${sh}−${ah})=${yn(ve)}`),
   CALC(`固定費率 @${yn(fr)}円、標準時間 ${sh}時間、実際時間 ${ah}時間。固定費能率差異は?`,"固定費能率差異",fe,`${yn(fr)}×(${sh}−${ah})=${yn(fe)}`),
   CALC(`固定費率 @${yn(fr)}円、実際時間 ${ah}時間、基準操業度 ${base}時間。操業度差異は?`,"操業度差異",op,`${yn(fr)}×(${ah}−${base})=${yn(op)}`)]}},
 {id:"j15l2",name:"配合差異と歩留差異",make:lv=>{const pa=r10(5,20),pb=r10(10,30),sa=rnd(40,60)*10,sb=rnd(30,50)*10,tot=sa+sb,aa=sa+rnd(-5,5)*10,ab=sb+rnd(-5,5)*10,atot=aa+ab,stdAvg=(pa*sa+pb*sb)/tot;
   const mix=(pa*(atot*sa/tot)+pb*(atot*sb/tot))-(pa*aa+pb*ab),ok=Number.isInteger(mix)&&mix!==0;return[
   TALK([["robo","ピピッ。材料ノ混ゼ方(配合)ト、デキアガリ(歩留)ニ分ケテ分析シマス"]],{n:"配合差異",g:"",d:"配合差異 = 標準配合での標準原価 − 実際配合での標準原価<br>(どちらも実際の総投入量で計算)"}),
   ...(ok?[CALC(`標準配合 A ${sa}kg(@${pa})・B ${sb}kg(@${pb})。実際投入 A ${aa}kg・B ${ab}kg(合計 ${atot}kg)。配合差異は?(有利+・不利−)`,"配合差異",mix,`標準配合で${atot}kgなら A ${atot*sa/tot}・B ${atot*sb/tot}kg → 差 ${yn(mix)}`)]:[]),
   MC("歩留差異とは?",["投入量に対する完成量の割合(歩留)が標準と違うことによる差異","材料の価格の差による差異","材料の混合割合の差による差異"],"投入量に対する完成量の割合(歩留)が標準と違うことによる差異","配合差異とセットで数量差異を分解する。")]}},
 {id:"j15l3",name:"原価差異の処理",make:lv=>[
   TALK([["tencho","年度末の原価差異は、ふつうは売上原価に入れるんだよ。"]],null),
   MC("原価差異が少額(正常)なときの会計処理は?",["売上原価に賦課する","特別損失にする","全額を期末棚卸資産に配分する"],"売上原価に賦課する","比較的多額なら売上原価と期末棚卸資産に配分する。"),
   MC("材料受入価格差異の処理は?",["払出分と期末在庫分に配分する","全額を売上原価にする","特別損失にする"],"払出分と期末在庫分に配分する","受入時に把握した差異は、まだ使っていない材料にも関係するため。")]}
]});
K1({id:"j16",no:16,month:"経営編",title:"直接原価計算と意思決定",story:"上場企業の経営者として最後の試練。どの製品を作る?設備投資はする?",color:"#7a1f4a",lessons:[
 {id:"j16l1",name:"固定費調整",make:lv=>{const dc=r1k(100,500)*10,fu=r10(10,50),be=rnd(1,5)*100,en=rnd(1,5)*100,fe=en*fu,fb=be*fu,ab=dc+fe-fb;return[
   TALK([["luna","…全部原価計算と直接原価計算の利益の差は、在庫に入っている固定製造原価の差だけ。"]],{n:"固定費調整",g:"",d:"全部原価計算の営業利益<br>= 直接原価計算の営業利益 + 期末在庫の固定製造原価 − 期首在庫の固定製造原価"}),
   CALC(`直接原価計算の営業利益 ${yn(dc)}円。製品1個あたりの固定製造原価 @${yn(fu)}円、期首在庫 ${be}個、期末在庫 ${en}個。全部原価計算の営業利益は?`,"営業利益",ab,`${yn(dc)}+${en}×${fu}−${be}×${fu}=${yn(ab)}`)]}},
 {id:"j16l2",name:"最適セールスミックス",make:lv=>{const ca=r100(3,8),cb=r100(3,8),ha=rnd(1,3),hb=rnd(1,3),ua=ca/ha,ub=cb/hb,first=ua>=ub?"製品A":"製品B";return[
   TALK([["tencho","機械の時間が足りないときは、「機械1時間あたり」の貢献利益が大きい製品から作るんだよ。"]],{n:"最適セールスミックス",g:"",d:"制約がある資源1単位あたりの貢献利益で順位をつける。"}),
   CALC(`製品Aの1個あたり貢献利益 ${yn(ca)}円、機械時間 ${ha}時間。機械1時間あたりの貢献利益は?(円未満四捨五入)`,"1時間あたり",Math.round(ua),`${yn(ca)}÷${ha}`),
   MC(`製品A:1時間あたり ${yn(Math.round(ua))}円、製品B:貢献利益 ${yn(cb)}円・機械 ${hb}時間(1時間あたり ${yn(Math.round(ub))}円)。優先して作るのは?`,["製品A","製品B"],ua===ub?"製品A":first,"制約資源1単位あたりの貢献利益が大きいほうを優先する。")]}},
 {id:"j16l3",name:"設備投資の意思決定",make:lv=>{const inv=r1k(200,600)*100,cf=r1k(60,200)*100,n=rpick([3,4,5]),f={3:2.4869,4:3.1699,5:3.7908}[n],pv=Math.round(cf*f),npv=pv-inv;return[
   TALK([["gou","新しい機械、買うべきッスか!?"],["luna","…将来のキャッシュ・フローを現在価値に直して、投資額と比べる。正味現在価値法。"]],{n:"正味現在価値法(NPV)",g:"",d:"正味現在価値 = 将来CFの現在価値合計 − 投資額<br>プラスなら投資する価値がある"}),
   CALC(`毎年のキャッシュ・フロー ${yn(cf)}円が ${n}年続く。年金現価係数(10%)は ${f}。現在価値の合計は?(円未満四捨五入)`,"現在価値",pv,`${yn(cf)}×${f}=${yn(pv)}`),
   CALC(`投資額 ${yn(inv)}円、将来CFの現在価値の合計 ${yn(pv)}円。正味現在価値は?(マイナスならマイナスで)`,"正味現在価値",npv,`${yn(pv)}−${yn(inv)}=${yn(npv)}`),
   MC(`正味現在価値が ${yn(npv)}円。この投資は?`,["行うべき","行うべきでない"],npv>0?"行うべき":"行うべきでない","プラスなら投資案は有利。")]}}
]});
Object.assign(BOSSN,{j1:"収益認識の番人",j2:"金融の魔女",j3:"百貨店の女王",j4:"減損の亡霊",j5:"リースの錬金術師",j6:"年金の長老",j7:"為替の大魔術師",j8:"税率の支配者",j9:"上場審査官",j10:"社債の守り手",j11:"合併の黒幕",j12:"グループの覇王",j13:"工場の三賢者",j14:"工程の迷宮主",j15:"差異の探偵",j16:"最後の経営判断"});
ROAD1.forEach((c,i)=>{CHCAST[c.id]={react:["luna","robo","gou","niya"][i%4],spot:"robo"}});

const ROAD3=ROAD;
function castOf(who){if(CAST[who])return CAST[who];for(const k in CAST)if((CAST[k].alias||[]).includes(who))return CAST[k];return{n:who,col:"#ffd23f",set:null}}
function castImg(c,face){if(!c.set||typeof AVS==="undefined")return null;const k=c.set+"_"+(face||c.face||"main");return AVS[k]?AVS[k][1]:AVS[c.set+"_"+(c.face||"main")]?AVS[c.set+"_"+(c.face||"main")][1]:AVS[c.set+"_main"]?AVS[c.set+"_main"][1]:null}
function castFace(who,face,cls){const c=castOf(who),img=castImg(c,face);
  return img?`<div class="rdfc img ${cls||""}"><img src="${img}" alt="${c.n}"><small>${c.n}</small></div>`:`<div class="rdfc ${cls||""}" style="background:${c.col}">${c.n.length>3?c.n.slice(0,2):c.n}</div>`}

/* ---------- 進行データ ---------- */
function rdInit(){REC.road=REC.road||{done:{},boss:{},rv:[],st:{d:"",n:0},xp:0};const r=REC.road;ROAD=r.grade==="2"?ROAD2:r.grade==="1"?ROAD1:ROAD3;r.done=r.done||{};r.boss=r.boss||{};r.rv=r.rv||[];r.st=r.st||{d:"",n:0};return r}
/* 飛び級で先の章まで行っていれば、手前の章も(クリア扱いにはせず)遊べる */
function rdReached(ci){const r=rdInit(),J=r.jump||{};for(let k=ci+1;k<ROAD.length;k++)if(J[ROAD[k].id]||r.boss[ROAD[k-1].id])return true;return false}

/* ===== 復習カードの単元 ===== */
function rvChOf(s){if(!RD)return"etc";const o=RD.o;if(o.kind==="jump"&&o.ci>0)return ROAD[o.ci-1].id;if(o.ci!=null&&ROAD[o.ci])return ROAD[o.ci].id;return"etc"}
function rvChFind(id){for(const [g,R] of [["3級",ROAD3],["2級",ROAD2],["1級",ROAD1]]){const c=R.find(x=>x.id===id);if(c)return{g,c}}return null}
function rvChName(id){if(/^exam/.test(id))return`${id.slice(4)}級 模擬試験`;const f=rvChFind(id);return f?`${f.g} 第${f.c.no}章 ${f.c.title}`:"その他"}
/* 単元の記録がない古いカードは、問題文の形から章を推定する */
function rvSig(x){return(x.t||"")+"|"+(x.acct||"")+"|"+String(x.q||x.title||"").replace(/<[^>]+>/g,"").replace(/[\d,.@円個%]+/g,"#").replace(/\s+/g,"")}
function rvSig2(x){return(x.t||"")+"|"+String(x.q||x.title||"").replace(/<[^>]+>/g,"").replace(/[\d,.@円個%]+/g,"#").replace(/\s+/g,"").slice(0,10)}
let _rvIdx=null;
function rvIndex(){if(_rvIdx)return _rvIdx;const A={},B={};
  for(const R of [ROAD3,ROAD2,ROAD1])R.forEach(ch=>ch.lessons.forEach(l=>{for(const lv of [1,2,1,2,3])try{l.make(lv).forEach(st=>{if(st.t==="talk")return;const k=rvSig(st),k2=rvSig2(st);if(!A[k])A[k]=ch.id;if(!B[k2])B[k2]=ch.id})}catch(e){}}));
  return _rvIdx={A,B}}
function rvFixOld(){const r=rdInit();let ch=0;if(!r.rv.some(x=>!x.ch))return;const I=rvIndex();
  r.rv.forEach(x=>{if(x.ch)return;const k=I.A[rvSig(x)]||I.B[rvSig2(x)]||(x.acct&&Object.entries(I.A).find(([s])=>s.startsWith(x.t+"|"+x.acct+"|"))?.[1]);x.ch=k||"etc";ch++});if(ch)saveRec()}
function rvPick(){
  try{rvFixOld()}catch(e){}
  const r=rdInit(),cnt={};r.rv.forEach(x=>{const k=x.ch||"etc";cnt[k]=(cnt[k]||0)+1});
  const order=k=>{if(k==="etc")return 9e3;if(/^exam/.test(k))return 8e3+ +k.slice(4);const f=rvChFind(k);return f?({"3級":0,"2級":1000,"1級":2000}[f.g]+f.c.no):9e3};
  const keys=Object.keys(cnt).sort((a,b)=>order(a)-order(b));
  const m=modal(`<div class="rvpk"><h3>🃏 復習カード</h3><div class="dwarn">まちがえた問題がたまっているよ。単元を選んで復習しよう。<br><small>正解したカードはなくなるよ(1回10問まで)</small></div>
    <button class="rvrow all" data-k=""><b>すべて</b><span>${r.rv.length}枚</span></button>
    ${keys.map(k=>`<button class="rvrow" data-k="${k}"><b>${rvChName(k)}</b><span>${cnt[k]}枚</span></button>`).join("")}
    <button class="big sec" id="rvx">とじる</button></div>`);
  m.querySelectorAll(".rvrow").forEach(b=>b.onclick=()=>{m.remove();rdRun({kind:"rv",ch:b.dataset.k||null})});
  m.querySelector("#rvx").onclick=()=>m.remove();
}
function rdUnlocked(ci,li){/* li=-1 ボス */
  const r=rdInit();
  if(ci>0&&!r.boss[ROAD[ci-1].id]&&!rdReached(ci))return false;
  const ch=ROAD[ci];
  if(li===-1)return ch.lessons.filter(l=>!l.dq).every(l=>r.done[l.id]);
  for(let i=0;i<li;i++)if(!r.done[ch.lessons[i].id])return false;
  return true;
}
function rdStreakTick(){const r=rdInit(),d=new Date().toDateString();if(r.st.d===d)return false;
  const y=new Date(Date.now()-864e5).toDateString();r.st.n=r.st.d===y?r.st.n+1:1;r.st.d=d;r.days=(r.days||[]).filter(x=>Date.now()-new Date(x)<15*864e5);r.days.push(d);return true}

/* ---------- ロード画面 ---------- */
function roadScreen(){
  stopTimer&&stopTimer();stopCpu&&stopCpu();bgmStop();
  const r=rdInit();
  const today=r.st.d===new Date().toDateString();
  const gr=r.grade||"3",g2=gr!=="3";
  let html=`<div class="rdgt">${["3","2","1"].map(g=>`<button class="${gr===g?"on":""}" data-g="${g}">日商${g}級</button>`).join("")}</div>
    <div class="rdh"><div class="rdtt"><b>日商${gr}級ロード</b><small>${gr==="1"?"商業簿記・会計学12章+工業簿記・原価計算4章":gr==="2"?"商業簿記12章+工業簿記4章":"1レッスン2〜3分"}</small></div>
    <div class="rdst ${today?"on":""}">🔥<b>${r.st.n||0}</b><small>日連続</small></div></div>
    ${voteHTML()}${stockHTML()}
    <div class="rdbatt" id="rdbatt">${battHTML()}<small>${batt()>=BATT_MAX?"バッテリー満タン":`次の回復まで ${fmtMS(Math.ceil(battNext()/1000))}`} ・ 3問連続正解で+1</small></div>
    ${srsDue().length?`<button class="rdrv srs" id="rdsrs">⏰ 忘れたころに復習 <b>${srsDue().length}</b>問 <span>今日の分 ›</span></button>`:""}
    ${r.rv.length?`<button class="rdrv" id="rdrv">🃏 復習カード <b>${r.rv.length}</b>枚 <span>単元を選ぶ ›</span></button>`:""}
    <button class="rdrv wk" id="rdwk">📈 苦手分析 <span>見る ›</span></button>
    <button class="rdrv nt" id="rdnt">📝 まちがいノート <b>${(r.notes||[]).length}</b>件 <span>見る ›</span></button>`;
  ROAD.forEach((ch,ci)=>{
    const open=rdUnlocked(ci,0);
    const skip=open&&!r.boss[ch.id]&&rdReached(ci);
    html+=`<div class="rdch ${open?"":"lk"}" style="--cc:${ch.color}"><div class="rdcm">第${ch.no}章 ・ ${ch.month}${skip?` <span class="rdskipb">⏩ 飛び級でとばした章</span>`:""}</div><div class="rdct">${ch.title}</div><div class="rdcs">${ch.story}</div>${!open&&ci>0?`<button class="rdjump" data-c="${ci}">⏩ ここまで飛び級</button>`:""}</div><div class="rdpath">`;
    const offs=[0,-56,40,-20];
    ch.lessons.forEach((l,li)=>{
      const un=rdUnlocked(ci,li),cr=r.done[l.id]||0,cur=un&&!cr;
      html+=`<div class="rdn ${cur?"hasbub":""} ${l.dq?"dqnode":""}" style="transform:translateX(${offs[li%4]}px)">${cur?`<div class="rdbub">ここから!</div>`:""}
        <button class="rdb ${cr?"dn":cur?"cur":un?"op":"lk"}" data-c="${ci}" data-l="${li}" ${un?"":"disabled"} aria-label="${l.name}">${cr?"✓":un?(l.dq?"📜":"★"):"🔒"}</button>
        <small>${l.dq?"📜 ":""}${l.name}</small>${cr?`<div class="rdcr">${"★".repeat(Math.min(cr,5))}${"☆".repeat(5-Math.min(cr,5))}</div>`:""}</div>`;
    });
    const bu=rdUnlocked(ci,-1),bd=r.boss[ch.id];
    const B3=bossTab()&&bossTab()[ch.id],side=ci%2?"l":"r";
    const bch=B3?`<div class="rdbch bc${side} ${bd?"bcdn":bu?"bccur":"bclk"} ${B3.w==="yone"?"bcyone":""}" data-bc="${ci}">${bu&&!bd?`<i class="rdbcx">!</i>`:""}<img src="${bossImg(B3.w,bd?"d":"b")}" alt="${B3.nm}"><span class="rdbcs"></span>${bd?`<div class="rdbcst">★★★</div>`:""}</div>`:"";
    html+=`<div class="rdn boss">${bch}<button class="rdb bs ${bd?"dn":bu?"cur":"lk"}" data-c="${ci}" data-l="-1" ${bu?"":"disabled"} aria-label="ボス戦">${bd?"👑":bu?"⚔️":"🔒"}</button><small>${B3?`${bu||bd?`vs ${B3.t} ${B3.nm}`:"??? のボス"}`:`ボス戦 vs ${BOSSN[ch.id]}`}</small></div></div>`;
  });
  const ex=examRec(gr),EX=EXAMS[gr];
  html+=`<button class="rdexam" id="rdexam"><span>📝</span><div><b>${EX.title}</b><small>${EX.secs.map(x=>x.n===x.name?x.n:x.n+" "+x.name.replace(/\(.*\)/,"")).join("・")} / ${EX.lim/60}分・${EX.pass}点で合格${ex.n?` ・ ベスト${ex.best}点`:""}</small></div><em>›</em></button>
`;
  app.innerHTML=shell("road",html);bindShell();
  app.querySelectorAll(".rdb").forEach(b=>b.onclick=()=>{const ci=+b.dataset.c,li=+b.dataset.l;rdStartModal(ci,li)});
  app.querySelectorAll(".rdbch").forEach(c=>c.onclick=()=>{const b=c.parentElement.querySelector(".rdb.bs");if(b&&!b.disabled)b.click();else{c.classList.remove("bshk");void c.offsetWidth;c.classList.add("bshk");toast("前のレッスンをクリアすると挑戦できるよ")}});
  const rv=$("#rdrv");if(rv)rv.onclick=rvPick;nagApply();
  $("#rdnt").onclick=()=>{se("key","IN");rdNoteScreen("")};
  {const a=$("#rdsrs");if(a)a.onclick=()=>rdRun({kind:"srs"});const w=$("#rdwk");if(w)w.onclick=()=>weakScreen()}
  app.querySelectorAll(".rdjump").forEach(b=>b.onclick=()=>rdJumpModal(+b.dataset.c));
  app.querySelectorAll(".rdgt button").forEach(b=>b.onclick=()=>{r.grade=b.dataset.g;saveRec();se("key","IN");roadScreen()});
  const exb=$("#rdexam");if(exb)exb.onclick=()=>{const m=modal(`<div class="rdmh">📝 ${EX.title}</div><div class="rdmt">制限時間 ${EX.lim/60}分</div><div class="rdmd">${EX.desc}<br>途中で答えは表示されません。${EX.pass}点以上で合格!</div><button class="big gold" id="rgo">試験開始</button><button class="big sec" id="rno">やめる</button>`);
    m.querySelector("#rgo").onclick=()=>{m.remove();rdRun({kind:"exam",gr})};m.querySelector("#rno").onclick=()=>m.remove()};
  window.scrollTo(0,0);
}
const JUMP_N=10,JUMP_MISS=2;
function rdJumpModal(ci){
  const ch=ROAD[ci],pv=ROAD[ci-1];
  const m=modal(`<div class="rdmh">⏩ 飛び級テスト</div><div class="rdmt">第${ch.no}章「${ch.title}」へ</div>
    <div class="rdmd">第${pv.no}章「${pv.title}」の確認テストを受けよう。<br><b>${JUMP_N}問中 ${JUMP_N-JUMP_MISS}問以上</b>正解(ミス${JUMP_MISS}回まで)で合格。<br>合格すると第${ch.no}章までがすべて解放されるよ。</div>
    <button class="big gold" id="rgo">テストを受ける</button><button class="big sec" id="rno">やめる</button>`);
  m.querySelector("#rgo").onclick=()=>{m.remove();rdRun({kind:"jump",ci})};m.querySelector("#rno").onclick=()=>m.remove();
}
function rdStartModal(ci,li){
  const ch=ROAD[ci],r=rdInit();
  if(li===-1){
    const m=modal(`<div class="rdmh">⚔️ ボス戦</div><div class="rdmt">vs ${bossTab()&&bossTab()[ch.id]?`${bossTab()[ch.id].t} ${bossTab()[ch.id].nm}`:BOSSN[ch.id]}</div><div class="rdmd">第${ch.no}章の問題が8問。ハートは3つ。<br>正解するたびにボスにダメージ!</div><button class="big gold" id="rgo">挑戦する</button><button class="big sec" id="rno">やめる</button>`);
    m.querySelector("#rgo").onclick=()=>{m.remove();rdRun({kind:"boss",ci})};m.querySelector("#rno").onclick=()=>m.remove();return;
  }
  const l=ch.lessons[li],cr=r.done[l.id]||0;
  if(l.dq){const sv=REC.dmSave&&REC.dmSave.lid===l.id?REC.dmSave:null;
    const m=modal(`<div class="rdmh">📜 大問チャレンジ</div><div class="rdmt">${l.sub}</div><div class="rdcr big">${"★".repeat(Math.min(cr,5))}${"☆".repeat(5-Math.min(cr,5))}</div><div class="rdmd">本番形式の大問を、<b>解く順番どおり</b>に8ステップで解こう。目安10分。<br>途中でやめても続きから再開できるよ。数字は毎回変わるよ。</div>${sv?`<button class="big gold" id="rres">続きから(${sv.i+1}/${sv.n||"?"})</button>`:""}<button class="big ${sv?"sec":""}" id="rgo">${sv?"新しい問題で最初から":cr?"もう一度":"スタート"}</button><button class="big sec" id="rno">やめる</button>`);
    const rr=m.querySelector("#rres");if(rr)rr.onclick=()=>{m.remove();rdRun({kind:"lesson",ci,li,resume:1})};
    m.querySelector("#rgo").onclick=()=>{m.remove();rdRun({kind:"lesson",ci,li})};m.querySelector("#rno").onclick=()=>m.remove();return}
  const m=modal(`<div class="rdmh">第${ch.no}章 レッスン${li+1}</div><div class="rdmt">${l.name}</div>
    <div class="rdcr big">${"★".repeat(Math.min(cr,5))}${"☆".repeat(5-Math.min(cr,5))}</div>
    <div class="rdmd">${cr>=2?"王冠2以上:数字に端数が出てくるよ":cr?"もう一度やると王冠アップ!":"はじめてのレッスン"}</div>
    <button class="big" id="rgo">${cr?"もう一度":"スタート"}</button><button class="big sec" id="rno">やめる</button>`);
  m.querySelector("#rgo").onclick=()=>{m.remove();rdRun({kind:"lesson",ci,li})};m.querySelector("#rno").onclick=()=>m.remove();
}

/* ---------- レッスン実行 ---------- */
let RD=null;
function rdRun(o){
  audioInit();const r=rdInit();let steps=[],title="",hp=5;
  if(o.kind==="lesson"&&batt()<=0){battModal(()=>rdRun(o));return}
  if(o.kind==="lesson"){hp=batt();const l=ROAD[o.ci].lessons[o.li];if(l.dq){const sv=REC.dmSave;o.dqP=o.resume&&sv&&sv.lid===l.id?sv.P:l.gen(Math.min(r.done[l.id]||0,4));steps=l.make(0,o.dqP).map(s=>(s.lid=l.id,s))}else steps=l.make(Math.min(r.done[l.id]||0,4)).map(s=>(s.lid=l.id,s));title=l.name;
    const ch=ROAD[o.ci],sc=(ROAD===ROAD2&&STORY2[ch.id])||(ROAD===ROAD1&&STORY1[ch.id]);r.story=r.story||{};if(sc&&o.li===0&&!r.story[ch.id]){r.story[ch.id]=1;saveRec();steps.unshift(TALK(sc,null))}}
  else if(o.kind==="boss"){const ch=ROAD[o.ci];let pool=[];ch.lessons.filter(l=>!l.dq).forEach(l=>pool=pool.concat(l.make(2).filter(s=>s.t!=="talk").map(s=>(s.lid=l.id,s))));steps=rshuf(pool).slice(0,8);title="ボス戦";hp=3}
  else if(o.kind==="exam"){o.gr=o.gr||r.grade||"3";steps=examSteps(o.gr);title=EXAMS[o.gr].title;hp=999}
  else if(o.kind==="jump"){const pv=ROAD[o.ci-1];let pool=[];for(let k=0;k<4&&pool.length<JUMP_N*2;k++)pv.lessons.filter(l=>!l.dq).forEach(l=>pool=pool.concat(l.make(k?2:1).filter(s=>s.t!=="talk").map(s=>(s.lid=l.id,s))));
    {const seen=new Set();pool=rshuf(pool).filter(s=>{const key=s.t+(s.acct||"")+String(s.q).replace(/[\d,]/g,"");if(seen.has(key)&&pool.length>JUMP_N)return false;seen.add(key);return true})}
    if(pool.length<JUMP_N){let extra=[];for(let k=0;k<3;k++)pv.lessons.filter(l=>!l.dq).forEach(l=>extra=extra.concat(l.make(2).filter(s=>s.t!=="talk")));const have=new Set(pool.map(s=>s.q));const fresh=rshuf(extra).filter(s=>!have.has(s.q)),dup=rshuf(extra).filter(s=>have.has(s.q));pool=pool.concat(fresh,dup)}
    steps=rshuf(pool).slice(0,JUMP_N);title="飛び級テスト";hp=JUMP_MISS+1}
  else if(o.kind==="nt"){const N=rdNotes();steps=(o.ids||[]).map(id=>N.find(n=>n.id===id)).filter(Boolean).map(n=>JSON.parse(JSON.stringify(n.s)));title="まちがいノート";if(!steps.length)return}
  else if(o.kind==="tut"){steps=tutRoadSteps();title="チュートリアル";hp=99}
  else if(o.kind==="srs"){steps=srsDue().sort((a,b)=>a.due-b.due).slice(0,10).map(x=>{const c=JSON.parse(JSON.stringify(x.s));c._srs=x.k;return c});title="忘れたころに復習";if(!steps.length)return}
  else if(o.steps){steps=o.steps;title=o.title||"練習"}
  else{const pool=o.ch?r.rv.filter(x=>(x.ch||"etc")===o.ch):r.rv;steps=pool.slice(0,10).map(x=>JSON.parse(JSON.stringify(x)));title=o.ch?`復習:${rvChName(o.ch)}`:"復習";if(!steps.length)return}
  if(o.kind!=="exam"&&o.kind!=="tut")steps=steps.flatMap(rdTblSplit);
  RD={o,steps,i:0,hp,hp0:hp,ok:0,ng:0,title,t0:Date.now(),retry:[],total:steps.filter(s=>s.t!=="talk").length,cleared:[],combo:0,useBatt:o.kind==="lesson",earnBatt:o.kind==="rv"||o.kind==="nt"||o.kind==="srs"};
  if(o.dqP){RD.useBatt=false;RD.hp=RD.hp0=99;if(o.resume&&REC.dmSave)RD.i=Math.max(0,Math.min(REC.dmSave.i,steps.length-1));REC.dmSave={lid:ROAD[o.ci].lessons[o.li].id,P:o.dqP,i:RD.i,n:steps.length};saveRec()}
  const old=$("#rdov");if(old)old.remove();const ov=document.createElement("div");ov.className="rd";ov.id="rdov";document.body.appendChild(ov);
  if(o.kind==="exam"){const E=EXAMS[o.gr];RD.exam={t0:Date.now(),lim:E.lim,gr:o.gr,got:Object.fromEntries(E.secs.map((_,i)=>[i+1,0]))};RD.tick=setInterval(()=>{const el=$("#rdtime");if(!RD||!RD.exam){return}const left=RD.exam.lim-Math.floor((Date.now()-RD.exam.t0)/1000);if(el)el.textContent=fmtMS(left);if(left<=0)rdExamEnd(true)},500)}
  if((o.kind==="boss"||o.kind==="jump")&&boss3())bossIntro(rdRender);else rdRender();
}
function fmtMS(t){t=Math.max(0,t);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}
function rdClose(){if(RD&&RD.rtick)clearInterval(RD.rtick);const db=$("#drawbtn");if(db)db.remove();if(RD&&RD.tick)clearInterval(RD.tick);const xp=$("#rdxp");if(xp)xp.remove();const ov=$("#rdov");if(ov)ov.remove();RD=null;roadScreen()}

/* ================= 3級ボキロードのボス(キャラクター) =================
   b:ふだん h:ダメージ t:あおり d:たおされた v:勝った */
const BFACE={pon:{b:"ikari",h:"bikkuri",t:"takuramu",d:"naki",v:"egao"},robo:{b:"doya",h:"error",t:"doya",d:"ochikomi",v:"seikai"},
  niya:{b:"nichaa",h:"aseri",t:"www",d:"naki",v:"kusa"},luna:{b:"jito",h:"odoroki",t:"dokuzetsu",d:"taoreru",v:"akire"},
  gou:{b:"nekketsu",h:"bikkuri",t:"katsu",d:"naki",v:"doya"},yone:{b:"nikkori2",h:"bikkuri",t:"yorokobi",d:"manzoku",v:"okashi2"}};
const BOSS3={
 c1:{w:"pon",t:"開業の壁",in:"このあたりで店を開くなら、まずオイラの問題を解いてみな!",hit:["ぐぬぬ…やるな!","うわっ、正解かよ!"],ng:["へっへーん、まだまだだな!","それじゃ開業できないぞ〜"],d:"ま、まいった…開業おめでとう!",v:"出直してきな!"},
 c2:{w:"robo",t:"金庫番",in:"ピピッ。金庫ニ近ヅク者ハ、現金ノ仕訳デ認証シテクダサイ。",hit:["ERROR…認証サレマシタ…","ピ…ピピッ!?"],ng:["認証失敗。ザンネンデシタ","ソノ現金、合ッテマセン"],d:"金庫…開放シマス…ガクッ",v:"アクセス拒否。マタノオ越シヲ"},
 c3:{w:"niya",t:"仕入先の番頭",in:"仕入れたいならオレを通せよw 掛けの仕訳、わかってんの?",hit:["は?まぐれだろ","ちょ、待てって!"],ng:["買掛金どこいったwww","エアプ乙wwww"],d:"…チッ、今回は仕入れさせてやるよ",v:"はい論破www 出直してこい"},
 c4:{w:"luna",t:"取り立て屋",in:"…売掛金、回収しにきた。めんどくさいから、早く終わらせて。",hit:["…へぇ","…ちょっと、びっくりした"],ng:["…はぁ。ちがう","…それで回収できると思ってる?"],d:"…負けた。もう寝る",v:"…取り立て完了。おつかれ"},
 c5:{w:"robo",t:"手形の番人",in:"手形ノ受取ト支払、混同スル者ハ通シマセン。",hit:["ピピッ!?想定外デス","計算…合ッテイマス…"],ng:["受取手形ト支払手形、逆デス","エラー。ヤリナオシ"],d:"手形…決済…完了…プシュー",v:"不渡リ、デスネ"},
 c6:{w:"gou",t:"減価償却の鬼コーチ",in:"建物も筋肉も、毎年少しずつ衰える!それが減価償却だ!ついてこい!",hit:["いいぞ!その調子だ!","ぐおっ…効いたぜ!"],ng:["ドンマイ!もう1セットだ!","計算が甘い!腕立て10回!"],d:"見事だ…!オレの完敗だ!",v:"まだまだ鍛え直しだな!"},
 c7:{w:"niya",t:"税の門番",in:"税金の仕訳とか、どうせわかんねーだろw",hit:["うっ…なんでわかるんだよ","は?ズルしてね?"],ng:["租税公課どこwww","税金払えてなくて草"],d:"…くそ、通っていいよ",v:"脱税乙www"},
 c8:{w:"luna",t:"うるさい株主",in:"…株主として言わせて。資本金の仕訳、ちゃんとできる?",hit:["…まあまあね","…ふーん、悪くない"],ng:["…株主総会で問題にする","…見てられない"],d:"…合格。配当、期待してる",v:"…解任ね"},
 c9:{w:"pon",t:"伝票の山",in:"見ろ、この伝票の山!全部さばけるかな?",hit:["おおっ、どんどん減ってく!","はやい!?"],ng:["あーあ、伝票が増えちゃった","そこ、起票ミスだぞ"],d:"伝票の山が…きれいになった…",v:"山に埋もれちまえ!"},
 c10:{w:"gou",t:"決算の大魔王",in:"ここまでの全部をぶつけてこい!決算は総力戦だ!!",hit:["ぐはっ!いい一撃だ!","やるじゃないか!!"],ng:["気合いが足りん!","決算は待ってくれないぞ!"],d:"最高の決算だった…!感動した!!",v:"決算やり直しだ!"},
 c11:{w:"niya",t:"小口の小鬼",in:"小口現金ちょろまかしてもバレねーよなw",hit:["げっ、バレた","細かすぎだろお前"],ng:["補給の仕訳ミスってて草","雑費どこいったwww"],d:"…わかったよ、全部返すよ",v:"ちょろまかし成功www"},
 c12:{w:"robo",t:"貸倒れゾンビ",in:"カシ…ダオレ…ウリカケキン…カエセ…",hit:["グ…グギギ…","ピ…ガガッ"],ng:["貸倒引当金…足リナイ…","ゾンビ…増殖…"],d:"引当…十分…成仏…シマス",v:"アナタモ…貸倒レ…"},
 c13:{w:"luna",t:"在庫の迷宮",in:"…しいくりくりしの迷宮へようこそ。迷子になっても知らない。",hit:["…出口、見つけた?","…やるじゃん"],ng:["…売上原価、ずれてる","…迷子"],d:"…抜けたんだ。すごいね",v:"…一生ここで棚卸ししてて"},
 c14:{w:"yone",t:"ラスボス",in:"ふふ…よくここまで来たねぇ。さあ、精算表をおばあちゃんに見せてごらん。手加減はしないよ",hit:["あらまぁ、やるじゃないか","ふふ、少しは成長したねぇ"],ng:["あらあら、まだまだだねぇ","ふふ…お茶でも飲んで落ち着きな"],d:"…ふふ、合格だよ。もう、あんたに教えることは何もないねぇ",v:"ふふ、また来なさい。おばあちゃんはいつでも待ってるよ"}};
Object.entries(BOSS3).forEach(([k,b])=>{b.nm=b.w==="yone"?"ヨネばあちゃん":CAST[b.w].n});

/* ================= 2級ストーリー:よね屋 乗っ取り騒動編 ================= */
/* 仮の顔絵(本物の絵が届いたら AVS の同じ名前に差し替え) */
const NEWCH={
  gonzo:{n:"権蔵爺ちゃん",col:"#8a6a2a",e:"👴",acc:"🎩"},doza:{n:"ドーザ",col:"#d98a2b",e:"👷",acc:"🔨"},ren:{n:"借島レン",col:"#3d7fd1",e:"😎",acc:"🔑"},
  sonae:{n:"備ソナエ",col:"#5f9e6a",e:"😟",acc:"🎒"},rate:{n:"ミスター・レート",col:"#1f9e6e",e:"🤑",acc:"💱"},zure:{n:"ズレ丸",col:"#3a3a52",e:"🥷",acc:"📜"},
  kabu:{n:"秘書カブ子",col:"#6a5acd",e:"👩‍💼",acc:"📊"},anzu:{n:"アンズ",col:"#e86f8e",e:"😆",acc:"🛍️"},ura:{n:"ウラ",col:"#7a2a3a",e:"🙂",acc:"🎭"},
  vul:{n:"ヴァルチャー",col:"#2b2b33",e:"🦅",acc:"💼"}};
const NEWFACE={tsujo:"",main:"",bikkuri:"💦",doya:"✨",naki:"😭",katsu:"👑",ikari:"💢",nikkori:"🎵"};
(function(){const svg=(c,badge)=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><radialGradient id="g" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs><circle cx="64" cy="64" r="61" fill="${c.col}"/><circle cx="64" cy="64" r="61" fill="url(#g)"/><circle cx="64" cy="64" r="59" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><text x="64" y="86" font-size="64" text-anchor="middle">${c.e}</text><text x="26" y="40" font-size="26" text-anchor="middle">${c.acc}</text>${badge?`<text x="100" y="116" font-size="34" text-anchor="middle">${badge}</text>`:""}</svg>`);
  window.newChAv=()=>{for(const k in NEWCH){const c=NEWCH[k];for(const f in NEWFACE)if(!AVS[k+"_"+f])AVS[k+"_"+f]=[c.n,svg(c,NEWFACE[f])]}};
  for(const k in NEWCH){const c=NEWCH[k];CAST[k]={n:c.n,col:c.col,set:k,face:"tsujo"};BFACE[k]={b:"tsujo",h:"bikkuri",t:"doya",d:"naki",v:"katsu"}}
  Object.assign(BAB,{gonzo:{f:140,d:.11,w:"triangle",vib:.05,dec:.1},doza:{f:125,d:.085,w:"sawtooth",vib:.02,dec:.05,g:.55},ren:{f:330,d:.068,w:"square",dec:.08},
    sonae:{f:430,d:.09,w:"sine",vib:.06,dec:.05,g:2.2},rate:{f:390,d:.055,w:"square",jit:.16,dec:-.04},zure:{f:200,d:.1,w:"triangle",mono:1},
    kabu:{f:370,d:.08,w:"sine",mono:1,g:2.2},vul:{f:170,d:.075,w:"sawtooth",dec:-.05,jit:.06,g:.6},anzu:{f:520,d:.06,w:"triangle",jit:.12,dec:-.06},ura:{f:250,d:.08,w:"square",jit:.22}});
})();
const BOSS2={
 k1:{w:"pon",t:"お祝い試合",in:"株式会社おめでとうだポン!記念に、オイラと腕試しだポン!",hit:["やるポン!","さすが経理部長だポン"],ng:["まだまだだポン〜","株式会社の名が泣くポン"],d:"負けたポン…でも、なんだか胸さわぎがするポン",v:"出直すポン!"},
 k2:{w:"robo",t:"銀行の照合マシン",in:"銀行残高ト帳簿残高、一致シマセン。原因ヲ特定シテクダサイ。",hit:["原因…判明…","ピピッ、一致"],ng:["不一致。再計算ヲ","未取付小切手ヲ確認シテクダサイ"],d:"残高…一致シマシタ…プシュー",v:"照合失敗デス"},
 k3:{w:"luna",t:"株の情報屋",in:"…よね屋の株、誰かが買い集めてる。教えてほしかったら、勝って。",hit:["…へぇ","…ちょっと見直した"],ng:["…売買目的と満期保有、ちがうよ","…情報はあげない"],d:"…買い集めてるの、ゴンゾウ・ホールディングス。気をつけて",v:"…出直して"},
 k4:{w:"doza",t:"解体屋",in:"ゴンゾウ・ホールディングスの解体屋ドーザだぜ!よね屋の古い倉庫、ぶっ壊しに来た!",hit:["ぐおっ!?","やるじゃねぇか!"],ng:["その機械、帳簿の価値なんか残ってねぇぜ!","除却損だぜ、ガハハ!"],d:"減価償却…ちゃんと計算してたのか…",v:"更地にしてやったぜ!"},
 k5:{w:"ren",t:"リースの貴公子",in:"どーも、借島レン。持つなんてダサくない?よね屋の車、全部うちのリースにしてあげるよ",hit:["…は?やるじゃん","ちょ、マジ?"],ng:["ファイナンスとオペレーティング、見分けつく?","それ、資産に計上しちゃう?ダサ"],d:"…このサングラスも、返却期限だわ",v:"レンタル延長〜♪"},
 k6:{w:"sonae",t:"心配性の幹部",in:"あ、あの…よね屋さんの将来が心配で…引当金、ぜんぜん足りてない気がして…",hit:["ひゃっ…!","す、すごい…"],ng:["も、もしもの時は…どうするんですか…?","引当金、足りません…!"],d:"…あなたなら、将来も大丈夫そうね",v:"ご、ごめんなさい…勝っちゃいました…"},
 k7:{w:"rate",t:"為替トレーダー",in:"Hello!ミスター・レートだヨ。ドルで仕入れたら、円で払うとき大損するかもネ!",hit:["Oh!?","ナイスレート!"],ng:["Rate is everything, ボーイ!","そのレート、取引日のじゃないネ!"],d:"Oh no…為替差損ネ…",v:"為替差益、いただきマス!"},
 k8:{w:"zure",t:"影の調整役",in:"…拙者、ズレ丸。会計と税務のすき間に潜む者でござる。",hit:["…見事でござる","くっ…"],ng:["その一時差異、見逃したでござるな?","繰延税金資産、ずれておるぞ"],d:"…調整、完了でござる。見事",v:"未熟でござる"},
 k9:{w:"kabu",t:"権蔵の秘書",in:"株主総会を始めます。議題は、代表取締役ヨネの解任です。",hit:["…想定外です","計算を修正します"],ng:["議決権は、数字がすべてです","その準備金、計算が違います"],d:"…計算上、あなたの勝ちです。社長に報告します",v:"解任、可決です"},
 k10:{w:"anzu",t:"抱き合わせの売り子",in:"いまなら保守サービスもお付けしてぇ〜!よね屋のお客さん、ぜーんぶうちで抱き合わせ!",hit:["えーっ!?","バラされたぁ!"],ng:["売上はぜんぶ一括でいいよね〜?","履行義務、まとめちゃお♪"],d:"バラ売りでも、ちゃんと売れるんだね…",v:"お買い上げありがとうございまーす!"},
 k11:{w:"ura",t:"二重帳簿のスパイ",in:"はじめまして!まじめな新人のウラです。…ククッ、支店の帳簿は、もう俺のもんだ",hit:["ちっ…","表の顔がもたねぇ…"],ng:["未達取引、見落としてるぜ?","本店と支店、合わないなぁ〜"],d:"…合っちまった。本店と支店が",v:"二重帳簿の勝ちだ"},
 k12:{w:"gonzo",t:"ラスボス",in:"幹部をすべて倒したか。…ならばワシが相手だ。連結決算で、格の違いを見せてやろう",hit:["ほう…やるではないか","ぬうっ…!"],ng:["甘い!それでは連結できん","非支配株主持分を忘れたか"],d:"…負けたよ。ヨネ、いい弟子を持ったな",v:"この店、ワシがもらう"},
 k13:{w:"robo",t:"工場ロボ",in:"工場モード起動。材料費・労務費・経費ヲ、正シク分ケテクダサイ。",hit:["分類…完了","ピピッ"],ng:["ソレハ製造間接費デス","賃率ガ違イマス"],d:"製造…完了シマシタ",v:"不良品デス"},
 k14:{w:"gou",t:"部門長",in:"部門の費用は筋肉と同じ!ちゃんと配ってこそ育つんだ!",hit:["いいぞ!","効いたぜ!"],ng:["配賦が甘い!","補助部門を忘れるな!"],d:"見事な配賦だ…!",v:"もう1セットだ!"},
 k15:{w:"niya",t:"量産ライン長",in:"大量生産とかチョロいっしょw 仕掛品の計算、ミスってくれよな",hit:["は?合ってんの?","ちょ、早すぎ"],ng:["完成品換算量ちがくて草","平均法と先入先出法、逆www"],d:"…ラインはお前に任せるわ",v:"不良在庫乙www"},
 k16:{w:"gonzo",t:"師匠の最終試験",in:"最後の試験だ。標準と実際の差、すべて説明してみせろ。手加減はせんぞ",hit:["うむ","…成長したな"],ng:["その差異、どこから来た?","損益分岐点を言ってみろ"],d:"…合格だ。もうワシが教えることはない。ヨネ、お前の店は安泰だな",v:"まだまだだ。出直してこい"}};
Object.entries(BOSS2).forEach(([k,b])=>{b.nm=b.w==="yone"?"ヨネばあちゃん":CAST[b.w].n});
const STORY2={
 k1:[["tencho","今日から、よね屋は<b>株式会社</b>だよ!あんたは今日から経理部長だ。","nikkori"],["pon","社長就任おめでとうだポン!","egao"],["niya","株式会社(笑)とか草w","nichaa"],["tencho","…ふふ。ただ、ちょっと気になる噂があってねぇ。","konwaku"]],
 k2:[["tencho","銀行の残高と帳簿が合わない…?最近、妙なことが続くねぇ。","konwaku"],["robo","調査シマス。銀行勘定調整表ヲ作成シテクダサイ。","tsujo"]],
 k3:[["robo","報告。よね屋ノ株ヲ、謎ノ人物ガ買イ集メテイマス。","tsujo"],["tencho","…まさか、あの人かい。","bikkuri"]],
 k4:[["doza","ゴンゾウ・ホールディングスの解体屋ドーザだぜ!よね屋の古い倉庫、ぶっ壊しに来た!","doya"],["tencho","<b>権蔵</b>…やっぱりあの人の仕業だったんだね。","konwaku"],["me","権蔵って誰?"],["tencho","若いころの…ライバルさ。<b>帳簿の鬼</b>と呼ばれた男だよ。おばあちゃん、一度も勝てなかった。","tsujo"]],
 k5:[["ren","どーも、借島レン。持つなんてダサくない?よね屋の配達車、全部うちのリースに替えてあげるよ。","doya"],["tencho","リースは借りても資産になることがあるんだよ。だまされるんじゃないよ。","tsujo"]],
 k6:[["sonae","あ、あの…備ソナエです…よね屋さんの将来が心配で…","bikkuri"],["tencho","おや、ソナエちゃんじゃないか。あんた、権蔵のところに…","bikkuri"],["sonae","ご、ごめんなさい…","naki"]],
 k7:[["rate","Hello!ミスター・レートだヨ。ドルで仕入れたら、円で払うとき大損するかもネ!","doya"],["pon","あの人、昔うちの駄菓子をよく買ってたポン…","konwaku"]],
 k8:[["zure","…拙者、ズレ丸。会計と税務のすき間に潜む者でござる。","tsujo"],["tencho","権蔵の一番弟子だね。気をつけな。あの子は強いよ。","ikari"]],
 k9:[["kabu","株主総会を始めます。議題は、<b>代表取締役ヨネの解任</b>です。","tsujo"],["gonzo","久しぶりだな、ヨネ。この店、ワシがもらう。","doya"],["tencho","…権蔵。あんた、まだあのときのことを…","konwaku"],["tencho","…あんたに任せたよ。よね屋を、守っておくれ。","tsujo"]],
 k10:[["anzu","いまなら保守サービスもお付けしてぇ〜!よね屋のお客さん、ぜーんぶうちで抱き合わせ!","doya"],["me","商品とサービス、売上はいつ計上するんだっけ…"]],
 k11:[["tencho","となり町に支店を出すよ。…ただ、支店に怪しい新人が入ったって噂でねぇ。","konwaku"],["ura","はじめまして!まじめな新人のウラです。(ニヤリ)","doya"]],
 k12:[["gonzo","幹部をすべて倒したか。…ならばワシが相手だ。","ikari"],["tencho","ポン吉商店と一緒に、<b>よね屋グループ</b>で勝負だよ!","nikkori"],["pon","子会社として全力で戦うポン!","egao"],["gonzo","連結決算で、格の違いを見せてやろう。","doya"]],
 k13:[["gonzo","…負けたよ。ヨネ、いい弟子を持ったな。","nikkori"],["tencho","ふふ。あんたも昔は、いい先輩だったよ。","nikkori"],["gonzo","ついてこい。ワシの<b>工場</b>を見せてやる。工業簿記は、商業簿記より厳しいぞ。","tsujo"]],
 k14:[["gonzo","注文ごとに原価を出せ。部門の費用も、きっちり分けろ。","tsujo"]],
 k15:[["gonzo","大量生産こそ工場の真髄だ。月末の<b>仕掛品</b>を見落とすなよ。","tsujo"]],
 k16:[["gonzo","最後の試験だ。標準と実際の差、すべて説明してみせろ。","ikari"],["tencho","ふふ、あの権蔵が師匠ねぇ…","nikkori"]]};
const STORY2_TXT={k1:"よね屋は株式会社になった!…でも、ヨネばあちゃんはどこか元気がない。",k2:"銀行の残高と帳簿が合わない。最近、よね屋に妙なことが続く…",k3:"謎の人物が、よね屋の株を買い集めているらしい。",
 k4:"ゴンゾウ・ホールディングスの刺客、解体屋ドーザが倉庫を狙ってきた!",k5:"リースの貴公子・借島レンが、よね屋の車を乗っ取りに来た。",k6:"心配性の幹部・備ソナエ。将来の備えで勝負!",
 k7:"為替トレーダー、ミスター・レート登場。ドルの取引でゆさぶってくる!",k8:"権蔵の一番弟子、影の調整役ズレ丸。会計と税のズレを突いてくる。",k9:"株主総会。ついに権蔵が姿を見せ、ヨネの解任を求めてきた!",
 k10:"抱き合わせの売り子アンズが、よね屋の客をうばいに来た。",k11:"支店に、二重帳簿のスパイ・ウラがまぎれこんだ!",k12:"よね屋グループで、権蔵本人と最終決戦!",
 k13:"負けを認めた権蔵が、自分の工場で工業簿記を教えてくれることに。",k14:"注文ごとの原価計算と、部門の費用の分け方。権蔵の特訓!",k15:"大量生産の原価計算。月末の仕掛品に注意!",k16:"師匠・権蔵の最終試験。標準原価とCVPで勝負!"};
ROAD2.forEach(ch=>{if(STORY2_TXT[ch.id])ch.story=STORY2_TXT[ch.id]});
/* 議決権メーター(2級):第4〜11章のボスで+2%、第12章で+6% */
function voteRate(){const r=rdInit();let v=34;ROAD2.forEach(ch=>{const n=+ch.id.slice(1);if(r.boss[ch.id]){if(n>=4&&n<=11)v+=2;if(n===12)v+=6}});return v}
function voteHTML(){if(ROAD!==ROAD2)return"";const v=voteRate(),won=v>=51;
  return`<div class="vote ${won?"won":""}"><div class="vth"><b>${won?"🏆 株主総会 勝利!":"🗳 よね屋の議決権"}</b><span>${v}%</span></div><div class="vtb"><i style="width:${Math.min(100,v)}%"></i><em style="left:51%"></em></div>
    <small>${won?"権蔵爺ちゃんに勝った!今は権蔵の工場で修行中":"51%をこえれば、権蔵爺ちゃんから店を守れる。ボスを倒して議決権を取りもどそう"}</small></div>`}

/* ================= 1級ストーリー:上場とハゲタカ編 ================= */
const BOSS1={
 j1:{w:"kabu",t:"上場審査官",in:"本日から上場審査を担当します、カブ子です。…以前とは立場が違いますので、よろしく。",hit:["…合格水準です","想定どおりです"],ng:["履行義務の識別が甘いです","変動対価、見積もりましたか?"],d:"…収益認識、問題ありません。次の審査へどうぞ",v:"審査、差し戻しです"},
 j2:{w:"luna",t:"金融商品の情報屋",in:"…デリバティブとか、ヘッジとか。めんどくさいけど、教えてあげる。勝てたらね。",hit:["…やるじゃん","…へぇ"],ng:["…時価と償却原価、混ざってる","…ヘッジ会計、知らないの?"],d:"…合格。ちょっと、すごいかも",v:"…出直して"},
 j3:{w:"sonae",t:"在庫の守り人",in:"た、棚卸資産の評価…低価法、ちゃんとできますか…?心配で…",hit:["ひゃっ…正解…","す、すごいです…"],ng:["正味売却価額、まちがってます…","評価損、足りません…!"],d:"在庫の未来も…安心ですね",v:"ご、ごめんなさい、勝っちゃいました"},
 j4:{w:"doza",t:"減損の破壊王",in:"使えねぇ資産はブッ壊して減損だぜ!回収可能価額、わかってんのか!?",hit:["ぐおっ!","やるじゃねぇか!"],ng:["使用価値と正味売却価額、高い方だぜ!","減損損失が足りねぇ!"],d:"…きっちり減損できてやがる",v:"資産ごと更地だぜ!"},
 j5:{w:"ren",t:"リース会計の貴公子",in:"借手も貸手も、セール・アンド・リースバックも。ついてこれる?",hit:["…マジか","ちょ、上手くない?"],ng:["利息相当額、ちがうって","リース期間、数え直しな"],d:"…完敗。サングラス外すわ",v:"リース延長〜♪"},
 j6:{w:"gou",t:"退職給付の鬼コーチ",in:"退職給付は長期戦だ!数理計算上の差異まで、走り抜けろ!",hit:["いいぞ!","効いたぜ!"],ng:["勤務費用と利息費用を忘れるな!","期待運用収益は引くんだ!"],d:"最後まで走りきったな…!",v:"もう1周だ!"},
 j7:{w:"rate",t:"為替トレーダー(本気)",in:"Hello again!今度は在外子会社の換算だヨ。為替換算調整勘定、わかるカナ?",hit:["Oh!?","Nice rate!"],ng:["B/SとP/L、レートが違うネ!","換算差額はどこへ行くカナ?"],d:"Perfect…もう教えることはないネ",v:"為替差益、いただきマス!"},
 j8:{w:"zure",t:"影の調整役(真)",in:"…将来減算一時差異、回収可能性、繰延税金の取り崩し。拙者のすべてで参る。",hit:["…見事","くっ…"],ng:["回収可能性を見落としたでござる","税率変更、忘れたでござるな"],d:"…もはや拙者を超えたでござる",v:"まだ未熟でござる"},
 j9:{w:"ura",t:"自己株式の仕掛け人",in:"自己株式に新株予約権…純資産の裏の裏まで見抜けるかな?ククッ",hit:["ちっ…","読まれた…"],ng:["自己株式処分差益の行き先、ちがうぜ?","ストック・オプション、計上漏れ〜"],d:"…表も裏も、きれいに合っちまった",v:"純資産、いただきだ"},
 j10:{w:"anzu",t:"社債の売り子",in:"社債いかがですかぁ〜!償却原価法と買入償還、セットでお得ですよ!",hit:["えーっ!?","バレたぁ!"],ng:["社債発行費、まとめちゃお♪","償還損益、逆ですよ〜?"],d:"ちゃんと計算する人には売れないなぁ…",v:"お買い上げありがとうございまーす!"},
 j11:{w:"vul",t:"ハゲタカファンドCEO",in:"ヴァルチャー・キャピタルのCEOだ。上場したばかりのよね屋…いい獲物だ。TOBを宣言する。",hit:["…ほう","計算が速いな"],ng:["のれんの計算が甘い","取得原価の配分を誤ったな"],d:"…今回は退こう。だが、次は連結で叩き潰す",v:"よね屋はいただいた"},
 j12:{w:"vul",t:"TOB最終決戦",in:"連結の応用だ。持分法も段階取得も、すべて見せてもらおうか。",hit:["ぐっ…","まさか…"],ng:["持分法の投資損益を忘れたか","段階取得の差益が抜けている"],d:"…よね屋の防衛、成功だ。見事な連結だった",v:"TOB、成立だ"},
 j13:{w:"robo",t:"新工場ロボ",in:"新工場、稼働開始。費目別計算ノ応用、確認シマス。",hit:["計算…一致","ピピッ"],ng:["予定価格ト実際価格ノ差異デス","材料副費ガ抜ケテイマス"],d:"新工場…正常稼働",v:"ライン停止デス"},
 j14:{w:"niya",t:"量産ライン長(本気)",in:"工程別に連産品に仕損に減損…全部まとめてかかってこいよw",hit:["は?マジで合ってんの?","ちょ、強くね?"],ng:["正常仕損の負担、ちがくて草","連産品の按分、ミスってるw"],d:"…お前、工場長やれよ",v:"不良在庫乙www"},
 j15:{w:"gonzo",t:"顧問の特訓",in:"標準原価の応用だ。差異をすべて、原因まで説明してみせろ。",hit:["うむ","…やるな"],ng:["配合差異と歩留差異を分けろ","能率差異を見落としたな"],d:"…合格だ。ワシも、もう引退だな",v:"出直してこい"},
 j16:{w:"yone",t:"真のラスボス",in:"ふふ…ここまで来たかい。上場も、ハゲタカも、工場も、全部乗り越えて。…最後は、おばあちゃんが相手だよ。",hit:["あらまぁ…","ふふ、本当に強くなったねぇ"],ng:["まだまだだねぇ","経営判断は、甘くないよ"],d:"…あんたにこの店を任せられて、おばあちゃん幸せだよ。ありがとうね",v:"ふふ、また挑戦しにおいで"}};
Object.entries(BOSS1).forEach(([k,b])=>{b.nm=b.w==="yone"?"ヨネばあちゃん":CAST[b.w].n});
const STORY1={
 j1:[["tencho","よね屋、ついに<b>上場</b>を目指すよ!あんたはCFO(財務の責任者)だ。","nikkori"],["gonzo","監査役のワシが見張っておる。手を抜くなよ。","tsujo"],["kabu","上場審査を担当します。以前のことは…水に流しましょう。","tsujo"]],
 j4:[["doza","上場するなら、使えねぇ資産は減損だぜ!今度は味方として容赦しねぇ!","doya"]],
 j6:[["tencho","従業員さんの退職金も、ちゃんと準備しないとねぇ。","tsujo"],["gou","長期戦だ!最後まで走り抜けろ!","nekketsu"]],
 j7:[["rate","海外に子会社を作るんだって?換算のことならワタシに任せるネ!","doya"]],
 j9:[["kabu","おめでとうございます。よね屋は<b>上場</b>しました。","nikkori"],["tencho","…みんなのおかげだよ。","nikkori"],["ura","ククッ…上場したてのスキだらけの会社か。面白い客が来てるぜ…","doya"]],
 j11:[["vul","ヴァルチャー・キャピタルのCEOだ。よね屋の株、<b>TOB</b>で買い占めさせてもらう。","doya"],["gonzo","ハゲタカか…!ヨネ、今度はワシも一緒に戦うぞ。","ikari"],["tencho","権蔵…ふふ、頼もしいねぇ。","nikkori"]],
 j12:[["vul","連結の応用で勝負だ。負けたら、よね屋はいただく。","ikari"],["tencho","よね屋グループのみんな、力を貸しておくれ!","ikari"],["pon","ポン吉商店も全力だポン!","egao"]],
 j13:[["gonzo","ハゲタカは去った。次は新工場だ。工業簿記の応用、叩き込むぞ。","tsujo"]],
 j16:[["tencho","…ここまで来たねぇ。","nikkori"],["tencho","最後の試験は、<b>経営判断</b>。数字で未来を決める力だよ。","tsujo"],["tencho","おばあちゃん、本気でいくからね。","ikari"]]};
const STORY1_TXT={j1:"よね屋がついに上場を目指す!上場審査官カブ子の審査がはじまる。",j2:"上場企業として、金融商品の会計をマスターしよう。",j3:"在庫の評価を見直す。心配性のソナエが審査に来た。",j4:"使えない資産は減損!味方になったドーザが容赦なく試す。",
 j5:"リース会計の応用。借島レンの挑戦。",j6:"従業員の退職金の準備。ゴウとの長期戦!",j7:"海外に子会社ができた!ミスター・レートと外貨換算の応用。",j8:"ズレ丸、真の力で税効果会計の応用に挑む。",
 j9:"よね屋、ついに上場!…しかし怪しい影が近づく。",j10:"資金調達のために社債を発行。アンズのセット販売に注意!",j11:"ハゲタカファンドがTOBを宣言!企業結合で迎え撃て。",j12:"連結会計の応用で、TOB最終決戦!",
 j13:"新工場が稼働。工業簿記の応用編がはじまる。",j14:"連産品・仕損・減損。ニヤ豆の量産ラインが本気を出す。",j15:"顧問・権蔵の最後の特訓。標準原価の応用。",j16:"最後の試験。真のラスボス、ヨネばあちゃん。"};
ROAD1.forEach(ch=>{if(STORY1_TXT[ch.id])ch.story=STORY1_TXT[ch.id]});
/* 株価メーター(1級) */
function stockHTML(){if(ROAD!==ROAD1)return"";const r=rdInit();let n=0;ROAD1.forEach(ch=>{if(r.boss[ch.id])n++});const listed=r.boss.j8,tob=r.boss.j12,price=1000+n*180;
  return`<div class="vote stk ${tob?"won":""}"><div class="vth"><b>${tob?"🛡 TOB防衛成功!":listed?"📈 よね屋の株価(上場中)":"📈 上場への道"}</b><span>${listed?price.toLocaleString()+"円":Math.min(8,n)+" / 8"}</span></div>
    <div class="vtb"><i style="width:${Math.min(100,n/16*100)}%"></i><em style="left:50%"></em><em style="left:75%"></em></div>
    <small>${tob?"ハゲタカを撃退!新工場と最後の試験へ":listed?"上場した!…でも、ハゲタカファンドが近づいている":"第1〜8章のボスを倒して上場審査に合格しよう"}</small></div>`}
function bossTab(){return ROAD===ROAD3?BOSS3:ROAD===ROAD2?BOSS2:ROAD===ROAD1?BOSS1:null}
function boss3(){const T=bossTab();if(!RD||!T)return null;if(RD.o.kind==="boss")return T[ROAD[RD.o.ci].id]||null;if(RD.o.kind==="jump"&&RD.o.ci>0)return T[ROAD[RD.o.ci-1].id]||null;return null}
function bossImg(w,f){const k=BFACE[w][f]||BFACE[w].b;if(w==="yone")return chCutImg("yone",k)||castImg(castOf("tencho"),"ikari");return castImg(castOf(w),k)||castImg(castOf(w),"main")}
function bossBg(){const B=boss3(),ov=$("#rdov");if(!B||!ov)return;ov.classList.add("bossmode");ov.classList.toggle("lastboss",B.w==="yone");
  let bg=ov.querySelector(".bossbg");if(!bg){bg=document.createElement("div");bg.className="bossbg "+(B.w==="yone"?"full":"");bg.innerHTML=`<img alt="">`;ov.prepend(bg)}
  if(!bg._f)bg.querySelector("img").src=bossImg(B.w,"b")}
function bossFace(f,ms){const B=boss3(),bg=$("#rdov .bossbg");if(!B||!bg)return;bg._f=1;bg.querySelector("img").src=bossImg(B.w,f);
  clearTimeout(bossFace.t);bossFace.t=setTimeout(()=>{bg._f=0;const x=$("#rdov .bossbg img");if(x&&B)x.src=bossImg(B.w,"b")},ms||1400)}
function bossSay(txt,hit){const B=boss3(),ov=$("#rdov");if(!B||!ov)return;ov.querySelectorAll(".bossay").forEach(x=>x.remove());
  const hd=ov.querySelector(".rdboss");if(!hd)return;const d=document.createElement("div");d.className="bossay"+(hit?" hit":"");d.textContent=txt;hd.appendChild(d);setTimeout(()=>d.remove(),2200);
  try{vSay(B.w==="yone"?"yone":B.w,txt)}catch(e){}}
function bossReact(ok){const B=boss3();if(!B)return;const bg=$("#rdov .bossbg");
  if(ok){bossFace("h",1200);if(bg){bg.classList.remove("bhit");void bg.offsetWidth;bg.classList.add("bhit")}if(Math.random()<.6)bossSay(B.hit[Math.floor(Math.random()*B.hit.length)],1)}
  else{bossFace("t",1500);bossSay(B.ng[Math.floor(Math.random()*B.ng.length)])}}
/* 登場シーン */
function bossIntro(cb){const B=boss3(),ov=$("#rdov");if(!B||!ov){cb();return}
  const ch=ROAD[RD.o.ci],last=B.w==="yone";
  const jp=RD.o.kind==="jump";
  ov.innerHTML=`<div class="bint ${last?"last":""}"><div class="bintc">${jp?`⏩ 飛び級テスト<br><small>第${ROAD[RD.o.ci-1].no}章のボスを倒せば第${ch.no}章へ</small>`:`第${ch.no}章 ボス${last?"<br><b>FINAL</b>":""}`}</div>
    <div class="binti"><img src="${bossImg(B.w,"b")}" alt=""></div><div class="bintn"><small>${B.t}</small>${B.nm}</div>
    <div class="bints">「${B.in}」</div>${jp?"":ruleHTML(BRULES[ch.id])}<button class="big" id="bgo">⚔️ たたかう</button></div>`;
  se(last?"phase":"atk");hap("boost");setTimeout(()=>{try{vSay(last?"yone":B.w,B.in)}catch(e){}},700);
  $("#bgo").onclick=()=>{hap("tap");cb()}}
/* 撃破シーン(結果画面の上に重ねる) */
function bossDefeat(){const B=boss3();if(!B)return;const last=B.w==="yone";
  const d=document.createElement("div");d.className="bdef "+(last?"last":"");const jp=RD&&RD.o.kind==="jump";
  d.innerHTML=`<div class="bdefi"><img src="${bossImg(B.w,"d")}" alt=""></div><div class="bdeft">${jp?"飛び級成功!":last?"ラスボス撃破!!":"ボス撃破!"}</div><div class="bdefs">「${B.d}」</div><button class="bshr" id="bshr">📤 シェアする</button><small>タップでつづける</small>`;
  document.body.appendChild(d);hap("clear");setTimeout(()=>{try{vSay(last?"yone":B.w,B.d)}catch(e){}},500);
  d.onclick=()=>{d.classList.add("out");setTimeout(()=>d.remove(),300)};
  d.querySelector("#bshr").onclick=e=>{e.stopPropagation();const ch=ROAD[jp?RD.o.ci-1:RD.o.ci];shareCard({title:jp?"飛び級成功!":last?"ラスボス撃破!!":"ボス撃破!",sub:`${{"3":"日商3級","2":"日商2級","1":"日商1級"}[rdInit().grade||"3"]} 第${ch.no}章 ${B.t} ${B.nm}`,img:bossImg(B.w,"d"),c1:last?"#5a3e14":"#5a1426"})}}

/* ===== 大きな表は「1問=空欄4つまで」に分ける(模擬試験は分けない) ===== */
const TBL_MAX=4,TBL_PARTS=3;
function rdTblSplit(s){
  if(!s||s.t!=="tbl"||s.sec)return[s];
  const bl=[];s.rows.forEach((r,ri)=>r.forEach((c,ci)=>{if(c&&typeof c==="object")bl.push([ri,ci])}));
  if(bl.length<=TBL_MAX)return[Object.assign({},s,{hiR:[...new Set(bl.map(x=>x[0]))]})];
  const groups=[];let cur=[];
  const rowsB={};bl.forEach(x=>(rowsB[x[0]]=rowsB[x[0]]||[]).push(x));
  Object.keys(rowsB).map(Number).sort((a,b)=>a-b).forEach(ri=>{let rb=rowsB[ri];
    while(rb.length>TBL_MAX){if(cur.length){groups.push(cur);cur=[]}groups.push(rb.slice(0,TBL_MAX));rb=rb.slice(TBL_MAX)}
    if(cur.length+rb.length>TBL_MAX){groups.push(cur);cur=[]}cur=cur.concat(rb)});
  if(cur.length)groups.push(cur);
  let pick=groups.map((_,i)=>i);
  if(groups.length>TBL_PARTS){const st=(groups.length-1)/(TBL_PARTS-1);pick=Array.from({length:TBL_PARTS},(_,i)=>Math.round(i*st))}
  return pick.map((gi,k)=>{const g=groups[gi],key=new Set(g.map(x=>x[0]+"-"+x[1]));
    const rows=s.rows.map((r,ri)=>r.map((c,ci)=>c&&typeof c==="object"&&!key.has(ri+"-"+ci)?c.a:c));
    return Object.assign({},s,{rows,hiR:[...new Set(g.map(x=>x[0]))],part:[k+1,pick.length],
      q:s.q.replace(/を完成させよう。|の空欄をうめよう。|をうめよう。/,"の<b>光っている行</b>をうめよう。")})});
}
/* ===== 取引の文章を表にする(「5日 仕入 40個 @290円」のような並び) ===== */
function txTable(q){
  const re=/(前月繰越|前期繰越|\d+日\s*(?:仕入|売上|払出|受入|返品))\s*(\d[\d,]*)個(?:\s*@\s*([\d,]+)円)?/g;
  const m=[...String(q).matchAll(re)];if(m.length<3)return q;
  const head=q.slice(0,m[0].index).replace(/[、。\s]+$/,""),tail=q.slice(m[m.length-1].index+m[m.length-1][0].length).replace(/^[、。\s]+/,"");
  const rows=m.map(x=>{const lab=x[1].replace(/\s+/," ");const d=(lab.match(/^(\d+)日/)||[])[1]||"1",kind=lab.replace(/^\d+日\s*/,"");
    return`<tr class="${/売上|払出/.test(kind)?"out":""}"><td>${d}日</td><td>${kind}</td><td class="n">${x[2]}個</td><td class="n">${x[3]?"@"+x[3]:"―"}</td></tr>`}).join("");
  return`${head?`<div class="txh">${head}</div>`:""}<table class="txt"><thead><tr><th>日付</th><th>内容</th><th>数量</th><th>単価</th></tr></thead><tbody>${rows}</tbody></table>${tail?`<div class="txq">${tail}</div>`:""}`}
/* ===== ✏️ 書き込みモード(問題の上に指で書ける。電卓はそのまま使える) ===== */
const DRAW={on:false,col:"#ff5d6c",er:false};
function drawSetup(body){
  const old=$("#drawbtn");if(old)old.remove();DRAW.on=false;
  if(!body||RD&&RD.steps[RD.i]&&["talk"].includes(RD.steps[RD.i].t))return;
  const calc=body.querySelector("#calc,.rdtpad,.jrpad");
  const wrap=document.createElement("div");wrap.className="drawwrap";body.style.position="relative";
  const h=()=>{const top=0,bot=calc?calc.offsetTop:body.scrollHeight;return Math.max(80,bot-top)};
  const cv=document.createElement("canvas");cv.className="drawcv";wrap.appendChild(cv);body.appendChild(wrap);
  const fit=()=>{const r=window.devicePixelRatio||1,w=body.clientWidth,hh=h();if(cv.width===Math.round(w*r)&&cv.height===Math.round(hh*r))return;
    const img=cv.width?cv.getContext("2d").getImageData(0,0,cv.width,cv.height):null;cv.width=Math.round(w*r);cv.height=Math.round(hh*r);wrap.style.height=hh+"px";const x=cv.getContext("2d");x.setTransform(r,0,0,r,0,0);if(img)x.putImageData(img,0,0)};
  fit();
  const x=()=>cv.getContext("2d");let last=null;
  const pt=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  cv.addEventListener("pointerdown",e=>{if(!DRAW.on)return;e.preventDefault();cv.setPointerCapture(e.pointerId);last=pt(e);const c=x();c.beginPath();c.arc(last[0],last[1],DRAW.er?0:1.5,0,7);c.fillStyle=DRAW.col;if(!DRAW.er)c.fill()});
  cv.addEventListener("pointermove",e=>{if(!DRAW.on||!last)return;e.preventDefault();const p=pt(e),c=x();c.globalCompositeOperation=DRAW.er?"destination-out":"source-over";c.strokeStyle=DRAW.col;c.lineWidth=DRAW.er?22:3;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(last[0],last[1]);c.lineTo(p[0],p[1]);c.stroke();last=p});
  ["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>last=null));
  const bar=document.createElement("div");bar.id="drawbtn";bar.className="drawbar";
  bar.innerHTML=`<button class="dmain" aria-label="書き込みモード">✏️</button><span class="dtools"><button data-c="#ff5d6c" class="dc on" style="--c:#ff5d6c" aria-label="赤ペン"></button><button data-c="#5aaeff" class="dc" style="--c:#5aaeff" aria-label="青ペン"></button><button class="der" aria-label="消しゴム">🧽</button><button class="dclr" aria-label="全部消す">🗑</button></span>`;
  const top=$("#rdov .rdtop"),hp=top&&top.querySelector(".rdhp,.rdtime");if(top){if(hp)top.insertBefore(bar,hp);else top.appendChild(bar)}else return;
  const set=on=>{DRAW.on=on;fit();wrap.classList.toggle("on",on);bar.classList.toggle("on",on);hap("tap")};
  bar.querySelector(".dmain").onclick=()=>set(!DRAW.on);
  bar.querySelectorAll(".dc").forEach(b=>b.onclick=()=>{DRAW.col=b.dataset.c;DRAW.er=false;bar.querySelectorAll(".dc,.der").forEach(z=>z.classList.remove("on"));b.classList.add("on")});
  bar.querySelector(".der").onclick=e=>{DRAW.er=true;bar.querySelectorAll(".dc,.der").forEach(z=>z.classList.remove("on"));e.currentTarget.classList.add("on")};
  bar.querySelector(".dclr").onclick=()=>{x().clearRect(0,0,cv.width,cv.height)};
}

/* ===== 声に合わせて1文字ずつ出す ===== */
function babDur(ch,text){const P=BAB[ch];if(!P)return 0;let t=0;for(const s of babParse(text)){if(s.p){t+=P.d*1.6*s.p;continue}const d=P.d*(s.long?1.9:1)*(s.laugh?.7:1)*(s.ex?1.25:1);t+=d*(s.laugh?1.05:1.12)}return t}
function voiceKey(who){const c=castOf(who);return c&&c.set&&BAB[c.set]?c.set:null}
/* el に html を1文字ずつ表示。戻り値 {skip()} */
function typeOut(el,html,who,done){
  el.innerHTML=html;const nodes=[];const walk=n=>{n.childNodes.forEach(c=>{if(c.nodeType===3){nodes.push([c,c.nodeValue]);c.nodeValue=""}else walk(c)})};walk(el);
  const plain=nodes.map(x=>x[1]).join(""),total=plain.length;
  const vk=voiceKey(who),voiceOn=vk&&sndOn("voice")&&SND.ctx;
  if(voiceOn)try{vSay(vk,plain)}catch(e){}
  const dur=voiceOn?babDur(vk,plain)*1000:total*38;const per=Math.max(18,Math.min(90,dur/Math.max(1,total)));
  let k=0,fin=false,tm=null;el.classList.add("typing");
  const put=n=>{let left=n;for(const [node,full] of nodes){const L=full.length;if(left>=L){node.nodeValue=full;left-=L}else{node.nodeValue=full.slice(0,Math.max(0,left));left=0}}};
  const end=()=>{if(fin)return;fin=true;clearTimeout(tm);put(total);el.classList.remove("typing");done&&done()};
  const step=()=>{if(fin)return;k++;put(k);if(k>=total)return end();const c=plain[k-1];tm=setTimeout(step,per*(/[、。!?!?…]/.test(c)?3.2:1))};
  if(!total)end();else tm=setTimeout(step,per);
  return{skip:()=>{if(!fin){try{if(_babG)_babG.gain.value=0}catch(e){}end()}},get done(){return fin}};
}
function rdRender(){setTimeout(()=>{if(RD&&RD.combo>=2&&!$("#rdov .cmbtag")){const t=$("#rdov .rdtop");if(t)t.insertAdjacentHTML("beforeend",`<div class="cmbtag still ${RD.combo>=3?"hot":""}">コンボ×${RD.combo}</div>`)}},0);
  const ov=$("#rdov");if(!ov||!RD)return;
  RDCALC=null;
  const s=RD.steps[RD.i];
  const done=RD.steps.slice(0,RD.i).filter(x=>x.t!=="talk").length;
  const prog=Math.min(100,done/Math.max(1,RD.steps.filter(x=>x.t!=="talk").length)*100);
  const boss=RD.o.kind==="boss"||(RD.o.kind==="jump"&&!!boss3());
  ov.innerHTML=`<div class="rdin">
   <div class="rdtop"><button class="rdx" id="rdx" aria-label="やめる">✕</button><div class="rdpb"><i style="width:${prog}%"></i></div>${RD.exam?`<div class="rdtime">⏱ <b id="rdtime">${fmtMS(RD.exam.lim-Math.floor((Date.now()-RD.exam.t0)/1000))}</b></div>`:`<div class="rdhp">${RD.o.dqP?`📜<b>${Math.min(RD.i+1,RD.steps.length)}/${RD.steps.length}</b>`:RD.useBatt?battHTML():`❤️<b>${RD.hp}</b>`}</div>`}</div>
   ${RD.exam?`<div class="rdexh">${(()=>{const sc=EXAMS[RD.exam.gr].secs[s.sec-1];return`${sc.n}${sc.name!==sc.n?" "+sc.name:""}${s.of>1?` ${s.no}/${s.of}`:""}(${sc.pts}点)`})()}<button class="rdskip" id="rdskip">${RD.i>=RD.steps.length-1?"提出する":"とばす"}</button></div>`:""}
   ${RD.o.kind==="jump"?`<div class="rdexh">⏩ 第${ROAD[RD.o.ci-1].no}章の確認テスト ${Math.min(RD.i+1,RD.steps.length)}/${RD.steps.length}<span style="margin-left:auto;color:var(--mute);font-size:12px">ミスあと${Math.max(0,RD.hp-1)}回</span></div>`:""}
   ${boss?`<div class="rdboss">${boss3()?`<img class="rdbface" src="${bossImg(boss3().w,"b")}" alt="">`:""}<div class="rdbn">${boss3()?`<small>${boss3().t}</small>${boss3().nm}`:"👹 "+BOSSN[ROAD[RD.o.ci].id]}</div><div class="rdbh"><i style="width:${100-RD.ok/RD.total*100}%"></i></div></div>`:""}
   <div class="rdbody" id="rdbody"></div>
   <div class="rdft"><button class="big" id="rdchk" disabled>チェック</button></div></div>`;
  bossBg();try{ruleOnRender()}catch(e){}
  $("#rdx").onclick=()=>{if(confirm(RD.exam?"試験をやめる?(採点されません)":RD.o.dqP?"大問を中断する?(次はこの問題の続きから再開できるよ)":"レッスンをやめる?(進み具合は保存されません)"))rdClose()};
  const sk=$("#rdskip");if(sk)sk.onclick=()=>{se("key","IN");rdExamRecord(s,null);rdNext()};
  const body=$("#rdbody"),chk=$("#rdchk");
  RD.cur={ready:false,val:null};
  const setReady=v=>{RD.cur.ready=v;chk.disabled=!v};
  const tag=t=>`<div class="rdtag">${t}</div>`;
  const qcard=t=>`${s.dm?dqZoom(s.dm):""}<div class="rdq">${txTable(t)}</div>`;
  if(s.t==="talk"&&s.dq){dqTalkRender(s,body,chk);return}
  if(s.t==="talk"){
    body.innerHTML=`${tag(RD.title)}${s.lines.map(([w,t,f],i)=>`<div class="rdl ${castOf(w)===CAST.me?"me":""} tw" data-i="${i}">${castFace(w,f)}<div class="rdbb"></div></div>`).join("")}
      ${s.card?`<div class="rdcard tw"><div class="rdcn">📇 ${s.card.g?"NEW 勘定科目":"ポイント"}</div><div class="rdcnm">${s.card.n}${s.card.g?` <span class="rdg g-${s.card.g}">${s.card.g}</span>`:""}</div><div class="rdcd">${s.card.d}</div></div>`:""}`;
    let li=0,cur=null,allDone=false;const rows=[...body.querySelectorAll(".rdl.tw")],card=body.querySelector(".rdcard.tw");
    const finishAll=()=>{if(cur)cur.skip();rows.forEach((r,i)=>{r.classList.remove("tw");const bb=r.querySelector(".rdbb");if(i>li||!bb.textContent)bb.innerHTML=s.lines[i][1]});li=rows.length;if(card)card.classList.remove("tw");allDone=true;chk.textContent="つぎへ"};
    const next=()=>{if(li>=rows.length){if(card)card.classList.remove("tw");allDone=true;chk.textContent="つぎへ";return}
      const r=rows[li],[w,t]=s.lines[li];r.classList.remove("tw");r.scrollIntoView({block:"nearest",behavior:"smooth"});
      cur=typeOut(r.querySelector(".rdbb"),t,w,()=>{li++;setTimeout(()=>{if(RD&&RD.steps[RD.i]===s)next()},260)})};
    chk.textContent="▶ スキップ";chk.disabled=false;
    chk.onclick=()=>{se("key","IN");if(!allDone){finishAll();return}rdNext()};
    body.onclick=e=>{if(!allDone&&cur&&!cur.done){cur.skip()}};
    next();return;
  }
  if(s.t==="sort"){
    body.innerHTML=`${tag("仕分けタップ")}<h2 class="rdp">この勘定科目は、どのグループ?</h2><div class="rdbig">${s.acct}</div>
      <div class="rdgrid">${GRP.map(([g,h,c])=>`<button class="rdgb" data-v="${g}" style="--gc:${c}"><b>${g}</b><small>${h}</small></button>`).join("")}</div>`;
    body.querySelectorAll(".rdgb").forEach(b=>b.onclick=()=>{body.querySelectorAll(".rdgb").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");RD.cur.val=b.dataset.v;se("key","IN");setReady(true)});
  }
  if(s.t==="mc"){
    body.innerHTML=`${tag("えらぶ")}<h2 class="rdp">${s.q}</h2><div class="rdopts">${s.opts.map(o=>`<button class="rdop" data-v="${o}">${o}</button>`).join("")}</div>`;
    body.querySelectorAll(".rdop").forEach(b=>b.onclick=()=>{body.querySelectorAll(".rdop").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");RD.cur.val=b.dataset.v;se("key","IN");setReady(true)});
  }
  if(s.t==="lr"){
    const st={pl:{},sel:null};
    const draw=()=>{
      const side=k=>s.ch.map((c,i)=>st.pl[i]===k?`<button class="rdchip in" data-i="${i}">${c}</button>`:"").join("");
      body.innerHTML=`${tag("左右振り分け")}<h2 class="rdp">科目を左(借方)と右(貸方)に置こう</h2>${qcard(s.q)}
        <div class="rdt"><div class="rdtz ${st.sel!=null?"hot":""}" data-z="L"><div class="rdth L">借方(左)</div>${side("L")}<div class="rdtdrop">${st.sel!=null?"ここをタップ":""}</div></div>
        <div class="rdtz ${st.sel!=null?"hot":""}" data-z="R"><div class="rdth R">貸方(右)</div>${side("R")}<div class="rdtdrop">${st.sel!=null?"ここをタップ":""}</div></div></div>
        <div class="rdhint">科目をタップ → 左か右をタップ</div>
        <div class="rdchips">${s.ch.map((c,i)=>st.pl[i]?`<button class="rdchip used" disabled>${c}</button>`:`<button class="rdchip ${st.sel===i?"sel":""}" data-i="${i}">${c}</button>`).join("")}</div>`;
      body.querySelectorAll(".rdchips .rdchip[data-i]").forEach(b=>b.onclick=()=>{st.sel=+b.dataset.i;se("key","IN");draw()});
      body.querySelectorAll(".rdtz").forEach(z=>z.onclick=e=>{const ib=e.target.closest(".rdchip.in");if(ib){delete st.pl[+ib.dataset.i];se("key","C");draw();return}
        if(st.sel==null)return;st.pl[st.sel]=z.dataset.z;st.sel=null;se("key","IN");draw()});
      RD.cur.val=st.pl;setReady(Object.keys(st.pl).length>0);
    };draw();
  }
  if(s.t==="jr"){
    const cells=[];s.L.forEach((_,i)=>{cells.push({sd:"L",k:"a",v:null},{sd:"L",k:"m",v:null})});s.R.forEach((_,i)=>{cells.push({sd:"R",k:"a",v:null},{sd:"R",k:"m",v:null})});
    let act=0;
    const draw=()=>{
      const side=sd=>{let h="";for(let i=0;i<cells.length;i+=2){if(cells[i].sd!==sd)continue;h+=`<div class="rdjr">${[i,i+1].map(j=>`<button class="rdjc ${cells[j].k==="m"?"mono":""} ${cells[j].v!=null?"f":""} ${j===act?"act":""}" data-j="${j}">${cells[j].v!=null?(cells[j].k==="m"?yn(cells[j].v):cells[j].v):""}</button>`).join("")}</div>`}return h};
      body.innerHTML=`${tag(RD.o.kind==="boss"?"ボス戦":"仕訳パズル")}<h2 class="rdp">仕訳を完成させよう</h2>${qcard(s.q)}
        <div class="rdj"><div class="rdjs"><div class="rdth L">借方</div>${side("L")}</div><div class="rdjs"><div class="rdth R">貸方</div>${side("R")}</div></div>
        <div class="rdcl">科目</div><div class="rdchips">${s.ac.map(a=>`<button class="rdchip" data-a="${a}">${a}</button>`).join("")}</div>
        <div class="rdcl">金額</div><div class="rdchips">${s.am.map(a=>`<button class="rdchip mono" data-m="${a}">${yn(a)}</button>`).join("")}</div>`;if(s.dm)dqHintMount(s,body);
      body.querySelectorAll(".rdjc").forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if(cells[j].v!=null){cells[j].v=null;se("key","C")}act=j;draw()});
      const fill=(k,v)=>{let j=cells[act]&&cells[act].k===k&&cells[act].v==null?act:cells.findIndex(c=>c.k===k&&c.v==null);
        if(j<0){if(cells[act]&&cells[act].k===k)j=act;else return}
        cells[j].v=v;se("key","IN");const nx=cells.findIndex((c,x)=>x>j&&c.v==null);act=nx>=0?nx:cells.findIndex(c=>c.v==null);draw()};
      body.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>fill("a",b.dataset.a));
      body.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>fill("m",+b.dataset.m));
      RD.cur.val=cells;setReady(cells.every(c=>c.v!=null));
    };draw();
  }
  if(s.t==="calc"){
    body.innerHTML=`${tag("電卓で計算")}<h2 class="rdp">${s.label}の金額は?</h2>${qcard(s.q)}
      <div class="rdcwrap">${rdCalcHTML()}</div>
      <div class="rdhint">装備中の電卓で計算 →「入力」か「チェック」で答える</div>`;
    rdCalcMount({tgt:()=>s.label,onDisp:v=>{if(RD&&RD.cur){RD.cur.val=v;setReady(true)}},onIn:v=>{RD.cur.val=v;setReady(true);rdCheck()}});
  }
  if(s.t==="spot"){
    body.innerHTML=`${tag("間違い探し")}<div class="rdl">${castFace(rdSpotWho(s),"miss")}<div class="rdbb">${castOf(rdSpotWho(s))===CAST.robo?"ピピッ。仕訳シマシタ。…タブン、カンペキ":"この仕訳、1か所まちがえたかも…どこ?"}</div></div>${qcard(s.q)}
      <div class="rdsp"><div class="rdsph"><span>借方科目</span><span>金額</span><span>貸方科目</span><span>金額</span></div>
      ${s.rows.map((row,ri)=>`<div class="rdspr">${row.map((v,ci)=>`<button class="rdspc ${ci%2?"mono":""}" data-r="${ri}" data-c="${ci}">${v}</button>`).join("")}</div>`).join("")}</div>
      <div class="rdhint">あやしいところをタップ</div>`;
    body.querySelectorAll(".rdspc").forEach(b=>b.onclick=()=>{body.querySelectorAll(".rdspc").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");RD.cur.val=[+b.dataset.r,+b.dataset.c];se("key","IN");setReady(true)});
  }

  if(s.t==="tbl"){
    const blanks=[];s.rows.forEach((row,ri)=>row.forEach((c,ci)=>{if(c&&typeof c==="object")blanks.push(ri+"-"+ci)}));
    const vals={};let act=blanks[0];const c={d:"0",acc:null,op:null,fresh:true};
    const cell=(v,ri,ci)=>{const k=ri+"-"+ci;if(v&&typeof v==="object")return`<td><button class="rdtc ${k===act?"act":""} ${vals[k]!=null?"f":""}" data-k="${k}">${vals[k]!=null?yn(vals[k]):""}</button></td>`;
      return`<td class="${typeof v==="number"?"n":ci===0?"h":""}">${typeof v==="number"?yn(v):v}</td>`};
    body.innerHTML=`${tag(RD.o.kind==="exam"?EXAMS[RD.exam.gr].secs[s.sec-1].n:(s.title||"表をうめる"))}${qcard(s.q)}
      ${s.part?`<div class="tbpart">パート ${s.part[0]} / ${s.part[1]}・残りの欄は埋めてあるよ</div>`:""}
      <div class="rdtw"><table class="rdtb ${s.hiR&&s.part?"hasHi":""} ${s.dm?"dqt":""}"><thead><tr>${s.cols.map((c,ci)=>`<th class="${s.rows.some(r=>r[ci]&&typeof r[ci]==="object")?"hc":""}">${c}</th>`).join("")}</tr></thead><tbody>${(()=>{const hi=new Set(s.hiR||[]),big=s.part&&s.rows.length>7;
        const near=ri=>[...hi].some(h=>Math.abs(h-ri)<=1)||/合計|計$|純利益|純損失/.test(String(s.rows[ri][0]));let folded=0;
        return s.rows.map((row,ri)=>{const f=big&&!near(ri);if(f)folded++;return`<tr class="${hi.has(ri)&&s.part?"hi":""} ${f?"fold":""}">${row.map((v,ci)=>cell(v,ri,ci)).join("")}</tr>`}).join("")+(folded?`<tr class="foldbtn"><td colspan="${s.cols.length}"><button id="tbfold">▼ ほかの${folded}行も見る</button></td></tr>`:"")})()}</tbody></table></div>
      <div class="rdtpad"><div class="rdtcur"><span id="rdtlab"></span><button class="rdk nx" data-k="次">次の空欄 ›</button></div>${rdCalcHTML()}</div>
      <div class="rdhint">空欄をタップ → 電卓で計算して「入力」・${blanks.length}か所</div>`;
    const lab=k=>{const [r,cc]=k.split("-").map(Number);return`${rdRowName(s,r)} / ${s.cols[cc]}`};
    const sync=()=>{body.querySelectorAll(".rdtc").forEach(b=>{const k=b.dataset.k;b.classList.toggle("act",k===act);b.classList.toggle("f",vals[k]!=null);b.textContent=vals[k]!=null?yn(vals[k]):""});
      $("#rdtlab").textContent=act?"→ "+lab(act):"";if($("#cnum"))paintCalc();RD.cur.val=vals;setReady(blanks.every(k=>vals[k]!=null))};
    const sel=k=>{act=k;sync();const b=body.querySelector(`.rdtc[data-k="${k}"]`);if(b)b.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})};
    const nxt=()=>{const i=blanks.indexOf(act);return blanks.slice(i+1).concat(blanks.slice(0,i)).find(x=>vals[x]==null)||blanks[(i+1)%blanks.length]};
    rdCalcMount({compact:1,tgt:()=>act?lab(act):"",onIn:v=>{if(!act)return;vals[act]=v;const was=act;sync();if(blanks.some(x=>vals[x]==null))sel(nxt());else sync();const b=body.querySelector(`.rdtc[data-k="${was}"]`);if(b){b.classList.remove("flash");void b.offsetWidth;b.classList.add("flash")}}});
    body.querySelectorAll(".rdtc").forEach(b=>b.onclick=()=>{sel(b.dataset.k);se("key","IN")});
    body.querySelector(".rdtpad .nx").onclick=()=>{sel(nxt());se("key","IN")};
    {const fb=body.querySelector("#tbfold");if(fb)fb.onclick=()=>{const t=body.querySelector(".rdtb");const op=t.classList.toggle("unfold");fb.textContent=op?"▲ たたむ":`▼ ほかの${t.querySelectorAll(".fold").length}行も見る`}}
    sync();setTimeout(()=>{const b=body.querySelector(".rdtc.act"),w=body.querySelector(".rdtw");if(b&&w&&!s.dm){const h=w.querySelector("td.h"),hw=h?h.offsetWidth:0;w.scrollLeft+=b.getBoundingClientRect().left-w.getBoundingClientRect().left-hw-(w.clientWidth-hw)/2+b.offsetWidth/2}},50);
  }
  if(s.dm&&s.t!=="talk")dqHintMount(s,body);
  if(RD.exam)chk.textContent="解答して次へ";
  chk.onclick=()=>{if(RD.cur.ready)rdCheck()};
  setTimeout(()=>{if(RD&&$("#rdbody")===body)drawSetup(body)},60);
}
function rdChId(){return RD&&RD.o&&RD.o.ci!=null?ROAD[RD.o.ci].id:null}
function rdSpotWho(s){const c=CHCAST[rdChId()];return (c&&c.spot)||s.who||"robo"}
function rdReact(ok){if(boss3())return"";const c=CHCAST[rdChId()];const who=(c&&c.react)||rpick(Object.keys(REACT));const R=REACT[who];if(!R)return"";const [t,f]=rpick(ok?R.ok:R.ng);
  return`<div class="rdrx">${castFace(who,f,"sm")}<div class="rdbb">${t}</div></div>`}
function rdRowName(s,r){const row=s.rows[r];return s.cols[0]==="日付"?`${row[0]}日 ${row[1]}`:(row[0]||row[1]||"")}
function rdTblScore(s,v){let ok=0,n=0;s.rows.forEach((row,ri)=>row.forEach((c,ci)=>{if(c&&typeof c==="object"){n++;if(v&&Math.abs((v[ri+"-"+ci]??NaN)-c.a)<0.5)ok++}}));return[ok,n]}
function rdAnswerText(s,v){
  if(s.t==="tbl"){const out=[];s.rows.forEach((row,ri)=>row.forEach((c,ci)=>{if(c&&typeof c==="object"){const got=v&&v[ri+"-"+ci];if(!(Math.abs((got??NaN)-c.a)<0.5))out.push(`${rdRowName(s,ri)} / ${s.cols[ci]}:<b>${yn(c.a)}</b>${got!=null?`(あなた ${yn(got)})`:""}`)}}));
    const [a,b]=rdTblScore(s,v);return`<div style="font-size:13px">${a}/${b} か所 正解</div>`+out.slice(0,8).join("<br>")+(out.length>8?`<br>ほか ${out.length-8}か所`:"")}
  const jt=(L,R)=>`${L.map(x=>`${x[0]} ${yn(x[1])}`).join("<br>")}<span class="rdsl">/</span>${R.map(x=>`${x[0]} ${yn(x[1])}`).join("<br>")}`;
  if(s.t==="sort")return`${s.acct} は <b>${ACCT[s.acct]}</b>(${GSIDE[ACCT[s.acct]]==="左"?"増えたら左":"増えたら右"})`;
  if(s.t==="mc")return s.ans;
  if(s.t==="lr")return`左:${s.L.join("・")} / 右:${s.R.join("・")}`;
  if(s.t==="jr")return`<div class="rdja"><div>${s.L.map(x=>`${x[0]} ${yn(x[1])}`).join("<br>")}</div><div>${s.R.map(x=>`${x[0]} ${yn(x[1])}`).join("<br>")}</div></div>`;
  if(s.t==="calc")return`${yn(s.ans)}円`;
  if(s.t==="spot")return`まちがいは「${s.rows[s.bad[0]][s.bad[1]]}」`;
  return"";
}
function rdGrade(s,v){
  if(s.t==="sort")return v===ACCT[s.acct];
  if(s.t==="mc")return v===s.ans;
  if(s.t==="lr"){const L=[],R=[];for(const i in v)(v[i]==="L"?L:R).push(s.ch[i]);const eq=(a,b)=>a.length===b.length&&a.slice().sort().join()===b.slice().sort().join();return eq(L,s.L)&&eq(R,s.R)}
  if(s.t==="jr"){const pairs=sd=>{const o=[];for(let i=0;i<v.length;i+=2)if(v[i].sd===sd)o.push(v[i].v+":"+v[i+1].v);return o.sort().join()};
    return pairs("L")===s.L.map(x=>x[0]+":"+x[1]).sort().join()&&pairs("R")===s.R.map(x=>x[0]+":"+x[1]).sort().join()}
  if(s.t==="calc")return Math.abs(v-s.ans)<0.5;
  if(s.t==="spot")return v[0]===s.bad[0]&&v[1]===s.bad[1];
  if(s.t==="tbl"){const [a,b]=rdTblScore(s,v);return a===b}
  return true;
}
function rdExamRecord(s,v){
  let pts=0;if(v!=null){if(s.t==="tbl"){const [a,b]=rdTblScore(s,v);pts=Math.round(s.pts*a/b*10)/10}else pts=rdGrade(s,v)?s.pts:0}
  RD.exam.got[s.sec]+=pts;if(v==null||pts<s.pts){RD.ng++;if(s.t==="jr"){const r=rdInit();if(!r.rv.some(x=>x.q===s.q)){const c=JSON.parse(JSON.stringify(s));delete c.sec;delete c.pts;delete c.no;c.ch="exam"+RD.exam.gr;r.rv.unshift(c);r.rv=r.rv.slice(0,40)}}}else RD.ok++;
}
function rdExamEnd(timeup){
  if(!RD||!RD.exam||RD.exam.done)return;RD.exam.done=true;clearInterval(RD.tick);
  const E=EXAMS[RD.exam.gr],g=RD.exam.got,sc=E.secs.map((x,i)=>Math.round(g[i+1]||0)),tot=sc.reduce((a,b)=>a+b,0),cutNg=E.cut?E.secs.filter((x,i)=>sc[i]<E.cut).map(x=>x.n):[],pass=tot>=E.pass&&!cutNg.length,sec=Math.round((Date.now()-RD.exam.t0)/1000);
  const ex=examRec(RD.exam.gr);ex.n++;const first=pass&&!ex.pass;if(pass)ex.pass++;ex.best=Math.max(ex.best,tot);
  const coin=pass?(first?200:50):20;addCoins(coin);addXp(30+Math.round(tot/2));if(first)REC.tix=(REC.tix||0)+3;saveRec();se(pass?"win":"lose");
  const ov=$("#rdov"),cols=["var(--blue)","var(--gold)","var(--neon)","#c79bff","#ff7b86"];
  ov.innerHTML=`<div class="rdin rdend"><div class="rdei ${pass?"win":""}">${pass?"🎉":"📝"}</div><div class="rdet ${pass?"":"ng"}">${pass?"合格!":"不合格…"}</div>
    <div class="rdes">${timeup?"時間切れ! ":""}${tot}点 / 100点(合格ライン${E.pass}点${E.cut?`・各科目${E.cut}点以上`:""})・${fmtMS(sec)}</div>
    ${cutNg.length?`<div class="rdes" style="color:#ff9aa3">足切り:${cutNg.join("・")}が${E.cut}点未満</div>`:""}
    <div class="rdstat ex">${E.secs.map((x,i)=>`<div style="--sc:${cols[i%cols.length]}"><small>${x.n}${E.secs.length<=3?" "+x.name:""}</small><b>${sc[i]}<em>/${x.pts}</em></b></div>`).join("")}</div>
    <div class="rdesb"><b>ベスト ${ex.best}点 ・ 受験 ${ex.n}回</b><small>まちがえた仕訳は復習カードに入ったよ</small></div>
    <div class="rdrw">🪙 +${coin}${first?` ・ 🎟️ ガチャチケット×3(初合格ボーナス)`:""}</div>
    ${pass?`<button class="big sec" id="rdshx">📤 合格をシェア</button>`:""}<button class="big" id="rdbk">ロードにもどる</button></div>`;
  $("#rdbk").onclick=rdClose;{const b=$("#rdshx");if(b)b.onclick=()=>shareCard({title:"模擬試験 合格!",sub:`日商${RD.exam.gr}級 ${tot}点`,img:castImg(castOf("tencho"),"nikkori"),c1:"#1f5a3a"})}
}
/* ================= くわしい解説 & まちがいノート ================= */
const ACCT_X=Object.assign({},ACCT,{
  受取手形:"資産",電子記録債権:"資産",クレジット売掛金:"資産",未収入金:"資産",前払金:"資産",仮払金:"資産",立替金:"資産",差入保証金:"資産",貯蔵品:"資産",商品:"資産",
  前払費用:"資産",前払保険料:"資産",前払家賃:"資産",未収収益:"資産",未収利息:"資産",建物:"資産",土地:"資産",車両運搬具:"資産",機械装置:"資産",構築物:"資産",
  ソフトウェア:"資産",のれん:"資産",リース資産:"資産",建設仮勘定:"資産",売買目的有価証券:"資産",満期保有目的債券:"資産",その他有価証券:"資産",子会社株式:"資産",関連会社株式:"資産",
  繰延税金資産:"資産",仮払法人税等:"資産",仮払消費税:"資産",材料:"資産",仕掛品:"資産",製品:"資産",契約資産:"資産",長期貸付金:"資産",手形貸付金:"資産",
  支払手形:"負債",電子記録債務:"負債",未払金:"負債",前受金:"負債",仮受金:"負債",預り金:"負債",所得税預り金:"負債",社会保険料預り金:"負債",未払費用:"負債",未払利息:"負債",未払家賃:"負債",
  前受収益:"負債",前受家賃:"負債",未払法人税等:"負債",未払消費税:"負債",仮受消費税:"負債",繰延税金負債:"負債",社債:"負債",リース債務:"負債",長期借入金:"負債",手形借入金:"負債",
  退職給付引当金:"負債",修繕引当金:"負債",賞与引当金:"負債",商品保証引当金:"負債",契約負債:"負債",返金負債:"負債",未払配当金:"負債",資産除去債務:"負債",
  資本準備金:"純資産",利益準備金:"純資産",その他資本剰余金:"純資産",繰越利益剰余金:"純資産",新株予約権:"純資産",非支配株主持分:"純資産",その他有価証券評価差額金:"純資産",自己株式:"純資産-",
  売上原価:"費用",減価償却費:"費用",貸倒引当金繰入:"費用",貸倒損失:"費用",法人税等:"費用",保険料:"費用",支払手数料:"費用",租税公課:"費用",旅費交通費:"費用",広告宣伝費:"費用",
  修繕費:"費用",賃金:"費用",棚卸減耗損:"費用",商品評価損:"費用",固定資産売却損:"費用",有価証券売却損:"費用",有価証券評価損:"費用",為替差損:"費用",手形売却損:"費用",電子記録債権売却損:"費用",
  研究開発費:"費用",退職給付費用:"費用",修繕引当金繰入:"費用",賞与引当金繰入:"費用",支払リース料:"費用",減損損失:"費用",社債利息:"費用",創立費:"費用",開業費:"費用",株式交付費:"費用",
  受取手数料:"収益",受取家賃:"収益",受取地代:"収益",受取配当金:"収益",有価証券利息:"収益",固定資産売却益:"収益",有価証券売却益:"収益",有価証券評価益:"収益",為替差益:"収益",
  償却債権取立益:"収益",貸倒引当金戻入:"収益",負ののれん発生益:"収益",保険差益:"収益",国庫補助金受贈益:"収益",
  貸倒引当金:"資産-",減価償却累計額:"資産-",建物減価償却累計額:"資産-",備品減価償却累計額:"資産-",車両運搬具減価償却累計額:"資産-",機械装置減価償却累計額:"資産-"});
function acctGroup(a){a=String(a||"").replace(/[((].*$/,"");if(ACCT_X[a])return ACCT_X[a];
  if(/減価償却累計額$|引当金$/.test(a))return /貸倒/.test(a)?"資産-":/累計額$/.test(a)?"資産-":"負債";
  if(/(益|戻入)$/.test(a))return"収益";if(/(損|費|繰入|利息)$/.test(a))return"費用";if(/(債務|負債)$/.test(a))return"負債";if(/(債権|資産)$/.test(a))return"資産";return""}
function jrLineWhy(acct,side){const g=acctGroup(acct);if(!g)return"";
  if(g.endsWith("-")){const base=g==="資産-"?"資産のマイナス(評価勘定)":"純資産のマイナス";return side==="L"?`${base}が減る → 左`:`${base}が増える → 右`}
  const home=GSIDE[g];const inc=g==="収益"||g==="費用"?"発生":"増加";const dec=g==="収益"||g==="費用"?"取消":"減少";
  return side===(home==="左"?"L":"R")?`${g}の${inc} → ${side==="L"?"左":"右"}`:`${g}の${dec} → ${side==="L"?"左":"右"}`}
function rdMyText(s,v){
  if(v==null||v==="")return"(未回答)";
  try{
  if(s.t==="sort"||s.t==="mc")return esc(String(v));
  if(s.t==="calc")return`${yn(v)}円`;
  if(s.t==="lr"){const L=[],R=[];for(const i in v)(v[i]==="L"?L:R).push(s.ch[i]);return`左:${L.join("・")||"なし"} / 右:${R.join("・")||"なし"}`}
  if(s.t==="jr"){const L=[],R=[];for(let i=0;i<v.length;i+=2){if(!v[i]||!v[i].v)continue;(v[i].sd==="L"?L:R).push([v[i].v,+(v[i+1]&&v[i+1].v)||0])}
    return`<div class="rdja"><div>${L.map(x=>`${x[0]} ${yn(x[1])}`).join("<br>")||"—"}</div><div>${R.map(x=>`${x[0]} ${yn(x[1])}`).join("<br>")||"—"}</div></div>`}
  if(s.t==="spot")return`「${s.rows[v[0]][v[1]]}」を選んだ`;
  if(s.t==="tbl"){const[a,b]=rdTblScore(s,v);return`${a}/${b} か所 正解`}
  }catch(e){}
  return"";}
/* 問題の種類ごとに、考え方を順番に組み立てる */
function rdWhy(s){
  const out=[];
  if(s.t==="jr"){
    out.push("<b>① 取引で動いた勘定科目を書き出す</b>");
    s.L.forEach(x=>{const w=jrLineWhy(x[0],"L");out.push(`・${x[0]} ${yn(x[1])}円${w?` … <i>${w}</i>`:" … 左(借方)"}`)});
    s.R.forEach(x=>{const w=jrLineWhy(x[0],"R");out.push(`・${x[0]} ${yn(x[1])}円${w?` … <i>${w}</i>`:" … 右(貸方)"}`)});
    const sl=s.L.reduce((a,x)=>a+x[1],0),sr=s.R.reduce((a,x)=>a+x[1],0);
    out.push(`<b>② 左右の合計が一致するか確認</b>`,`左 ${yn(sl)}円 = 右 ${yn(sr)}円 ${sl===sr?"✓":""}`);
    out.push(`<small>覚え方:資産・費用は増えたら左、負債・純資産・収益は増えたら右。減ったときは反対側。</small>`)}
  else if(s.t==="sort"){const g=ACCT_X[s.acct]||ACCT[s.acct];out.push(`<b>${s.acct}</b> は <b>${g}</b> のグループ。`,`${g}は ${GSIDE[g]==="左"?"増えたら左(借方)、減ったら右":"増えたら右(貸方)、減ったら左"} に書く。`)}
  else if(s.t==="lr"){out.push("左(借方)に来るもの:"+s.L.map(a=>`${a}${acctGroup(a)?`(${acctGroup(a).replace("-","のマイナス")})`:""}`).join("・"),"右(貸方)に来るもの:"+s.R.map(a=>`${a}${acctGroup(a)?`(${acctGroup(a).replace("-","のマイナス")})`:""}`).join("・"))}
  else if(s.t==="calc"){out.push(`<b>求めるもの</b>:${s.label}`);if(s.ex)out.push(`<b>計算</b>:${s.ex}`);out.push(`<b>答え</b>:${yn(s.ans)}円`);out.push(`<small>電卓のコツ:式を区切って「M+」で足していくと、途中の数字を書き写さずにすむよ。</small>`)}
  else if(s.t==="tbl"){out.push("<b>空欄ぜんぶの正解</b>");s.rows.forEach((row,ri)=>row.forEach((c,ci)=>{if(c&&typeof c==="object")out.push(`・${rdRowName(s,ri)} / ${s.cols[ci]}:<b>${yn(c.a)}</b>`)}))}
  else if(s.t==="spot"){out.push(`まちがっている所:<b>「${s.rows[s.bad[0]][s.bad[1]]}」</b>`)}
  else if(s.t==="mc"){out.push(`正解:<b>${esc(String(s.ans))}</b>`);if(s.ch)out.push(`<small>ほかの選択肢:${s.ch.filter(c=>c!==s.ans).map(c=>esc(String(c))).join(" / ")}</small>`)}
  return out;}
function rdLessonOf(lid){if(!lid)return null;for(const R of [ROAD3,ROAD2,ROAD1])for(const ch of R)for(const l of ch.lessons)if(l.id===lid)return{l,ch};return null}
const _rdCards={};
function rdLessonCards(lid){if(_rdCards[lid])return _rdCards[lid];const x=rdLessonOf(lid);if(!x)return[];let c=[];try{c=x.l.make(0).filter(s=>s.t==="talk"&&s.card).map(s=>s.card)}catch(e){}return _rdCards[lid]=c}
const MTAGS=["計算ミス","借方・貸方が逆","勘定科目の取り違え","金額の読み違え","問題文の読み落とし","ルールを知らなかった","うっかり","まぐれ正解"];
function rdNotes(){const r=rdInit();r.notes=r.notes||[];return r.notes}

/* ===== よくあるミス(自動)+あなたのミス診断 ===== */
function exprOf(s){const ex=String(s.ex||"").replace(/<[^>]+>/g,"");
  const cands=ex.split(/[。、\n]|→/).map(seg=>seg.split("=")[0]).concat(ex.split("=").slice(0,-1));
  for(let raw of cands){raw=raw.replace(/[^\d,.()+\-−×÷*/%\s]/g," ").replace(/,(?=\d{3})/g,"").replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\s+/g,"").replace(/^[^\d(]+|[^\d)%]+$/g,"");
    raw=raw.replace(/(\d+(?:\.\d+)?)%/g,(m,n)=>`${n}%`);
    if(!/^[\d.+\-*/()%]+$/.test(raw)||!/[+\-*/]/.test(raw))continue;
    const js=raw.replace(/(\d+(?:\.\d+)?)%/g,(m,n)=>`(${n}/100)`).replace(/\)%/g,")/100");let v;try{v=Function(`return(${js})`)()}catch(e){continue}
    if(Math.abs(v-s.ans)<1.01)return raw}return null}
function numLabel(q,n){q=String(q||"").replace(/<[^>]+>/g,"");const f=yn(n);let i=q.indexOf(f);if(i<0)i=q.indexOf(String(n));if(i<0)return"";
  let pre=q.slice(Math.max(0,i-16),i).replace(/[\s@]+$/,"");pre=pre.split(/[、。,,::()()\n]/).pop().replace(/^(は|が|を|で|の|と)+/,"").replace(/(は|が|を|で|の|と)$/,"").trim();return pre.slice(-10)}
function calcMistakes(s){const raw=exprOf(s);if(!raw)return[];
  const tok=raw.match(/\d+(?:\.\d+)?%?|[+\-*/()]|%/g);if(!tok)return[];
  const toJs=t=>t.map(x=>/^\d.*%$/.test(x)?`(${x.slice(0,-1)}/100)`:x==="%"?"/100":x).join("");
  const ev=t=>{try{const v=Function(`return(${toJs(t)})`)();return isFinite(v)?Math.round(v):null}catch(e){return null}};
  const isN=x=>/^\d/.test(x||"");const nv=x=>parseFloat(x);
  const nm=i=>{const t=tok[i];if(/%$/.test(t))return t;const n=nv(t);const l=numLabel(s.q,n);return l?`${l}(${yn(n)})`:yn(n)};
  const out=[],seen=new Set([Math.round(s.ans)]);const push=(t,val,pri)=>{if(val==null||val<0||seen.has(val))return;seen.add(val);out.push({t,val:`${yn(val)}円`,n:val,pri})};
  tok.forEach((t,i)=>{if((t==="+"||t==="-")&&isN(tok[i+1])){const k=tok.slice();k[i]=t==="+"?"-":"+";push(`${nm(i+1)}を${t==="+"?"足すところを引いた":"引くところを足した"}`,ev(k),1)}});
  tok.forEach((t,i)=>{if((t==="+"||t==="-")&&isN(tok[i+1])&&!["*","/"].includes(tok[i+2])&&tok[i-1]!=="("){const k=tok.slice();k.splice(i,2);push(`${nm(i+1)}を入れ忘れた`,ev(k),2)}});
  tok.forEach((t,i)=>{if((t==="*"||t==="/")&&isN(tok[i+1])&&!/%$/.test(tok[i+1])){const k=tok.slice();k[i]=t==="*"?"/":"*";push(`${nm(i+1)}で${t==="*"?"かけるところを割った":"割るところをかけた"}`,ev(k),2)}});
  tok.forEach((t,i)=>{if(/%$/.test(t)){const k=tok.slice();k[i]=t.slice(0,-1);push(`${t}を${t.slice(0,-1)}倍のまま計算した(%を忘れた)`,ev(k),2);const k2=tok.slice();k2[i]=String(nv(t)/10)+"%";push(`${t}を${nv(t)/10}%と読みまちがえた`,ev(k2),3)}});
  {const m=tok.findIndex((t,i)=>t==="/"&&isN(tok[i+1])&&+tok[i+1]===12);if(m>0){const k=tok.slice();k.splice(m-2,4);push("月割(○/12)をし忘れた",ev(k),1)}}
  {const m=tok.findIndex((t,i)=>t==="/"&&isN(tok[i+1])&&+tok[i+1]===365);if(m>0){const k=tok.slice();k.splice(m-2,4);push("日割(○/365)をし忘れた",ev(k),1)}}
  {let bi=-1,bv=0;tok.forEach((t,i)=>{if(isN(t)&&!/%$/.test(t)&&nv(t)>=1000&&nv(t)>bv){bv=nv(t);bi=i}});if(bi>=0){const k=tok.slice();k[bi]=String(nv(tok[bi])/10);push(`${nm(bi)}の0をひとつ打ち忘れた`,ev(k),3)}}
  return out.sort((a,b)=>a.pri-b.pri).slice(0,3)}
function jrMistakes(s){const out=[],acc=new Set([...s.L,...s.R].map(x=>x[0])),dec=(s.ac||[]).filter(a=>!acc.has(a));
  out.push({t:"借方と貸方を逆にした",val:`左:${s.R.map(x=>x[0]).join("・")} / 右:${s.L.map(x=>x[0]).join("・")}`,k:"rev"});
  if(dec.length){const d=dec[0],gd=acctGroup(d);let tgt=[...acc].find(a=>acctGroup(a)===gd)||[...acc][0];out.push({t:`「${tgt}」と「${d}」を取り違えた`,val:`${d}は${gd||"別のグループ"}${gd&&acctGroup(tgt)===gd?"で、同じグループだからまぎらわしい":""}`,k:"dec",d})}
  const many=s.L.length>1?s.L:s.R.length>1?s.R:null;
  if(many){const x=many[many.length-1];out.push({t:`「${x[0]}」を書き忘れて、左右の合計がずれた`,val:`${x[0]} ${yn(x[1])}円が抜けると、片側が${yn(x[1])}円少なくなる`,k:"miss",a:x[0]})}
  else{const a=(s.am||[]).find(n=>n!==s.L[0][1]);if(a)out.push({t:"金額を読みまちがえた",val:`${yn(a)}円ではなく ${yn(s.L[0][1])}円`,k:"amt",n:a})}
  return out.slice(0,3)}
function myMistake(s,v,list){if(v==null)return-1;try{
  if(s.t==="calc"){const n=Math.round(+v);return list.findIndex(m=>m.n===n)}
  if(s.t==="jr"){const L=[],R=[],A=[];for(let i=0;i<v.length;i+=2){if(!v[i]||!v[i].v)continue;(v[i].sd==="L"?L:R).push(v[i].v);A.push(+(v[i+1]&&v[i+1].v)||0)}
    return list.findIndex(m=>m.k==="rev"?(L.length&&L.every(a=>s.R.some(x=>x[0]===a))&&R.every(a=>s.L.some(x=>x[0]===a))):m.k==="dec"?[...L,...R].includes(m.d):m.k==="miss"?![...L,...R].includes(m.a):m.k==="amt"?A.includes(m.n):false)}
  }catch(e){}return-1}
function mistakesHTML(s,v,ok){const list=s.t==="calc"?calcMistakes(s):s.t==="jr"?jrMistakes(s):[];if(!list.length)return"";const mi=ok?-1:myMistake(s,v,list);
  return`<div class="rdxs"><div class="rdxk">⚠ よくあるミス</div>${list.map((m,i)=>`<div class="mst ${i===mi?"mine":""}">${i===mi?`<div class="msm">⚠ あなたのミスはこれ!</div>`:""}<b>${i+1}. ${m.t}</b><span>${s.t==="calc"?"→ 答えが ":""}${m.val}${s.t==="calc"?" になる":""}</span></div>`).join("")}
   ${!ok&&mi<0&&s.t==="calc"?`<div class="rdxy"><small>どのパターンとも違うみたい。電卓の打ち間違いか、別の数字を使っていないか確かめてみよう。</small></div>`:""}</div>`}
/* ===== なぜ?(3級・2級:問題に出てくる言葉ごとの理由) ===== */
const TERMWHY={
 "時間外預入":"会社はもう預けたが、銀行がまだ記帳していない → <b>銀行の残高に足す</b>(帳簿は直さない)",
 "未取付小切手":"会社は小切手を渡して記帳済みだが、相手がまだ換金していない → <b>銀行の残高から引く</b>(帳簿は直さない)",
 "未渡小切手":"小切手を作って記帳したのに、相手に渡していない → <b>帳簿の当座預金を元に戻す(増やす)</b>",
 "連絡未通知":"銀行では動いたのに、会社が知らなかった → <b>帳簿を直す</b>",
 "誤記入":"会社の書きまちがい → <b>正しい金額との差だけ帳簿を直す</b>",
 "期首商品":"前の期から残っていた商品。今期に売れたとみなすので <b>売上原価に足す</b>(しいくり)",
 "期末商品":"今期末に売れ残った商品。今期の売上原価ではないので <b>売上原価から引く</b>(くりしい)",
 "売上原価":"売れた商品の仕入れ値。期首商品+当期仕入−期末商品",
 "残存価額":"使い終わったあとに残る価値。この分は減価償却しないので <b>取得原価から引いてから</b>割る",
 "耐用年数":"何年使えるか。1年分の減価償却費は (取得原価−残存価額)÷耐用年数",
 "定率法":"毎年「まだ償却していない残り」に償却率をかける。1年目が一番大きい",
 "月割":"1年分を12で割って、使った月数をかける",
 "貸倒引当金":"売掛金などが回収できなくなりそうな分の見積もり。<b>差額補充法</b>:必要な額−今ある残高だけ繰り入れる",
 "貸倒":"回収できなくなった。前期以前の債権なら引当金を先に使い、足りない分が貸倒損失",
 "前払":"お金は払ったが、まだサービスを受けていない分 → 費用から外して <b>資産(前払費用)</b>にする",
 "未払":"サービスは受けたが、まだ払っていない分 → <b>費用に足して負債(未払費用)</b>にする",
 "前受":"お金はもらったが、まだサービスをしていない分 → 収益から外して <b>負債(前受収益)</b>にする",
 "未収":"サービスはしたが、まだもらっていない分 → <b>収益に足して資産(未収収益)</b>にする",
 "消費税":"仕入で払った分は仮払消費税、売上で受け取った分は仮受消費税。決算で差額が未払消費税",
 "手形":"受け取ったら受取手形(資産)、振り出したら支払手形(負債)",
 "裏書":"持っている手形で支払う。受取手形が<b>減る</b>",
 "割引":"手形を期日前に銀行で現金化。割り引かれた利息分が手形売却損",
 "有価証券":"目的で科目が変わる:売買目的→時価で評価、満期保有→償却原価、子会社株式→取得原価",
 "償却原価":"額面と取得価額の差を、満期までの年数で少しずつ利息として足していく",
 "リース":"ファイナンス・リースは買ったのと同じ扱い → リース資産とリース債務を計上",
 "外貨":"取引した日のレートで記帳。決算日に、お金や債権債務(貨幣項目)だけ決算日レートに直す",
 "為替":"レートが動いた差は為替差損益",
 "税効果":"会計と税金でもうけの計算がズレる分を調整。将来税金が減る差→繰延税金資産",
 "法人税":"税引前利益に税率をかけた見込み額。中間で払った分は仮払法人税等として差し引く",
 "準備金":"配当するときに積み立てる。資本準備金+利益準備金が資本金の4分の1になるまで、配当の10分の1",
 "未達":"本店と支店の片方だけ記帳して、もう片方に届いていない取引。届いた側として記帳してから照合",
 "非支配株主":"子会社の株のうち親会社以外が持っている分。純資産のうちその割合が非支配株主持分",
 "のれん":"子会社を買った値段が、子会社の純資産(持分)より高い分",
 "仕掛品":"作りかけの製品。月末仕掛品は完成品換算量で計算",
 "完成品換算量":"作りかけを「完成品なら何個分か」に直した数。仕掛品の数量×進捗度",
 "配賦":"部門や製品にまとめてかかった費用を、基準(作業時間など)で分けること",
 "標準原価":"目標の原価。実際との差が原価差異(価格差異・数量差異など)",
 "損益分岐点":"利益がちょうど0になる売上高。固定費÷貢献利益率"};
function termWhyHTML(s,x){if(!x||!/^[ck]/.test(x.ch.id))return"";const q=String(s.q||"")+String(s.label||"");const hit=Object.keys(TERMWHY).filter(k=>q.includes(k));
  if(!hit.length)return"";return`<div class="rdxs"><div class="rdxk">🤔 なぜ?</div>${hit.slice(0,4).map(k=>`<div class="rdxy"><b>${k}</b>:${TERMWHY[k]}</div>`).join("")}</div>`}
/* ===== 図(3級・2級の仕訳はT字で見せる) ===== */
function jrFigHTML(s,x){if(s.t!=="jr"||!x||!/^[ck]/.test(x.ch.id))return"";const row=a=>`<div class="tfr"><span class="g g-${acctGroup(a[0]).replace("-","m")}">${acctGroup(a[0]).replace("-","−")||""}</span>${a[0]} <b>${yn(a[1])}</b></div>`;
  return`<div class="rdxs"><div class="rdxk">📊 図で見ると</div><div class="tfig"><div class="tfh"><span>借方(左)</span><span>貸方(右)</span></div><div class="tfb"><div>${s.L.map(row).join("")}</div><div>${s.R.map(row).join("")}</div></div></div></div>`}
/* ===== 似た問題をもう1問 ===== */
function similarStep(s){const x=rdLessonOf(s.lid);if(!x)return null;const sig=rvSig2(s);
  for(let k=0;k<8;k++){let st;try{st=x.l.make(2)}catch(e){return null}const c=st.find(z=>z.t===s.t&&(rvSig2(z)===sig||(s.t==="calc"&&z.label===s.label))&&JSON.stringify(z)!==JSON.stringify(s));if(c){c.lid=s.lid;return JSON.parse(JSON.stringify(c))}}return null}
/* くわしい解説シート(note を渡すと保存済みノートの編集) */
function rdDetail(s,v,ok,note){
  const old=$("#rdxp");if(old)old.remove();
  const x=rdLessonOf(s.lid),cards=rdLessonCards(s.lid);
  const why=rdWhy(s),tags=new Set(note?note.tags:[]);
  const el=document.createElement("div");el.id="rdxp";
  el.innerHTML=`<div class="rdxw"><div class="rdxh"><b>📖 くわしい解説</b><button class="x" id="rdxc">✕</button></div>
   ${x?`<div class="rdxl">第${x.ch.no}章 ・ ${esc(x.l.name)}</div>`:""}
   <div class="rdxs"><div class="rdxk">問題</div><div class="rdxq">${s.t==="sort"?`「${s.acct}」はどのグループ?`:s.q||""}</div></div>
   <div class="rdxcmp"><div class="${ok?"ok":"ng"}"><div class="rdxk">あなたの答え ${ok?"✓":"✕"}</div><div>${rdMyText(s,v)}</div></div><div class="ok"><div class="rdxk">正解</div><div>${rdAnswerText(s,v)}</div></div></div>
   <div class="rdxs"><div class="rdxk">考え方</div>${why.map(w=>`<div class="rdxy">${w}</div>`).join("")}${s.ex&&s.t!=="calc"?`<div class="rdxy">${s.ex}</div>`:""}</div>
   ${jrFigHTML(s,x)}${termWhyHTML(s,x)}${mistakesHTML(s,v,ok)}
   ${["calc","jr","lr","mc","sort"].includes(s.t)&&s.lid?`<button class="big sec" id="rdsim">🔁 似た問題で練習</button>`:""}
   ${cards.length?`<div class="rdxs"><div class="rdxk">このレッスンのポイント</div>${cards.map(c=>`<div class="rdcard sm"><div class="rdcnm">${c.n}${c.g?` <span class="rdg g-${c.g}">${c.g}</span>`:""}</div><div class="rdcd">${c.d}</div></div>`).join("")}</div>`:""}
   <div class="rdxs rdxn"><div class="rdxk">✏️ ${ok?"メモ(なぜ合ってた?迷った所は?)":"どうしてまちがえた?"}</div>
     <div class="rdxt">${MTAGS.map(t=>`<button data-t="${t}" class="${tags.has(t)?"on":""}">${t}</button>`).join("")}</div>
     <textarea id="rdxta" rows="3" maxlength="300" placeholder="例:貸倒引当金を資産だと思って左に書いてしまった">${note?esc(note.txt||""):""}</textarea>
     <button class="big" id="rdxsv">${note?"ノートを更新":"まちがいノートに保存"}</button><div class="rdxok" id="rdxok"></div></div>
  </div>`;
  document.body.appendChild(el);
  el.querySelectorAll(".rdxt button").forEach(b=>b.onclick=()=>{const t=b.dataset.t;tags.has(t)?tags.delete(t):tags.add(t);b.classList.toggle("on");se("key","IN")});
  el.querySelector("#rdxc").onclick=()=>el.remove();
  el.onclick=e=>{if(e.target===el)el.remove()};
  {const sb=el.querySelector("#rdsim");if(sb)sb.onclick=()=>{const st=similarStep(s);if(!st){toast("似た問題が見つからなかったよ");return}
    if(RD&&$("#rdov")&&!RD.exam){RD.steps.splice(RD.i+1,0,st);RD.total++;el.remove();toast("🔁 次に似た問題が出るよ!")}
    else{el.remove();const st2=similarStep(s);rdRun({kind:"rv",steps:[st].concat(st2?[st2]:[]),title:"似た問題で練習"})}}}
  el.querySelector("#rdxsv").onclick=()=>{
    const txt=el.querySelector("#rdxta").value.trim();
    if(!tags.size&&!txt){el.querySelector("#rdxok").textContent="理由をえらぶか、ひとこと書いてね";return}
    const N=rdNotes();
    if(note){note.tags=[...tags];note.txt=txt;note.up=Date.now()}
    else{const c=JSON.parse(JSON.stringify(s));N.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),at:Date.now(),gr:rdInit().grade||"3",lid:s.lid||"",ln:x?x.l.name:"",ok:!!ok,s:c,v:v==null?null:JSON.parse(JSON.stringify(v)),tags:[...tags],txt});
      if(N.length>150)N.length=150;note=N[0]}
    saveRec();se("ok",2);el.querySelector("#rdxok").textContent="📝 まちがいノートに保存したよ";el.querySelector("#rdxsv").textContent="ノートを更新";
    const nb=$("#rdnb");if(nb)nb.textContent="📝 ノートに保存済み";
    if(typeof el._saved==="function")el._saved();
  };
  return el;
}
function rdNoteScreen(tag){
  const N=rdNotes();const cnt={};N.forEach(n=>(n.tags||[]).forEach(t=>cnt[t]=(cnt[t]||0)+1));
  const list=tag?N.filter(n=>(n.tags||[]).includes(tag)):N;
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
  const strip=h=>String(h||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
  let html=`<button class="back" id="ntbk">← ロードにもどる</button><div class="pgh">📝 まちがいノート</div>
    <div class="ntsum">${N.length?`${N.length}件 ・ いちばん多いのは <b>${top[0]?top[0][0]:"—"}</b>`:"まだノートはありません。解説画面の「どうしてまちがえた?」から保存できるよ。"}</div>
    ${top.length?`<div class="nttags"><button class="${tag?"":"on"}" data-t="">すべて ${N.length}</button>${top.map(([t,c])=>`<button class="${tag===t?"on":""}" data-t="${t}">${t} ${c}</button>`).join("")}</div>`:""}
    ${list.length?`<button class="big" id="ntrun">📝 ノートの問題をもう一度とく(${Math.min(10,list.length)}問)</button>`:""}
    <div class="ntlist">${list.map(n=>{const d=new Date(n.at);return`<div class="ntc" data-id="${n.id}"><div class="ntm">${d.getMonth()+1}/${d.getDate()} ・ ${n.gr}級 ${esc(n.ln||"")}${n.ok?" ・ 正解":""}</div>
      <div class="ntq">${esc(strip(n.s.t==="sort"?`「${n.s.acct}」のグループ`:n.s.q)).slice(0,70)}</div>
      ${(n.tags||[]).length?`<div class="ntt">${n.tags.map(t=>`<span>${t}</span>`).join("")}</div>`:""}${n.txt?`<div class="ntx">${esc(n.txt)}</div>`:""}
      <div class="ntb"><button class="ntd" data-id="${n.id}">くわしく・編集</button><button class="ntdel" data-id="${n.id}">削除</button></div></div>`}).join("")}</div>`;
  app.innerHTML=shell("road",`<div class="title">${html}</div>`);bindShell();
  $("#ntbk").onclick=roadScreen;
  app.querySelectorAll(".nttags button").forEach(b=>b.onclick=()=>rdNoteScreen(b.dataset.t||""));
  app.querySelectorAll(".ntd").forEach(b=>b.onclick=()=>{const n=N.find(x=>x.id===b.dataset.id);if(!n)return;const el=rdDetail(n.s,n.v,n.ok,n);el._saved=()=>{}; el.querySelector("#rdxc").addEventListener("click",()=>rdNoteScreen(tag))});
  app.querySelectorAll(".ntdel").forEach(b=>b.onclick=()=>{if(!confirm("このノートを削除する?"))return;const i=N.findIndex(x=>x.id===b.dataset.id);if(i>=0)N.splice(i,1);saveRec();rdNoteScreen(tag)});
  const run=$("#ntrun");if(run)run.onclick=()=>rdRun({kind:"nt",ids:list.slice(0,10).map(n=>n.id)});
}
/* ================= デュオリンゴ風:バイブ・バッテリー・XPブースト・週間XP・自社広告・催促 ================= */
/* --- バイブ(Androidは vibrate、iOS18以降は switch の触覚フィードバックで代用) --- */
const HAPP={tap:[8],ok:[22],ng:[60,50,60],heal:[25,45,25,45,25,45,90],heart:[30,90,50],clear:[40,60,40,60,40,60,160],boost:[20,30,20,30,20,30,20,30,120],combo:[25,40,25,40,70]};
let _hapSw=null;
function hap(k){if(REC.hap===false)return;const p=HAPP[k]||[18];
  if(navigator.vibrate){try{if(navigator.vibrate(p))return}catch(e){}}
  try{if(!_hapSw){_hapSw=document.createElement("label");_hapSw.setAttribute("aria-hidden","true");_hapSw.style.cssText="position:fixed;left:-200px;top:0;opacity:0;pointer-events:none";_hapSw.innerHTML='<input type="checkbox" switch>';document.body.appendChild(_hapSw)}
    const n=Math.ceil(p.length/2);_hapSw.click();for(let i=1;i<n;i++)setTimeout(()=>_hapSw.click(),i*110)}catch(e){}}
/* --- バッテリー(ロード共通の体力) --- */
const BATT_MAX=5,BATT_REGEN=30*60*1000,BATT_COST=300;
function batt(){const b=REC.batt=REC.batt||{n:BATT_MAX,t:Date.now()};
  if(b.n>=BATT_MAX){b.t=Date.now();return b.n}
  const k=Math.floor((Date.now()-b.t)/BATT_REGEN);if(k>0){b.n=Math.min(BATT_MAX,b.n+k);b.t+=k*BATT_REGEN;if(b.n>=BATT_MAX)b.t=Date.now();saveRec()}return b.n}
function battAdd(d){batt();const b=REC.batt;if(b.n>=BATT_MAX&&d>0)return false;if(b.n>=BATT_MAX&&d<0)b.t=Date.now();b.n=Math.max(0,Math.min(BATT_MAX,b.n+d));saveRec();return true}
function battNext(){batt();const b=REC.batt;return b.n>=BATT_MAX?0:Math.max(0,BATT_REGEN-(Date.now()-b.t))}
function battHTML(){const n=batt();return`<span class="batt ${n<=1?"low":""}">${Array.from({length:BATT_MAX},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`}
function battModal(then){
  const m=modal(`<div class="tutm">${castFace("tencho","konwaku","tutf")}<h3>🪫 バッテリー切れ</h3>
    <div class="dwarn">まちがえるとバッテリーが減るよ。<b>3問連続で正解</b>すると1つ回復!<br>次の回復まで <b id="bnx">${fmtMS(Math.ceil(battNext()/1000))}</b>(30分で1つ)</div>
    ${rdInit().rv.length?`<button class="big" id="bpr">🃏 復習で回復する(正解ごとに+1)</button>`:""}
    <button class="big sec" id="bco">🪙${BATT_COST}で満タンにする(所持 ${REC.coins})</button><button class="big sec" id="bcl">あとで</button></div>`);
  const tk=setInterval(()=>{const e=m.querySelector("#bnx");if(!e){clearInterval(tk);return}e.textContent=fmtMS(Math.ceil(battNext()/1000));if(batt()>0){clearInterval(tk);m.remove();then&&then()}},1000);
  const p=m.querySelector("#bpr");if(p)p.onclick=()=>{m.remove();rdRun({kind:"rv"})};
  m.querySelector("#bco").onclick=()=>{if(REC.coins<BATT_COST){toast("コインが足りないよ");return}REC.coins-=BATT_COST;REC.batt={n:BATT_MAX,t:Date.now()};saveRec();hap("heal");m.remove();then&&then()};
  m.querySelector("#bcl").onclick=()=>m.remove();
}
/* --- XPブースト(時間限定2倍) --- */
function xpMul(){return REC.boost&&Date.now()<REC.boost.until?(REC.boost.mul||2):1}
function boostLeft(){return REC.boost?Math.max(0,REC.boost.until-Date.now()):0}
function giveBoost(min,why,mul,silent){const now=Date.now();mul=Math.max(mul||2,boostLeft()?(REC.boost.mul||2):0);REC.boost={until:Math.max(now,boostLeft()?REC.boost.until:now)+min*60000,why,mul};saveRec();hap("boost");se("win");boostBar();if(silent)return;
  const m=modal(`<div class="boostm"><div class="bst">⚡</div><h3>XPブースト獲得!</h3><div class="dwarn">${why}<br><b>${min}分間、もらえるXPが${mul}倍!</b><br>時間内にどんどん解こう!</div><button class="big" id="bgo">今すぐロードへ</button><button class="big sec" id="bok">あとで</button></div>`);
  m.querySelector("#bgo").onclick=()=>{m.remove();rdClose&&$("#rdov")?rdClose():navTo("road")};m.querySelector("#bok").onclick=()=>m.remove();boostBar()}
function boostBar(){
  let b=$("#boostbar");const left=boostLeft();
  if(!left){if(b)b.remove();return}
  if(!document.querySelector('.bnav')&&!$("#rdov")){if(b)b.style.display='none';return}
  if(b)b.style.display='';if(!b){b=document.createElement("div");b.id="boostbar";document.body.appendChild(b);b.onclick=()=>{if(!$("#rdov"))navTo("road")}}
  const warn=left<3*60000;b.className=warn?"warn":"";b.innerHTML=`⚡ XP${xpMul()}倍 <b>${fmtMS(Math.ceil(left/1000))}</b>${warn?" いそいで!":""}`;
  if(warn&&!boostBar._w){boostBar._w=1;hap("ng");toast("⚡ XPブーストがもうすぐ終わるよ!")}if(!warn)boostBar._w=0;
}
setInterval(boostBar,1000);
/* --- 週間XP --- */
function weekKey(d){d=new Date((d||new Date()).getTime()+9*3600e3);const day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return d.toISOString().slice(0,10)}
function wxp(){const k=weekKey();if(!REC.wxp||REC.wxp.wk!==k){if(REC.wxp&&REC.wxp.wk&&REC.wxp.xp>0)REC.lgPend={wk:REC.wxp.wk,lg:league()};else if(REC.wxp&&REC.wxp.wk)REC.league=Math.max(0,league()-1);REC.wxp={wk:k,xp:0}}return REC.wxp}



/* ================= ボス戦の特殊ルール ================= */
const BRULE={time:{i:"⏱",t:s=>`全体の制限時間 ${Math.round(s/60)}分`},qtime:{i:"⚡",t:s=>`1問 ${s}秒以内に答える`},ink:{i:"🖤",t:()=>"インク攻撃(ときどき問題が隠れる)"},heal:{i:"💚",t:()=>"まちがえるとボスが回復(問題が1問増える)"},hp2:{i:"💀",t:()=>"ミス2回で負け"}};
const BRULES={c2:{qtime:60},c3:{ink:1},c4:{time:240},c5:{qtime:50},c6:{heal:1},c7:{ink:1},c8:{time:210},c9:{heal:1},c10:{hp2:1},c11:{ink:1},c12:{heal:1},c13:{time:240},c14:{time:300,heal:1},
  k2:{qtime:70},k3:{time:300},k4:{hp2:1},k5:{ink:1},k6:{heal:1},k7:{qtime:50},k8:{ink:1},k9:{time:300},k10:{heal:1},k11:{ink:1},k12:{time:360,heal:1},k13:{qtime:70},k14:{heal:1},k15:{ink:1},k16:{time:360,hp2:1},
  j3:{qtime:90},j4:{hp2:1},j5:{ink:1},j6:{time:360},j7:{qtime:80},j8:{ink:1},j9:{heal:1},j10:{time:330},j11:{time:360,ink:1},j12:{time:420,heal:1},j13:{qtime:90},j14:{ink:1},j15:{heal:1},j16:{time:420,hp2:1,ink:1}};
function bossRule(){if(!RD||RD.o.kind!=="boss"||!boss3())return null;return BRULES[ROAD[RD.o.ci].id]||null}
function ruleHTML(R){if(!R)return"";return`<div class="brl">${Object.entries(R).map(([k,v])=>`<span>${BRULE[k].i} ${BRULE[k].t(v)}</span>`).join("")}</div>`}
function ruleStart(){const R=bossRule();if(!R||RD.rt)return;RD.rt={t0:Date.now()};if(R.hp2){RD.hp=RD.hp0=2}
  const me=RD;me.rtick=setInterval(()=>{if(RD!==me||!$("#rdov")||me.over||!me.rt){clearInterval(me.rtick);return}const R=bossRule();if(!R)return;
    let txt="";if(R.time){const left=R.time-(Date.now()-RD.rt.t0)/1000;txt=`⏱ ${fmtMS(Math.max(0,Math.ceil(left)))}`;if(left<=0){RD.over=1;clearInterval(RD.rtick);toast("⏱ 時間切れ!");return rdFail()}}
    if(R.qtime&&RD.qt0&&!$("#rdov .rdfb")){const ql=R.qtime-(Date.now()-RD.qt0)/1000;txt+=(txt?" ":"")+`⚡ ${Math.max(0,Math.ceil(ql))}`;if(ql<=0){RD.qt0=0;ruleTimeout()}}
    const el=$("#rdbtm");if(el){el.textContent=txt;el.classList.toggle("hot",/⏱ 0:[0-2]\d|⚡ [0-9]$/.test(txt))}},250)}
function ruleTimeout(){if(!RD)return;const s=RD.steps[RD.i];toast("⚡ 時間切れ!ミス1回");RD.ng++;RD.hp--;RD.combo=0;se("ng");hap("ng");bossReact(false);
  if(RD.hp<=0)return rdFail();RD.steps.splice(RD.i,1);RD.steps.push(s);rdRender()}
function ruleOnRender(){const R=bossRule();if(!R)return;ruleStart();
  const hd=$("#rdov .rdboss");if(hd&&!$("#rdbtm")){const t=document.createElement("span");t.id="rdbtm";t.className="rdbt";hd.appendChild(t)}
  if(R.qtime)RD.qt0=Date.now();
  if(R.ink&&RD.i>0&&Math.random()<.45)setTimeout(()=>{const q=$("#rdov .rdq");if(q&&!q.querySelector(".bink")){const k=document.createElement("div");k.className="bink";k.innerHTML=`<b>🖤 インク攻撃!</b><small>3回タップしてふき取ろう</small>`;q.style.position="relative";q.appendChild(k);let n=0;
    setTimeout(()=>{bossSay("見えないでしょ?");hap("ng")},200);k.onclick=e=>{e.stopPropagation();n++;hap("tap");k.style.opacity=String(1-n/3);if(n>=3)k.remove()}}},30)}
function ruleOnWrong(s){const R=bossRule();if(!R||!R.heal)return;const st=similarStep(s)||JSON.parse(JSON.stringify(s));delete st._seen;RD.steps.push(st);RD.total++;setTimeout(()=>{bossSay("ふふ、回復させてもらうよ");const bn=$("#rdov .rdboss");if(bn){bn.classList.remove("bheal");void bn.offsetWidth;bn.classList.add("bheal")}},300)}
/* ================= シェア画像 ================= */
function loadImg(src){return new Promise(res=>{if(!src){res(null);return}const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src})}
async function shareCard(o){
  const W=1080,H=1080,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,o.c1||"#2a0f3a");g.addColorStop(1,o.c2||"#0e1424");x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle="rgba(255,255,255,.06)";for(let i=0;i<14;i++){x.beginPath();x.arc(Math.random()*W,Math.random()*H,20+Math.random()*120,0,7);x.fill()}
  const im=await loadImg(o.img);if(im){const s=Math.min(520/im.width,520/im.height);x.drawImage(im,(W-im.width*s)/2,170,im.width*s,im.height*s)}
  x.textAlign="center";x.fillStyle="#ffd23f";x.font="900 96px sans-serif";x.fillText(o.title,W/2,800);
  x.fillStyle="#fff";x.font="800 46px sans-serif";x.fillText(o.sub||"",W/2,880);
  x.fillStyle="rgba(255,255,255,.7)";x.font="700 34px sans-serif";x.fillText(`${REC.name||"プレイヤー"} ・ ${new Date().toLocaleDateString("ja-JP")}`,W/2,950);
  x.fillStyle="#39ff9a";x.font="900 40px sans-serif";x.fillText("ボキバトル",W/2,110);
  x.fillStyle="rgba(255,255,255,.5)";x.font="600 28px sans-serif";x.fillText(location.host+location.pathname,W/2,1030);
  const blob=await new Promise(r=>c.toBlob(r,"image/png"));const file=new File([blob],"bokibattle.png",{type:"image/png"});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:`${o.title} ${o.sub||""} #ボキバトル`});return}}catch(e){if(e&&e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="bokibattle.png";a.click();toast("画像を保存したよ")}
/* ================= リーグ ================= */
const LEAGUES=["ブロンズ","シルバー","ゴールド","サファイア","ルビー","エメラルド","ダイヤ"],LG_UP=5,LG_DOWN=5;
const LGCOL=["#cd7f32","#c0c8d8","#ffd23f","#4a90ff","#ff4d6d","#2fd17f","#9fe8ff"];
function league(){return REC.league||0}
async function leagueSettle(){const p=REC.lgPend;if(!p)return;const sb=sbClient();if(!sb||!CLOUD.user)return;
  try{const{data,error}=await sb.from("xp_board").select("user_id,xp").eq("week",p.wk).eq("league",p.lg).order("xp",{ascending:false}).limit(200);if(error)throw error;
    delete REC.lgPend;const rows=data||[],mi=rows.findIndex(x=>x.user_id===CLOUD.user.id);if(mi<0){saveRec();return}
    const n=rows.length,my=rows[mi].xp;let d=0;if(mi<LG_UP&&my>0&&n>=3)d=1;else if((n>=10&&mi>=n-LG_DOWN)||my===0)d=-1;
    const nl=Math.max(0,Math.min(LEAGUES.length-1,p.lg+d));REC.league=nl;saveRec();
    modal(`<div class="tutm">${castFace("tencho",d>0?"nikkori":d<0?"konwaku":"tsujo","tutf")}<h3>${d>0?"🎉 昇格!":d<0?"😢 降格…":"🛡 残留"}</h3><div class="dwarn">先週は${LEAGUES[p.lg]}リーグで <b>${mi+1}位</b>(${n}人中)。<br>今週は <b style="color:${LGCOL[nl]}">${LEAGUES[nl]}リーグ</b> だよ。</div><button class="big" onclick="this.closest('.mdl').remove()">がんばる!</button></div>`)}catch(e){}}
/* ================= エラー自動記録 & 不具合報告 ================= */
const ERRLOG=[];let _errSent=0;
function errPush(msg,src){msg=String(msg||"").slice(0,300);if(!msg||/ResizeObserver|Script error/.test(msg))return;
  const e={m:msg,s:String(src||"").slice(0,200),t:Date.now(),nav:typeof NAV!=="undefined"?NAV:"",rd:typeof RD!=="undefined"&&RD?RD.o.kind+":"+(RD.steps[RD.i]||{}).t:""};
  if(ERRLOG.some(x=>x.m===e.m))return;ERRLOG.push(e);if(ERRLOG.length>20)ERRLOG.shift();errSend(e)}
async function errSend(e){if(_errSent>=10)return;const sb=typeof sbClient==="function"&&sbClient();if(!sb)return;_errSent++;
  try{await sb.from("err_log").insert({msg:e.m,src:e.s,ctx:`${e.nav}|${e.rd}`,ua:navigator.userAgent.slice(0,200),ver:document.documentElement.dataset.ver||""})}catch(x){}}
window.addEventListener("error",ev=>errPush(ev.message,(ev.filename||"")+":"+(ev.lineno||"")));
window.addEventListener("unhandledrejection",ev=>errPush("Promise: "+((ev.reason&&(ev.reason.message||ev.reason))||""),ev.reason&&ev.reason.stack));
function imgShrink(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",.7))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
function bugReport(){
  let img=null;
  const m=modal(`<div class="bugm"><h3>🐞 不具合・ご意見を送る</h3><div class="dwarn">どの画面で、何をしたら、どうなったか教えてね。スクショがあると助かるよ。</div>
    <textarea id="bgt" rows="4" maxlength="800" placeholder="例:ロードの第5章で電卓の=を押したら、答えが消えた"></textarea>
    <label class="bgimg"><input type="file" id="bgf" accept="image/*" hidden><span id="bgfl">📷 スクショを添付(任意)</span></label><img id="bgpv" alt="" hidden>
    <small class="bgi">端末の種類・アプリのバージョン・最近のエラー記録もいっしょに送られます(名前やメモの中身は送りません)</small>
    <button class="big" id="bgs">送信する</button><button class="big sec" id="bgx">やめる</button></div>`);
  m.querySelector("#bgf").onchange=async e=>{const f=e.target.files[0];if(!f)return;img=await imgShrink(f);if(img){const pv=m.querySelector("#bgpv");pv.src=img;pv.hidden=false;m.querySelector("#bgfl").textContent="📷 スクショを変更"}};
  m.querySelector("#bgx").onclick=()=>m.remove();
  m.querySelector("#bgs").onclick=async()=>{const t=m.querySelector("#bgt").value.trim();if(!t&&!img){toast("内容を書いてね");return}
    const info={ua:navigator.userAgent,scr:`${innerWidth}x${innerHeight}@${devicePixelRatio}`,standalone:matchMedia("(display-mode: standalone)").matches,nav:NAV,grade:rdInit().grade,lv:lvInfo().lv,eq:REC.eq,errs:ERRLOG.slice(-10)};
    const sb=sbClient();let ok=false;
    if(sb){try{const{error}=await sb.from("bug_reports").insert({msg:t.slice(0,800),img:img||null,info:JSON.stringify(info).slice(0,4000),ver:document.documentElement.dataset.ver||"",uid:CLOUD.user?CLOUD.user.id:null});ok=!error}catch(e){}}
    if(ok){m.remove();toast("送信したよ。ありがとう!");hap("heal")}
    else{try{await navigator.clipboard.writeText(t+"\n\n"+JSON.stringify(info));toast("送れなかったので、内容をコピーしたよ")}catch(e){toast("送れなかったよ…")}}};
}
/* ================= 忘れたころに復習(間隔反復) ================= */
const SRS_IV=[1,3,7,14,30];
function srsList(){const r=rdInit();r.srs=r.srs||[];return r.srs}
function srsKey(s){return(s.t||"")+"|"+(s.acct||"")+"|"+String(s.q||"").slice(0,80)}
function srsAdd(s){if(!s||["talk","tbl","spot"].includes(s.t))return;const L=srsList(),k=srsKey(s);if(L.some(x=>x.k===k))return;
  const c=JSON.parse(JSON.stringify(s));delete c._seen;L.push({k,s:c,lv:0,due:Date.now()+864e5,ch:rvChOf(s)});if(L.length>200){L.sort((a,b)=>b.lv-a.lv||a.due-b.due);L.splice(0,L.length-200)}}
function srsDue(){const now=Date.now();return srsList().filter(x=>x.due<=now)}
function srsResult(s,ok){const L=srsList(),c=L.find(x=>x.k===s._srs);if(!c)return;if(ok){c.lv=Math.min(SRS_IV.length,c.lv+1);if(c.lv>=SRS_IV.length){L.splice(L.indexOf(c),1);return}c.due=Date.now()+SRS_IV[c.lv]*864e5}else{c.lv=0;c.due=Date.now()+864e5}}
/* ================= 苦手分析 ================= */
const MTYPE={sign:"+と−の取り違え",omit:"数字の入れ忘れ",tsuki:"月割・日割のし忘れ",pct:"%の扱い",keta:"桁の打ち間違い",mul:"かけ算・割り算の取り違え",rev:"借方・貸方が逆",dec:"勘定科目の取り違え",miss:"仕訳の書き忘れ",amt:"金額の読み違え",other:"そのほか"};
function mtypeOf(s,v){try{if(s.t==="calc"){const L=calcMistakes(s),i=myMistake(s,v,L);if(i<0)return"other";const t=L[i].t;return/足すところ|引くところ/.test(t)?"sign":/入れ忘れ/.test(t)?"omit":/月割|日割/.test(t)?"tsuki":/%/.test(t)?"pct":/0をひとつ/.test(t)?"keta":/かける|割る/.test(t)?"mul":"other"}
  if(s.t==="jr"){const L=jrMistakes(s),i=myMistake(s,v,L);return i<0?"other":L[i].k}}catch(e){}return"other"}
function statRec(s,ok,v){if(!s||!s.lid||s._seen||["talk"].includes(s.t))return;s._seen=1;const r=rdInit();r.stat=r.stat||{};const st=r.stat[s.lid]=r.stat[s.lid]||{n:0,ok:0};st.n++;if(ok)st.ok++;
  if(!ok){r.mtype=r.mtype||{};const k=mtypeOf(s,v);r.mtype[k]=(r.mtype[k]||0)+1}}
function weakScreen(){
  const r=rdInit(),st=r.stat||{},mt=r.mtype||{};
  const chs=ROAD.map(ch=>{let n=0,ok=0;ch.lessons.forEach(l=>{const x=st[l.id];if(x){n+=x.n;ok+=x.ok}});return{ch,n,ok,p:n?ok/n:null}});
  const ls=[];ROAD.forEach((ch,ci)=>ch.lessons.forEach((l,li)=>{const x=st[l.id];if(x&&x.n>=3)ls.push({ch,ci,li,l,p:x.ok/x.n,n:x.n})}));ls.sort((a,b)=>a.p-b.p);
  const mts=Object.entries(mt).filter(([k])=>k!=="other").sort((a,b)=>b[1]-a[1]);const tot=Object.values(mt).reduce((a,b)=>a+b,0);
  const worst=ls[0],wm=mts[0];
  app.innerHTML=shell("road",`<div class="title"><button class="back" id="bk">← もどる</button><div class="pgh">📈 苦手分析</div>
    ${!ls.length&&!tot?`<div class="frlog">${castFace("tencho","nikkori","tutf")}<p>まだデータが少ないよ。レッスンをいくつか解くと、ここに苦手が出てくるからね。</p></div>`:
    `<div class="wkhd">${castFace("tencho","tsujo","tutf")}<div>${worst?`いちばん苦手なのは <b>「${esc(worst.l.name)}」</b>(正答率${Math.round(worst.p*100)}%)だねぇ。`:""}${wm?`<br>ミスで多いのは <b>${MTYPE[wm[0]]}</b>(${wm[1]}回)。`:""}${wm&&WKTIP[wm[0]]?`<br><small>${WKTIP[wm[0]]}</small>`:""}</div></div>
    ${ls.length?`<h3 class="h3">🎯 苦手なレッスン</h3>${ls.slice(0,4).map(x=>`<div class="wkl"><div><b>${esc(x.l.name)}</b><small>第${x.ch.no}章 ・ ${x.n}問中 正答率${Math.round(x.p*100)}%</small></div><button class="frbtn go" data-ci="${x.ci}" data-li="${x.li}">練習</button></div>`).join("")}`:""}
    ${mts.length?`<h3 class="h3">⚠ ミスの種類</h3>${mts.slice(0,6).map(([k,n])=>`<div class="wkm"><span>${MTYPE[k]}</span><div class="wkb"><i style="width:${Math.round(n/mts[0][1]*100)}%"></i></div><b>${n}</b></div>`).join("")}`:""}
    <h3 class="h3">📚 章ごとの正答率</h3>${chs.map(c=>`<div class="wkm"><span>第${c.ch.no}章 ${esc(c.ch.title)}</span><div class="wkb ${c.p==null?"none":""}"><i style="width:${c.p==null?0:Math.round(c.p*100)}%;background:${c.p==null?"":c.p<.6?"#ff5d6c":c.p<.8?"#ffd23f":"#39ff9a"}"></i></div><b>${c.p==null?"—":Math.round(c.p*100)+"%"}</b></div>`).join("")}`}</div>`);bindShell();
  $("#bk").onclick=()=>navTo("road");
  app.querySelectorAll(".wkl button").forEach(b=>b.onclick=()=>{const ci=+b.dataset.ci,li=+b.dataset.li;if(!rdUnlocked(ci,li)){toast("まだ開いていないレッスンだよ");return}rdRun({kind:"lesson",ci,li})});
}
const WKTIP={sign:"足すか引くかは、「その項目がどっち側のズレか」を先に考えてから式を作ろう。",omit:"計算する前に、問題文の数字に✏️で印をつけて、使い終わったら消していこう。",tsuki:"「○か月分」「期中に取得」と書いてあったら、まず /12 を思い出して。",
  pct:"%は100で割った数。2%なら×0.02、電卓なら「×2%」でもOK。",keta:"大きい数字は「00」キーと、3桁ごとのカンマで確かめよう。",mul:"「1個あたり」→割る、「◯個分」→かける。",
  rev:"資産・費用は増えたら左。迷ったら「現金が増えた?減った?」から考えよう。",dec:"似た名前の科目は、資産か負債かを先に決めると取り違えにくいよ。",miss:"仕訳が終わったら、左右の合計が同じか必ず確かめよう。",amt:"問題文の金額を、もう一度指でなぞって確認しよう。"};
/* ================= 試験日カウントダウン ================= */
function examGoal(){const x=REC.examDay;if(!x||!x.d)return null;const d=Math.ceil((new Date(x.d+"T09:00:00")-Date.now())/864e5);const R=x.g==="2"?ROAD2:x.g==="1"?ROAD1:ROAD3,r=rdInit();
  const left=[];R.forEach(ch=>ch.lessons.forEach(l=>{if(!r.done[l.id])left.push({ch,l})}));const bosses=R.filter(ch=>!r.boss[ch.id]).length;
  return{d,g:x.g,left:left.length,bosses,per:d>0?Math.ceil(left.length/Math.max(1,d-3)):left.length,next:left.slice(0,1)[0],R}}
function examCardHTML(){const e=examGoal();if(!e)return`<button class="xpc exd" id="exd"><span>🎯 試験日を設定する</span><span>毎日の目標を逆算 ›</span></button>`;
  if(e.d<0)return`<button class="xpc exd" id="exd"><span>🎯 日商${e.g}級の試験日が過ぎたよ</span><span>おつかれさま!次を設定 ›</span></button>`;
  const fin=e.left===0;const msg=e.d<=7?`いよいよ本番。<b>模擬試験</b>で時間配分の練習をしよう`:fin?`ロードは全部クリア!模擬試験と復習カードで仕上げよう`:`1日 <b>${e.per}レッスン</b> で、試験の3日前に全部終わるよ${e.next?`<br><small>次:第${e.next.ch.no}章「${esc(e.next.l.name)}」</small>`:""}`;
  return`<button class="exc ${e.d<=7?"hot":""}" id="exd"><div class="exn"><small>日商${e.g}級 本番まで</small><b>${e.d===0?"今日!":e.d+"日"}</b></div><div class="exm">${msg}</div></button>`}
function examSet(){const x=REC.examDay||{g:rdInit().grade||"3",d:""};
  const m=modal(`<div class="bugm"><h3>🎯 試験日を設定</h3><div class="seg" id="exg">${["3","2","1"].map(g=>`<button data-g="${g}" class="${x.g===g?"on":""}">${g}級</button>`).join("")}</div>
    <input type="date" id="exdt" value="${x.d||""}" class="exdt"><small class="bgi">統一試験(2月・6月・11月)やネット試験の受験日を入れてね</small>
    <button class="big" id="exok">決定</button>${REC.examDay?`<button class="big sec" id="exdel">試験日を消す</button>`:""}<button class="big sec" id="exx">とじる</button></div>`);
  let g=x.g;m.querySelectorAll("#exg button").forEach(b=>b.onclick=()=>{g=b.dataset.g;m.querySelectorAll("#exg button").forEach(z=>z.classList.toggle("on",z===b))});
  m.querySelector("#exok").onclick=()=>{const d=m.querySelector("#exdt").value;if(!d){toast("日付を選んでね");return}REC.examDay={g,d};saveRec();m.remove();navTo(NAV)};
  const dl=m.querySelector("#exdel");if(dl)dl.onclick=()=>{delete REC.examDay;saveRec();m.remove();navTo(NAV)};m.querySelector("#exx").onclick=()=>m.remove()}
/* ================= フレンド(片方向フォロー) ================= */
const FR={list:[],busy:false,last:0,inboxT:0};
function frPriv(){REC.priv=REC.priv||{road:true,seen:true};return REC.priv}
function frStreak(){const r=rdInit(),y=new Date(Date.now()-864e5).toDateString();return(r.st.d===new Date().toDateString()||r.st.d===y)?(r.st.n||0):0}
function frRoad(){const r=rdInit(),g=r.grade==="2"?"2級":r.grade==="1"?"1級":"3級";const ci=ROAD.findIndex(c=>!r.boss[c.id]);return ci<0?`${g} 全章クリア`:`${g} 第${ROAD[ci].no}章`}
async function frSync(){const sb=sbClient();if(!sb||!CLOUD.user)return null;const w=wxp();
  try{const{data,error}=await sb.rpc("upsert_profile",{p_name:(REC.name||"プレイヤー").slice(0,10),p_av:REC.av||"",p_lv:lvInfo().lv,p_streak:frStreak(),p_week:w.wk,p_wxp:w.xp,p_road:frPriv().road?frRoad():null,p_show_seen:frPriv().seen!==false});
    if(error)throw error;if(data&&REC.frCode!==data){REC.frCode=data;saveRec()}return data}catch(e){FR.err=e;return null}}
function agoTxt(t){if(!t)return"";const m=Math.floor((Date.now()-Date.parse(t))/60000);return m<5?"🟢 オンライン":m<60?`${m}分前`:m<1440?`${Math.floor(m/60)}時間前`:`${Math.floor(m/1440)}日前`}
async function frLoad(){const sb=sbClient();if(!sb||!CLOUD.user)return[];
  const{data:fl,error}=await sb.from("follows").select("followee").eq("follower",CLOUD.user.id);if(error)throw error;
  const ids=(fl||[]).map(x=>x.followee);if(!ids.length){FR.list=[];return[]}
  const{data:ps,error:e2}=await sb.from("profiles").select("user_id,code,name,av,lv,streak,week,wxp,road,last_seen").in("user_id",ids);if(e2)throw e2;
  FR.list=ps||[];return FR.list}
async function frFollow(code){const sb=sbClient();if(!sb||!CLOUD.user)return"login";code=String(code||"").toUpperCase().replace(/\s/g,"");if(!/^BK-?[A-Z0-9]{4}$/.test(code))return"bad";if(!code.includes("-"))code="BK-"+code.slice(2);
  const{data,error}=await sb.from("profiles").select("user_id,name").eq("code",code).maybeSingle();if(error)return"err";if(!data)return"none";if(data.user_id===CLOUD.user.id)return"me";
  const{error:e2}=await sb.from("follows").insert({follower:CLOUD.user.id,followee:data.user_id});if(e2&&!/duplicate|23505/.test(e2.code+e2.message))return"err";return{ok:1,name:data.name}}
async function frUnfollow(uid){const sb=sbClient();if(!sb||!CLOUD.user)return;await sb.from("follows").delete().eq("follower",CLOUD.user.id).eq("followee",uid)}
async function frCheer(uid,kind,room){const sb=sbClient();if(!sb||!CLOUD.user)return"login";const{data,error}=await sb.rpc("send_cheer",{p_to:uid,p_kind:kind,p_room:room||null});if(error)return"err";return data}
const CHEER={nice:{i:"👏",t:"ナイス!",m:n=>`<b>${n}</b>から「👏 ナイス!」が届いたよ。いい友達だねぇ`},nudge:{i:"🔥",t:"今日まだだよ!",m:n=>`<b>${n}</b>から「🔥 今日まだだよ!」って催促が来てるよ。ほら、1レッスンやっときな`},battle:{i:"⚔",t:"対戦しよう",m:n=>`<b>${n}</b>から対戦の申し込みだよ!`}};
async function frInbox(force){const sb=sbClient();if(!sb||!CLOUD.user||document.querySelector(".mdl")||$("#rdov")||(typeof G!=="undefined"&&G&&G.running))return;
  if(!force&&Date.now()-FR.inboxT<45000)return;FR.inboxT=Date.now();
  try{const{data}=await sb.from("cheers").select("id,from_id,kind,room,created_at").eq("to_id",CLOUD.user.id).eq("seen",false).order("created_at",{ascending:true}).limit(10);
    if(!data||!data.length)return;const ids=[...new Set(data.map(x=>x.from_id))];
    const{data:ps}=await sb.from("profiles").select("user_id,name,av").in("user_id",ids);const nm={};(ps||[]).forEach(p=>nm[p.user_id]=p);
    await sb.from("cheers").update({seen:true}).in("id",data.map(x=>x.id));
    const live=data.filter(x=>x.kind!=="battle"||Date.now()-Date.parse(x.created_at)<10*60000);if(!live.length)return;
    const bt=live.filter(x=>x.kind==="battle").pop(),rest=live.filter(x=>x.kind!=="battle");
    const rows=rest.map(x=>{const p=nm[x.from_id]||{name:"だれか"};return`<div class="frmsg"><img src="${avSrc(p.av)}" alt=""><span>${CHEER[x.kind].m(esc(p.name))}</span></div>`}).join("");
    const bp=bt?nm[bt.from_id]||{name:"だれか"}:null;
    const m=modal(`<div class="tutm">${castFace("tencho",bt?"bikkuri":"nikkori","tutf")}<h3>📮 フレンドから届いたよ</h3>${rows}
      ${bt?`<div class="frmsg bt"><img src="${avSrc(bp.av)}" alt=""><span>${CHEER.battle.m(esc(bp.name))}</span></div><button class="big" id="frjoin">⚔ 対戦に参加する</button>`:""}
      <button class="big sec" id="frok">${bt?"あとで":"ありがとう!"}</button></div>`);hap("heal");se("item");
    if(bt)m.querySelector("#frjoin").onclick=()=>{m.remove();lobby(bt.room,REC.name||"プレイヤー")};
    m.querySelector("#frok").onclick=()=>m.remove();
  }catch(e){}}
setInterval(()=>{if(document.visibilityState==="visible")frInbox()},60000);
async function frScreen(){
  app.innerHTML=shell("home",`<div class="title"><button class="back" id="bk">← もどる</button><div class="pgh">👥 フレンド</div><div id="frbox"><div class="ls">読み込み中…</div></div></div>`);bindShell();
  $("#bk").onclick=()=>navTo("home");const box=$("#frbox"),sb=sbClient();
  if(!sb){box.innerHTML=`<div class="ls">オンラインにつながらないので、フレンドを使えません</div>`;return}
  if(!CLOUD.user){box.innerHTML=`<div class="frlog">${castFace("tencho","nikkori","tutf")}<p>フレンド機能は<b>Googleログイン</b>した人どうしで使えるよ。ログインすると、あなたのフレンドコードがもらえるからね。</p><button class="big" id="frlg">☁️ Googleでログイン</button></div>`;$("#frlg").onclick=cloudLogin;return}
  const code=await frSync()||REC.frCode;let list=[];
  try{list=await frLoad()}catch(e){box.innerHTML=`<div class="ls">フレンドを読み込めませんでした${e&&e.code==="42P01"?"(サーバーにフレンド用の表がまだありません)":""}<br><small class="mono">${esc(String(e&&(e.code||e.message)||e))}</small></div>`;return}
  if(!$("#frbox"))return;
  const w=wxp(),meRow={user_id:CLOUD.user.id,name:REC.name||"あなた",av:REC.av||"",wxp:w.xp,week:w.wk,me:1};
  const rank=[meRow].concat(list.map(f=>({...f,wxp:f.week===w.wk?f.wxp:0}))).sort((a,b)=>b.wxp-a.wxp),mi=rank.findIndex(x=>x.me);
  const nextTxt=mi>0?`🔥 あと <b>${rank[mi-1].wxp-rank[mi].wxp+1} XP</b> で ${esc(rank[mi-1].name)} を抜ける!`:rank.length>1?"👑 フレンドの中で今週1位!":"";
  box.innerHTML=`
    <div class="frme"><div><small>あなたのフレンドコード</small><b class="mono" id="frcode">${esc(code||"取得中…")}</b></div><button class="frbtn" id="frshare">📤 共有</button></div>
    <div class="fradd"><input id="frin" placeholder="友達のコード(BK-XXXX)" maxlength="7" autocapitalize="characters"><button class="frbtn go" id="frgo">追加</button></div>
    ${list.length?`<h3 class="h3">🏆 今週のフレンドランキング</h3>${nextTxt?`<div class="xpn">${nextTxt}</div>`:""}
      <div class="rklist">${rank.map((x,i)=>`<div class="rkrow ${x.me?"me":""} ${i<3?"top":""}"><span class="rkn">${["🥇","🥈","🥉"][i]||i+1}</span><img src="${avSrc(x.av)}" alt=""><b>${esc(x.name)}</b><span class="rkp mono">${x.wxp} XP</span></div>`).join("")}</div>
      ${(()=>{const tgt=150*(1+Math.min(3,list.length)),sum=rank.reduce((a,x)=>a+(x.wxp||0),0),fq=REC.fq&&REC.fq.wk===w.wk?REC.fq:{wk:w.wk,got:0},done=sum>=tgt;
        return`<div class="fq"><div class="fqh">🤝 フレンドクエスト<span>${Math.min(sum,tgt)} / ${tgt} XP</span></div><div class="fqb"><i style="width:${Math.min(100,sum/tgt*100)}%"></i></div>
        <small>今週、フォロー中のみんなと合わせて${tgt}XPを集めよう(月曜にリセット)</small>${done&&!fq.got?`<button class="big" id="fqget">🎁 ごほうび:ガチャチケット×2</button>`:fq.got?`<small style="display:block;color:#39ff9a">✓ 今週のごほうび受け取りずみ</small>`:""}</div>`})()}
      <h3 class="h3">👥 フォロー中(${list.length}人)</h3>
      ${list.map(f=>`<div class="frcard" data-u="${f.user_id}"><div class="frtop"><img src="${avSrc(f.av)}" alt=""><div class="frinfo"><b>${esc(f.name)}</b><small>Lv.${f.lv} ・ 🔥${f.streak}日 ・ 今週 ${f.week===w.wk?f.wxp:0} XP</small><small>${f.road?`📍 ${esc(f.road)}`:""}${f.road&&f.last_seen?" ・ ":""}${f.last_seen?agoTxt(f.last_seen):""}</small></div><button class="frx" data-un="${f.user_id}" aria-label="フォローをやめる">⋯</button></div>
        <div class="fract"><button data-c="nice">👏 ナイス</button><button data-c="nudge">🔥 催促</button><button data-c="battle">⚔ 対戦</button></div></div>`).join("")}`
    :`<div class="frlog">${castFace("tencho","nikkori","tutf")}<p>まだだれもフォローしていないよ。友達のコードを入れるか、あなたのコードを送ってみよう!</p></div>`}`;
  $("#frshare").onclick=async()=>{const url=location.origin+location.pathname+"?f="+encodeURIComponent(code||"");const txt=`ボキバトルでフォローしてね!フレンドコード:${code}`;
    try{if(navigator.share){await navigator.share({title:"ボキバトル",text:txt,url});return}}catch(e){return}
    try{await navigator.clipboard.writeText(txt+"\n"+url);toast("コピーしたよ")}catch(e){toast(code)}};
  const add=async()=>{const v=$("#frin").value;const r=await frFollow(v);
    if(r&&r.ok){toast(`${r.name} をフォローしたよ!`);hap("heal");frScreen()}else toast({login:"ログインしてね",bad:"コードの形がちがうよ(例 BK-7F3Q)",none:"そのコードの人は見つからなかったよ",me:"それはあなたのコードだよ",err:"うまく追加できなかったよ"}[r]||"エラー")};
  $("#frgo").onclick=add;{const g=$("#fqget");if(g)g.onclick=()=>{REC.fq={wk:w.wk,got:1};REC.tix=(REC.tix||0)+2;saveRec();hap("clear");se("win");toast("🎟️ ガチャチケット×2 ゲット!");frScreen()}}$("#frin").onkeydown=e=>{if(e.key==="Enter")add()};
  box.querySelectorAll(".frcard").forEach(c=>{const uid=c.dataset.u;
    c.querySelectorAll(".fract button").forEach(b=>b.onclick=async()=>{const k=b.dataset.c;
      if(k==="battle"){const room=newCode();const r=await frCheer(uid,"battle",room);if(r==="ok"){toast("招待を送ったよ!部屋で待とう");lobby(room,REC.name||"プレイヤー")}else toast(r==="wait"?"少し待ってからもう一度":"送れなかったよ");return}
      const r=await frCheer(uid,k);toast(r==="ok"?`${CHEER[k].i} ${CHEER[k].t} を送ったよ`:r==="wait"?"同じ相手には6時間に1回までだよ":"送れなかったよ");if(r==="ok"){hap("tap");b.disabled=true}})});
  box.querySelectorAll(".frx").forEach(b=>b.onclick=async()=>{if(!confirm("フォローをやめますか?"))return;await frUnfollow(b.dataset.un);frScreen()});
}
/* 共有リンク ?f=BK-XXXX から開いたとき */
function frFromUrl(){const m=location.search.match(/[?&]f=([^&]+)/);if(!m)return;const code=decodeURIComponent(m[1]);try{history.replaceState(null,"",location.pathname)}catch(e){}REC._pendF=code}
async function frPending(){const code=REC._pendF;if(!code||!CLOUD.user)return;delete REC._pendF;const r=await frFollow(code);if(r&&r.ok)toast(`${r.name} をフォローしたよ!`)}
frFromUrl();
async function xpUpload(){
  const sb=sbClient();if(!sb||!CLOUD.user)return;const w=wxp();
  try{let{error}=await sb.rpc("submit_xp2",{p_week:w.wk,p_xp:w.xp,p_total:REC.xp||0,p_name:(REC.name||"プレイヤー").slice(0,10),p_av:REC.av||"",p_league:league()});
    if(error&&/PGRST202|42883/.test(error.code||""))({error}=await sb.rpc("submit_xp",{p_week:w.wk,p_xp:w.xp,p_total:REC.xp||0,p_name:(REC.name||"プレイヤー").slice(0,10),p_av:REC.av||""}));
    if(error&&/PGRST202|42883/.test(error.code||""))await sb.from("xp_board").upsert({week:w.wk,user_id:CLOUD.user.id,name:(REC.name||"プレイヤー").slice(0,10),av:REC.av||"",xp:w.xp,total:REC.xp||0,updated_at:new Date().toISOString()})}catch(e){}
}
let _xpUpT=0;function xpUploadSoon(){clearTimeout(_xpUpT);_xpUpT=setTimeout(()=>{xpUpload();frSync()},12000)}
async function xpBoard(){
  const w=wxp();
  app.innerHTML=shell("home",`<div class="title"><button class="back" id="bk">← もどる</button><div class="pgh">🏆 週間XPランキング</div><div class="lgb" style="--lc:${LGCOL[league()]}">🛡 ${LEAGUES[league()]}リーグ<small>上位${LG_UP}人は昇格・下位${LG_DOWN}人は降格</small></div>
    <div class="rksea">${w.wk.slice(5).replace("-","/")}〜 の1週間(毎週月曜にリセット)</div>
    <div class="rkme">今週のあなた:<b>${w.xp} XP</b> ・ 累計 ${REC.xp||0} XP${xpMul()>1?` ・ <b style="color:#ffd23f">⚡2倍中</b>`:""}</div>
    <div id="xpn" class="xpn"></div><div id="rklist" class="rklist"><div class="ls">読み込み中…</div></div></div>`);bindShell();
  $("#bk").onclick=()=>navTo("home");
  const box=$("#rklist"),sb=sbClient();
  if(!sb){box.innerHTML=`<div class="ls">オンラインにつながらないのでランキングを表示できません</div>`;return}
  if(CLOUD.user)await xpUpload();
  let rows=[];
  await leagueSettle();
  try{let q=sb.from("xp_board").select("user_id,name,av,xp").eq("week",w.wk);let{data,error}=await q.eq("league",league()).order("xp",{ascending:false}).limit(30);
    if(error&&/42703|column/.test((error.code||"")+(error.message||""))){({data,error}=await sb.from("xp_board").select("user_id,name,av,xp").eq("week",w.wk).order("xp",{ascending:false}).limit(30))}
    if(error)throw error;rows=data||[]}
  catch(e){box.innerHTML=`<div class="ls">ランキングを読み込めませんでした${e&&e.code==="42P01"?"(サーバーにXPランキングの表がまだありません)":""}<br><small class="mono">${esc(String(e&&(e.code||e.message)||e))}</small></div>`;return}
  if(!$("#rklist"))return;const me=CLOUD.user&&CLOUD.user.id,mi=rows.findIndex(x=>x.user_id===me);
  const nx=$("#xpn");if(nx)nx.innerHTML=mi>0?`🔥 あと <b>${rows[mi-1].xp-rows[mi].xp+1} XP</b> で ${mi}位(${esc(rows[mi-1].name)})を抜ける!`:mi===0?"👑 いまあなたが1位!このまま逃げ切ろう":"";
  box.innerHTML=(CLOUD.user?"":`<button class="cnudge" id="rklog">☁️ Googleでログインするとランキングにのるよ <b>›</b></button>`)+
    (rows.length?rows.map((x,i)=>`${i===LG_UP&&rows.length>LG_UP?`<div class="lgz up">▲ ここまで昇格ゾーン</div>`:""}${i===rows.length-LG_DOWN&&rows.length>=10?`<div class="lgz dn">▼ ここから降格ゾーン</div>`:""}<div class="rkrow ${x.user_id===me?"me":""} ${i<3?"top":""}"><span class="rkn">${["🥇","🥈","🥉"][i]||i+1}</span><img src="${avSrc(x.av)}" alt=""><b>${esc(x.name||"?")}</b><span class="rkp mono">${x.xp} XP</span></div>`).join(""):`<div class="ls">今週はまだ誰ものっていません。最初の1人になろう!</div>`);
  const lg=$("#rklog");if(lg)lg.onclick=cloudLogin;
}
/* --- 自社広告(あとで連続記録が長い人だけ他社広告に切り替えられる) --- */
const EXT_ADS=false,EXT_ADS_STREAK=7;
const ADS=[
  {ic:"🏆",t:"ランクマッチ開催中",d:"全国のプレイヤーと簿記で真剣勝負。ブロンズから簿記マスターを目指せ!",go:()=>navTo("battle"),b:"ランクマッチへ"},
  {ic:"🧮",t:"キャラ電卓 登場",d:"連鎖するとヨネばあちゃんやポン吉が応援に来る!UR「キャラ電卓」排出中",go:()=>navTo("gacha"),b:"ガチャを見る"},
  {ic:"⏱",t:"タイムアタック ランキング",d:"3級・2級・1級で最速は誰だ?自己ベストを更新してランキングにのろう",go:()=>soloModal("ta"),b:"挑戦する"},
  {ic:"📝",t:"模擬試験で実力チェック",d:"本試験と同じ形式。合格ラインの70点に届くか試してみよう",go:()=>navTo("road"),b:"ロードへ"},
  {ic:"📊",t:"週間XPランキング",d:"今週いちばん勉強したのは誰?XPを稼いで1位を目指そう",go:()=>xpBoard(),b:"ランキングを見る"}];
function adMaybe(next){
  REC.adN=(REC.adN||0)+1;saveRec();
  if(REC.adN%2!==0||TUT.on){next();return}
  const ext=EXT_ADS&&(rdInit().st.n||0)>=EXT_ADS_STREAK;
  const a=ADS[Math.floor(REC.adN/2)%ADS.length];
  const ov=document.createElement("div");ov.className="adov";
  ov.innerHTML=`<div class="adw"><div class="adtag">${ext?"広告":"PR"}</div><div class="adic">${a.ic}</div><h3>${a.t}</h3><p>${a.d}</p>
    <button class="big" id="adgo">${a.b}</button><button class="adx" id="adx" disabled>3</button></div>`;
  document.body.appendChild(ov);let n=3;const x=ov.querySelector("#adx");
  const tk=setInterval(()=>{n--;if(n<=0){clearInterval(tk);x.disabled=false;x.textContent="✕ とじる"}else x.textContent=n},1000);
  x.onclick=()=>{ov.remove();next()};ov.querySelector("#adgo").onclick=()=>{clearInterval(tk);ov.remove();next();setTimeout(a.go,50)};
}
/* --- 催促(やりすぎ版) --- */
function studiedToday(){return rdInit().st.d===new Date().toDateString()}
function streakLost(){const r=rdInit(),y=new Date(Date.now()-864e5).toDateString();return r.st.n>0&&r.st.d&&r.st.d!==y&&r.st.d!==new Date().toDateString()}
function nagInfo(){
  const r=rdInit(),n=r.st.n||0,h=new Date().getHours(),left=24-h;
  if(studiedToday())return{lv:0,who:"tencho",face:"nikkori",t:n>=2?`今日もえらいねぇ。連続 <b>${n}日</b> だよ。`:"今日の勉強おつかれさま。明日もおいでね。",sub:`<span class="nagn">ニヤ豆「…チッ、今日もやったのかよ」</span>`};
  if(streakLost())return{lv:4,who:"niya",face:"www",t:`連続記録 <b>リセット</b> 乙www`,sub:`<span class="nagn">ヨネ「…あらまぁ。また1日目から一緒にがんばろうねぇ」</span>`};
  if(n===0)return{lv:1,who:"tencho",face:"tsujo",t:"今日の1レッスン、待ってるよ。2〜3分でできるからね。"};
  if(h<12)return{lv:1,who:"tencho",face:"tsujo",t:`おはよう。今日の1レッスンで連続 <b>${n+1}日</b> だよ。`};
  if(h<18)return{lv:2,who:"tencho",face:"konwaku",t:`まだ今日の勉強してないねぇ…連続 <b>${n}日</b> が消えちゃうよ。`};
  if(h<21)return{lv:3,who:"niya",face:"nichaa",t:`連続${n}日、今日で終わり?w あと${left}時間しかないけど?`,sub:`<span class="nagn">ヨネ「おばあちゃん、悲しいよ…」</span>`};
  return{lv:4,who:"tencho",face:"ikari",t:`あと <b>${left}時間</b>!!今すぐ1レッスンだけでもやりなさい!`,sub:`<span class="nagn">ニヤ豆「消える消える〜w」</span>`};
}
function nagHTML(){const g=nagInfo();return`<button class="nag lv${g.lv}" id="nag">${castFace(g.who,g.face,"nagf")}<div class="nagt"><div>${g.t}</div>${g.sub||""}</div>${g.lv?`<em>›</em>`:""}</button>`}
function nagApply(){
  const g=nagInfo();
  document.title=g.lv>=2?`${g.lv>=4?"😭":"😢"} 今日まだ勉強してないよ | ボキバトル`:"ボキバトル";
  try{const ic=document.querySelector('link[rel="icon"]');if(ic){if(!nagApply.base)nagApply.base=ic.href;ic.href=g.lv>=2?castImg(castOf("tencho"),g.lv>=4?"ikari":"konwaku"):nagApply.base}}catch(e){}
  try{if(navigator.setAppBadge){g.lv>=1?navigator.setAppBadge(1):navigator.clearAppBadge()}}catch(e){}
  nagSyncSW();
}
/* 通知用:サービスワーカーに今日の状態を渡しておく(Android の定期バックグラウンド同期で催促通知) */
function nagSyncSW(){try{if(!("caches" in window))return;const r=rdInit();caches.open("nag-state").then(c=>c.put("state",new Response(JSON.stringify({d:r.st.d||"",n:r.st.n||0,on:!!REC.notif,name:REC.name||""}))))}catch(e){}}
async function notifSetup(on){
  if(!on){REC.notif=false;saveRec();nagSyncSW();return"off"}
  if(!("Notification" in window)){toast("この端末では通知が使えないよ");return"no"}
  const p=await Notification.requestPermission();if(p!=="granted"){toast("通知が許可されなかったよ");return"denied"}
  REC.notif=true;saveRec();nagSyncSW();
  try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync){await reg.periodicSync.register("nag",{minInterval:3*3600*1000})}}catch(e){}
  try{const reg=await navigator.serviceWorker.ready;reg.showNotification("ボキバトル",{body:"ヨネ「通知、ありがとうねぇ。サボったら声かけるからね」",icon:"img/icon-192.png",tag:"nag"})}catch(e){}
  return"ok"}
setInterval(()=>{if(document.visibilityState==="visible")nagApply()},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")nagApply()});
/* ================= レッスン後の演出シーケンス(何が起きたかを1画面ずつ見せる) ================= */
const DQ=[
 {id:"l",n:"レッスンを1回クリアする",goal:1,chest:"blue"},
 {id:"m",n:"3分間レッスンをする",goal:3,chest:"purple",unit:"分"},
 {id:"a",n:"3回のレッスンで正解率80%以上をとる",goal:3,chest:"gold"}];
const RQ_MONTH=30;
function rqState(){const d=new Date().toDateString(),mo=new Date().toISOString().slice(0,7);
  if(!REC.rq||REC.rq.d!==d)REC.rq={d,l:0,m:0,a:0,got:{},sec:0,mega:0};
  if(!REC.rqm||REC.rqm.mo!==mo)REC.rqm={mo,n:0,got:0};return REC.rq}
function rqDaysLeft(){const n=new Date(),e=new Date(n.getFullYear(),n.getMonth()+1,0);return e.getDate()-n.getDate()+1}
function chestSVG(c,open){const col={blue:["#4aa3ff","#2a6fd1"],purple:["#a46bff","#7440d6"],gold:["#ff7b4a","#e0512a"],mega:["#ff7b4a","#e0512a"]}[c]||["#4aa3ff","#2a6fd1"];
  return`<svg viewBox="0 0 120 100" class="chest ${open?"open":""}"><g class="lid"><path d="M14 44 Q14 14 60 14 Q106 14 106 44 Z" fill="${col[0]}"/><path d="M14 44 Q14 14 60 14 Q106 14 106 44 Z" fill="none" stroke="#f5c542" stroke-width="7"/><rect x="50" y="14" width="20" height="30" fill="#f5c542"/></g>
  <rect x="12" y="44" width="96" height="46" rx="8" fill="${col[1]}"/><rect x="12" y="44" width="96" height="10" fill="#f5c542"/><rect x="50" y="44" width="20" height="46" fill="#f5c542"/><circle cx="60" cy="58" r="8" fill="#fff8d0"/>${open?`<ellipse cx="60" cy="46" rx="40" ry="8" fill="#fff6a8" opacity=".9"/>`:""}</svg>`}
function seqScreen(ov,html,cls){return new Promise(res=>{ov.innerHTML=`<div class="sq ${cls||""}">${html}</div>`;const b=ov.querySelector("[data-next]");if(b)b.onclick=()=>{hap("tap");res(b.dataset.next)};ov._res=res})}
async function rdSeq(ev){
  const ov=$("#rdov");if(!ov){adMaybe(rdClose);return}
  ov.classList.add("sqov");
  /* 1) 連続記録 */
  if(ev.streakUp){const r=rdInit(),n=r.st.n,days=r.days||[];
    const mon=new Date();mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
    const wk=["月","火","水","木","金","土","日"].map((w,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);const ds=d.toDateString(),td=ds===new Date().toDateString();
      return`<div class="sqd ${days.includes(ds)?(td?"new":"on"):""} ${td?"td":""}"><i>${days.includes(ds)?"✓":""}</i><small>${w}</small></div>`}).join("");
    const p=seqScreen(ov,`<div class="sqfire"><div class="sqflame">🔥</div><div class="sqnum" id="sqn">${Math.max(0,n-1)}</div></div>
      <h2 class="sqh fire">${n}日連続!</h2><div class="sqweek">${wk}</div>
      <p class="sqp">${n===1?"今日から連続記録スタート!明日も1レッスンでつながるよ":n<7?`あと${7-n}日で1週間連続!`:`すごい!${n}日間 1日も休んでない!`}</p>
      ${castFace("tencho",n>=7?"nikkori":"nikkori","sqcast")}<button class="big" data-next="1">つづける</button>`,"s-fire");
    setTimeout(()=>{const e=$("#sqn");if(e){e.textContent=n;e.classList.add("bump");hap("heal");se("item")}},650);
    setTimeout(()=>{const t=ov.querySelector(".sqd.new");if(t)t.classList.add("sqpp")},900);
    await p}
  /* 2) デイリークエスト */
  const rq=rqState(),bef=ev.rqBefore,newly=DQ.filter(q=>bef[q.id]<q.goal&&rq[q.id]>=q.goal);
  const allNow=DQ.every(q=>rq[q.id]>=q.goal),allNew=allNow&&!DQ.every(q=>bef[q.id]>=q.goal);
  const bars=DQ.map(q=>{const a=Math.min(bef[q.id],q.goal),b=Math.min(rq[q.id],q.goal),done=b>=q.goal;
    return`<div class="sqq ${done?"done":""} ${newly.includes(q)?"newq":""}"><div class="sqqn">${q.n}</div><div class="sqbar"><div class="sqfill" style="width:${a/q.goal*100}%" data-to="${b/q.goal*100}"></div><b data-a="${a}" data-b="${b}">${a} / ${q.goal}</b><div class="sqch">${chestSVG(q.chest,rq.got[q.id])}</div></div></div>`}).join("");
  const m=REC.rqm;
  let p=seqScreen(ov,`<h2 class="sqh pink">${allNow?"デイリークエスト<br>全コンプリート!":"デイリークエスト"}</h2>${bars}
    <div class="sqmon"><div><small>⏱ あと${rqDaysLeft()}日</small><b>${new Date().getMonth()+1}月のクエスト</b><em id="sqmn">${m.n} / ${RQ_MONTH}</em></div>${castFace("tencho","nikkori","sqmc")}</div>
    ${tipOnce("quest")?`<div class="rdtip">${castFace("tencho","nikkori","rdtipf")}<span>毎日この<b>3つのクエスト</b>があるよ。達成すると宝箱、<b>3つ全部</b>でメガ宝箱!月に${RQ_MONTH}日そろえるとすごいことに…?</span></div>`:""}
    <button class="big ${newly.length?"blue":""}" data-next="1">${newly.length?"宝箱を開ける":"つづける"}</button>`,"s-quest");
  setTimeout(()=>{ov.querySelectorAll(".sqfill").forEach((f,i)=>setTimeout(()=>{const to=+f.dataset.to;if(parseFloat(f.style.width)===to)return;f.style.width=to+"%";const b=f.nextElementSibling;
      let a=+b.dataset.a;const tgt=+b.dataset.b,g=b.textContent.split("/")[1];const tk=setInterval(()=>{a++;b.textContent=`${Math.min(a,tgt)} /${g}`;if(a>=tgt)clearInterval(tk)},120);
      hap("tap");se("ok",i+1);if(f.closest(".newq"))setTimeout(()=>{f.closest(".sqq").classList.add("sqpp");hap("combo");se("item")},650)},i*450))},500);
  if(allNew){REC.rqm.n++;saveRec();setTimeout(()=>{const e=$("#sqmn");if(e){e.textContent=`${REC.rqm.n} / ${RQ_MONTH}`;e.classList.add("bump");hap("combo")}},500+DQ.length*450+700)}
  await p;
  /* 3) 宝箱 */
  const chests=newly.map(q=>({k:q.chest,t:q.id==="a"?"金の宝箱":q.id==="m"?"紫の宝箱":"青い宝箱",rw:q.id==="a"?{tix:1}:{coin:q.id==="m"?80:50},id:q.id}));
  if(allNew)chests.push({k:"mega",t:"メガ宝箱",rw:{tix:2,boost:15,coin:100},id:"mega"});
  for(const c of chests){
    const p2=seqScreen(ov,`<h2 class="sqh">${c.t}</h2><button class="sqbox" id="sqbox">${chestSVG(c.k,false)}</button><p class="sqtap">タップして開けよう!</p>`,"s-chest "+(c.k==="mega"?"mega":c.k));
    await new Promise(res=>{const bx=$("#sqbox");let n=0;bx.onclick=()=>{n++;hap(n<3?"tap":"clear");se(n<3?"ok":"win",n);bx.classList.remove("shk");void bx.offsetWidth;bx.classList.add("shk");
      if(n<(c.k==="mega"?3:2))return;bx.onclick=null;bx.innerHTML=chestSVG(c.k,true);bx.classList.add("burst");res()}});
    const rw=c.rw,items=[];
    if(rw.coin){addCoins(rw.coin);items.push(`🪙 ${rw.coin}コイン`)}
    if(rw.tix){REC.tix=(REC.tix||0)+rw.tix;items.push(`🎟️ ガチャチケット ×${rw.tix}`)}
    if(c.id!=="mega")rq.got[c.id]=1;else rq.mega=1;saveRec();
    setTimeout(()=>{const s=ov.querySelector(".sq");if(!s)return;s.insertAdjacentHTML("beforeend",`<div class="sqrw">${items.map((x,i)=>`<div style="animation-delay:${i*.2}s">${x}</div>`).join("")}${rw.boost?`<div style="animation-delay:${items.length*.2}s">⚡ XPブースト +${rw.boost}分</div>`:""}</div><button class="big" data-next="1">受け取る</button>`);
      ov.querySelector(".sqtap").remove();ov.querySelector("[data-next]").onclick=()=>{hap("tap");ov._res()}},500);
    await p2;if(rw.boost)giveBoost(rw.boost,"メガ宝箱から!",2,true)}
  /* 4) ブースト */
  for(const b of ev.boosts){giveBoost(b.min,b.why,b.mul,true);
    const p3=seqScreen(ov,`<div class="sqpot">${potionSVG(b.mul)}<div class="sqtime">⏱ ${b.min}分</div></div>
      <h2 class="sqh">${b.mul>2?"トリプル":"ダブル"}XPブースト獲得!</h2><p class="sqp big2">${b.why}<br><b>${b.min}分間</b>、もらえるXPが<b>${b.mul}倍</b>!</p>
      <button class="big wht" data-next="go">今すぐ次のレッスン</button><button class="big sec" data-next="1">あとで</button>`,"s-boost");
    ov.querySelectorAll("[data-next]").forEach(x=>x.onclick=()=>{hap("tap");ov._res(x.dataset.next)});
    if(await p3==="go"){ev.goNext=true;break}}
  /* 5) 明日のおあずけ */
  if(ev.streakUp&&!ev.goNext){const ms=new Date();ms.setHours(24,0,0,0);
    const p4=seqScreen(ov,`<div class="sqpot">${potionSVG(3)}<div class="sqlock">🔒 <span id="sqlk">${fmtHM(ms-Date.now())}</span></div></div>
      <h2 class="sqh"><span style="color:#ffd23f">明日</span>戻ってくると<br>トリプルXPブーストがもらえるよ!</h2>
      <p class="sqp">明日の最初のレッスンで、15分間 XP3倍。忘れずにね!</p><button class="big wht" data-next="1">次へ</button>`,"s-boost");
    const tk=setInterval(()=>{const e=$("#sqlk");if(!e){clearInterval(tk);return}e.textContent=fmtHM(ms-Date.now())},1000);
    await p4;clearInterval(tk)}
  ov.classList.remove("sqov");
  adMaybe(()=>{rdClose();if(ev.goNext)setTimeout(()=>navTo("road"),100)});
}
function fmtHM(ms){const m=Math.max(0,Math.ceil(ms/60000));return m>=60?`${Math.floor(m/60)}時間${m%60?m%60+"分":""}`:`${m}分`}
function potionSVG(mul){const c=mul>2?["#ffd23f","#ff9a3d"]:["#c47bff","#9a4fe8"];
  return`<svg viewBox="0 0 120 140" class="potion"><rect x="46" y="6" width="28" height="18" rx="4" fill="#b5764e"/><rect x="38" y="20" width="44" height="20" rx="8" fill="#f4e4ff"/>
  <circle cx="60" cy="88" r="46" fill="#f0dcff"/><path d="M18 90 Q30 66 60 72 Q90 78 102 82 A42 42 0 0 1 18 90Z" fill="${c[0]}"/><circle cx="44" cy="96" r="9" fill="${c[1]}" opacity=".7"/><circle cx="62" cy="112" r="6" fill="${c[1]}" opacity=".7"/>
  <text x="60" y="104" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">×${mul}</text></svg>`}
/* ===== 連続正解の演出 ===== */
function rdCombo(ok){setTimeout(()=>{try{rainbowPaint()}catch(e){}},0);
  const ov=$("#rdov");if(!ov)return;const top=ov.querySelector(".rdtop");
  const old=ov.querySelector(".cmbtag");if(old)old.remove();
  if(!ok){if(ov.classList.contains("fever")){ov.classList.remove("fever");if(top){top.insertAdjacentHTML("beforeend",`<div class="cmbtag lost">コンボ終了…</div>`);setTimeout(()=>{const t=ov.querySelector(".cmbtag.lost");if(t)t.remove()},1200)}}return}
  const n=RD.combo;if(n<2||!top)return;
  if(n>=3)ov.classList.add("fever");
  top.insertAdjacentHTML("beforeend",`<div class="cmbtag ${n>=3?"hot":""}">コンボ×${n}<i></i><i></i><i></i></div>`);
  if(n%3===0||n>=10){
    hap("combo");setTimeout(()=>se("win"),60);
    const pb=ov.querySelector(".rdpb"),r=pb?pb.getBoundingClientRect():{left:60,width:200,bottom:40};
    const x=r.left+r.width*Math.min(1,(RD.i+1)/RD.steps.length),y=r.bottom;
    const fx=document.createElement("div");fx.className="cmbfx";
    fx.innerHTML=`<svg class="bolt" style="left:${x-60}px;top:${y-14}px" viewBox="0 0 120 360"><path d="M70 0 L40 120 L78 128 L30 360 L96 150 L56 142 L92 0Z" fill="#ffe14a" stroke="#fff6b0" stroke-width="5" stroke-linejoin="round"/></svg>
      <div class="cmbbig">コンボ×${n}</div>${Array.from({length:10},(_,i)=>`<b style="--a:${i*36}deg;--d:${60+Math.random()*50}px"></b>`).join("")}`;
    ov.appendChild(fx);setTimeout(()=>fx.remove(),1500);
  }
}
/* バッテリー回復シーン(つぎへ を押したとき、問題の代わりに1回はさむ) */
function rdHealScene(add,then){
  const ov=$("#rdov");if(!ov){then();return}
  const body=ov.querySelector(".rdbody")||ov;const sc=document.createElement("div");sc.className="hlsc";
  const img=chCutImg("yone",RD.combo>=6?"manzoku":"yorokobi")||castImg(castOf("tencho"),"nikkori");
  sc.innerHTML=`<div class="hlch">${img?`<img src="${img}" alt="">`:"👵"}</div><div class="hlbt"><div class="hlcell">+${add}</div><span class="hlcap"></span></div>
    <div class="hlmsg">${RD.combo}連続正解!バッテリー回復</div>${Array.from({length:12},(_,i)=>`<b style="--a:${i*30}deg;--d:${70+Math.random()*60}px;animation-delay:${.75+Math.random()*.15}s"></b>`).join("")}`;
  ov.querySelectorAll(".rdq,.rdc,.rdfb,.rdbody>*").forEach(e=>e.classList.add("hlout"));
  ov.appendChild(sc);
  setTimeout(()=>{hap("heal");se("item");const hpw=ov.querySelector(".rdhp");if(hpw){hpw.innerHTML=battHTML();hpw.classList.remove("hpop");void hpw.offsetWidth;hpw.classList.add("hpop")}},800);
  setTimeout(()=>{sc.classList.add("bye");setTimeout(()=>{sc.remove();then()},300)},2100);
}
function rdHeal(txt,k){hap(k||"heal");se("item");const ov=$("#rdov");if(!ov)return;const hpw=ov.querySelector(".rdhp");if(hpw){hpw.innerHTML=RD&&RD.useBatt?battHTML():`❤️<b>${RD?RD.hp:""}</b>`;hpw.classList.remove("hpop");void hpw.offsetWidth;hpw.classList.add("hpop")}
  const d=document.createElement("div");d.className="rdheal";d.textContent=txt;ov.appendChild(d);setTimeout(()=>d.remove(),1600)}
function rdCheck(){
  const s=RD.steps[RD.i],ok=rdGrade(s,RD.cur.val),r=rdInit();
  if(RD.exam){rdExamRecord(s,RD.cur.val);se("key","IN");return rdNext()}
  try{if(!s._seen&&RD.o.kind!=="tut")statRec(s,ok,RD.cur.val);if(s._srs)srsResult(s,ok);else if(ok&&["lesson","boss","jump"].includes(RD.o.kind))srsAdd(s)}catch(e){}
  const ov=$("#rdov");
  if(ok){RD.ok++;se("ok",1);if(RD.o.kind==="rv")RD.cleared.push(s);RD.combo++;hap("ok");
    if(RD.useBatt&&RD.combo%3===0&&RD.hp<BATT_MAX){RD.hp++;battAdd(1);RD.healPend=1}
    else if(RD.earnBatt&&battAdd(1))setTimeout(()=>rdHeal("復習ボーナス 🔋+1"),120);
    setTimeout(()=>rdCombo(true),80)}
  else{RD.ng++;RD.hp--;se("ng");RD.combo=0;hap("ng");rdCombo(false);if(RD.useBatt)battAdd(-1);
    if((RD.o.kind==="lesson"&&!RD.o.dqP)||RD.o.kind==="rv"||RD.o.kind==="nt")RD.steps.push(s);/* 間違えた問題は最後にもう一度 */
    try{ruleOnWrong(s)}catch(e){}
    if(RD.o.kind!=="rv"&&!r.rv.some(x=>x.q===s.q&&x.t===s.t&&x.acct===s.acct)){const c=JSON.parse(JSON.stringify(s));c.ch=c.ch||rvChOf(s);r.rv.unshift(c);r.rv=r.rv.slice(0,40);saveRec()}}
  const praise=rpick(["正解!","すばらしい!","その調子!","完ぺき!","ナイス!"]);
  const fb=document.createElement("div");fb.className="rdfb "+(ok?"ok":"ng");
  fb.innerHTML=`${rdReact(ok)}<div class="rdfbt">${ok?"✓ "+praise:"✕ おしい!"}</div>
    ${ok?(s.ex?`<div class="rdfbx">${s.ex}</div>`:""):`<div class="rdfbl">正解</div><div class="rdfba">${rdAnswerText(s,RD.cur.val)}</div>${s.ex?`<div class="rdfbx">${s.ex}</div>`:""}${RD.o.kind!=="rv"?`<div class="rdfbr">🃏 復習カードに追加${RD.o.kind!=="boss"&&!RD.o.dqP?" ・ このあともう一度出るよ":""}</div>`:""}`}
    <div class="rdfbb"><button class="rdxb" id="rdxd">📖 くわしい解説</button><button class="rdxb" id="rdnb">${ok?"✏️ メモする":"✏️ なぜまちがえた?"}</button></div>
    <button class="big" id="rdnx">${ok?"つぎへ":"わかった"}</button>`;
  ov.querySelector(".rdft").replaceWith(fb);
  if(s.dm&&!ok){const rx=fb.querySelector(".rdrx"),h=`<div class="rdrx dqdg">${castFace("tencho","konwaku","sm")}<div class="rdbb">${dqDiag(s,RD.cur.val)}</div></div>`;if(rx)rx.outerHTML=h;else fb.insertAdjacentHTML("afterbegin",h)}
  if(!ok&&RD.useBatt&&tipOnce("batt"))fb.querySelector(".rdfbt").insertAdjacentHTML("afterend",`<div class="rdtip">${castFace("tencho","konwaku","rdtipf")}<span>まちがえると<b>バッテリー🔋が1つ減る</b>よ。<b>3問連続正解</b>で1つ戻るからね。0になるとレッスンできないから気をつけて!</span></div>`);
  {const v0=RD.cur.val==null?null:JSON.parse(JSON.stringify(RD.cur.val));const open=()=>{se("key","IN");const el=rdDetail(s,v0,ok);if(!ok)setTimeout(()=>{},0);return el};
   $("#rdxd").onclick=()=>open();$("#rdnb").onclick=()=>{const el=open();const ta=el.querySelector("#rdxta");el.querySelector(".rdxn").scrollIntoView({block:"start"});setTimeout(()=>ta&&ta.focus(),250)}}
  ov.querySelectorAll(".rdbody button").forEach(b=>b.disabled=true);
  if(s.t==="tbl"){const v=RD.cur.val||{};ov.querySelectorAll(".rdtc").forEach(b=>{const [ri,ci]=b.dataset.k.split("-").map(Number),c=s.rows[ri][ci];if(!c||typeof c!=="object")return;const good=Math.abs((v[b.dataset.k]??NaN)-c.a)<0.5;
    b.classList.add(good?"mkok":"mkng");b.insertAdjacentHTML("beforeend",`<i class="mk">${good?"⭕":"✔"}</i>`);if(!good)b.insertAdjacentHTML("afterend",`<div class="mkans">${yn(c.a)}</div>`)});
    const tw=ov.querySelector(".rdtw");if(tw){tw.scrollLeft=tw.scrollWidth;tw.scrollIntoView({block:"start",behavior:"smooth"})}}
  const hpw=ov.querySelector(".rdhp");if(hpw&&!RD.o.dqP)hpw.innerHTML=RD.useBatt?battHTML():`❤️<b>${RD.hp}</b>`;
  if(RD.o.kind==="boss"||boss3()){const bh=ov.querySelector(".rdbh i");if(bh)bh.style.width=(100-RD.ok/RD.total*100)+"%";if(ok){const bn=ov.querySelector(".rdboss");bn.classList.remove("hit");void bn.offsetWidth;bn.classList.add("hit")}bossReact(ok)}
  $("#rdnx").onclick=()=>{se("key","IN");const xp=$("#rdxp");if(xp)xp.remove();if(RD.hp<=0)return rdFail();if(RD.healPend){RD.healPend=0;return rdHealScene(1,rdNext)}rdNext()};
}
function rdNext(){RD.i++;if(RD.o.dqP&&RD.i<RD.steps.length&&REC.dmSave){REC.dmSave.i=RD.i;saveRec()}if(RD.i>=RD.steps.length)return RD.exam?rdExamEnd(false):rdDone();rdRender()}
function rdFail(){
  if(RD&&RD.rtick)clearInterval(RD.rtick);if(RD)RD.over=1;
  const ov=$("#rdov"),o=RD.o;se("lose");const B=boss3();
  ov.innerHTML=`<div class="rdin rdend"><div class="rdei">💔</div><div class="rdet ng">ハートがなくなった…</div><div class="rdes">${o.kind==="jump"?`飛び級は不合格…(ミスは${JUMP_MISS}回まで)。第${ROAD[o.ci-1].no}章のレッスンで復習してから、また挑戦しよう!`:o.kind==="boss"?"ボスに負けてしまった。レッスンで復習してから再挑戦しよう!":"まちがえた問題は復習カードに入ったよ。"}</div>
    <button class="big" id="rdre">もう一度</button><button class="big sec" id="rdbk">ロードにもどる</button></div>`;
  if(B){const ei=ov.querySelector(".rdei");if(ei)ei.outerHTML=`<div class="bfail"><img src="${bossImg(B.w,"v")}" alt=""><div class="bossay st">「${B.v}」</div></div>`;setTimeout(()=>{try{vSay(B.w,B.v)}catch(e){}},400)}
  $("#rdre").onclick=()=>{ov.remove();RD=null;rdRun(o)};$("#rdbk").onclick=rdClose;
}
function rdDone(){if(RD){RD.over=1;if(RD.rtick)clearInterval(RD.rtick)}
  if(RD&&RD.o.kind==="tut"){rdClose();tutAfterRoad();return}
  const r=rdInit(),o=RD.o,ov=$("#rdov");
  const acc=Math.round(RD.ok/Math.max(1,RD.ok+RD.ng)*100),sec=Math.round((Date.now()-RD.t0)/1000);
  let xp=10+RD.ok*2,coin=10,extra="",star="";
  const tmr=REC.tmrBoost===new Date().toDateString();
  const st=rdStreakTick();
  const rq=rqState(),rqBefore={l:rq.l,m:rq.m,a:rq.a};
  if(o.kind!=="exam"&&o.kind!=="tut"){rq.l++;rq.sec+=sec;rq.m=Math.floor(rq.sec/60);if(acc>=80)rq.a++}
  if(o.dqP)delete REC.dmSave;if(o.kind==="lesson"){const l=ROAD[o.ci].lessons[o.li];const first=!r.done[l.id];r.done[l.id]=RD.hintUsed&&!first?r.done[l.id]:(r.done[l.id]||0)+1;coin=first?40:15;
    const c=Math.min(r.done[l.id],5);star=`<div class="rdesb"><b>王冠 ${c} / 5</b><div class="rdcr big">${"★".repeat(c)}${"☆".repeat(5-c)}</div><small>${RD.hintUsed?"💡 ヒントを使ったので王冠は増えないよ。次はヒントなしで!":c>=2?"王冠2以上は端数のある数字が出るよ":"もう一度やると王冠アップ"}</small></div>`}
  if((o.kind==="boss"||o.kind==="jump")&&boss3())setTimeout(bossDefeat,50);
  if(o.kind==="boss"){const ch=ROAD[o.ci];const first=!r.boss[ch.id];r.boss[ch.id]=1;coin=first?100:30;xp+=20;if(first){REC.tix=(REC.tix||0)+1;extra=`<div class="rdrw">🎟️ ガチャチケット ×1</div>`}}
  if(o.kind==="jump"){const pv=ROAD[o.ci-1];pv.lessons.forEach(l=>{if(!r.done[l.id])r.done[l.id]=1});r.boss[pv.id]=1;r.jump=r.jump||{};r.jump[ROAD[o.ci].id]=1;coin=50;xp+=10}
  if(o.kind==="rv"){const keys=new Set(RD.cleared.map(s=>s.t+"|"+s.q+"|"+(s.acct||"")));r.rv=r.rv.filter(s=>!keys.has(s.t+"|"+s.q+"|"+(s.acct||"")));coin=10}
  const mul=xpMul();xp=addXp(xp);r.xp=(r.xp||0)+xp;addCoins(coin);saveRec();se(o.kind==="boss"?"win":"clear");hap("clear");
  const tt=o.kind==="boss"?"ボス撃破!":o.kind==="jump"?"飛び級 合格!":o.kind==="rv"?"復習クリア!":o.kind==="nt"?"ノート復習クリア!":"レッスンクリア!";
  ov.innerHTML=`<div class="rdin rdend"><div class="rdei win">${o.kind==="boss"?"👑":o.kind==="jump"?"⏩":"🏅"}</div><div class="rdet">${tt}</div>
    <div class="rdes">${o.kind==="jump"?`${RD.ok}/${RD.ok+RD.ng}問正解 ・ 第${ROAD[o.ci].no}章「${ROAD[o.ci].title}」が解放されたよ!`:o.kind==="lesson"?`第${ROAD[o.ci].no}章「${ROAD[o.ci].lessons[o.li].name}」`:o.kind==="boss"?`第${ROAD[o.ci].no}章「${ROAD[o.ci].title}」クリア`:o.kind==="nt"?`まちがいノート ${RD.ok}問 正解`:`復習カード ${RD.cleared.length}枚 クリア`}</div>
    <div class="rdstat"><div style="--sc:var(--gold)"><small>XP${mul>1?" ⚡2倍":""}</small><b>+${xp}</b></div><div style="--sc:var(--neon)"><small>正解率</small><b>${acc}%</b></div><div style="--sc:var(--blue)"><small>コイン</small><b>+${coin}</b></div></div>
    <div class="rdesb fire"><span>🔥</span><div><b>${r.st.n}日連続!</b><small>${st?"今日のぶん達成!":"明日も1レッスンでストリーク継続"}</small></div></div>
    ${star}${extra}
    <button class="big" id="rdbk">つづける</button>${o.kind==="boss"?`<button class="big sec" id="rdbt">ボキバトルで腕だめし</button>`:""}</div>`;
  const ev={streakUp:st,rqBefore,boosts:[]};
  if(st){const n=r.st.n,ms=[3,7,14,30,50,100,365].includes(n);
    if(tmr){ev.boosts.push({min:15,mul:3,why:"約束どおり戻ってきたね!"});REC.tmrBoost=""}
    else ev.boosts.push({min:ms?30:15,mul:2,why:ms?`🔥 連続${n}日達成!`:"今日の1レッスン目クリアボーナス!"});
    const t=new Date(Date.now()+864e5);REC.tmrBoost=t.toDateString();saveRec()}
  $("#rdbk").onclick=()=>rdSeq(ev);const bt=$("#rdbt");if(bt)bt.onclick=()=>{ov.remove();RD=null;navTo("battle")};
}


/* ================= アバター ================= */
const AVS={"yone_main": ["にっこり(全身)", "img/av/yone_main.webp"], "yone_tsujo": ["通常", "img/av/yone_tsujo.webp"], "yone_nikkori": ["にっこり", "img/av/yone_nikkori.webp"], "yone_odoroki": ["驚き", "img/av/yone_odoroki.webp"], "yone_konwaku": ["困惑", "img/av/yone_konwaku.webp"], "yone_aramaa": ["あらまぁ…", "img/av/yone_aramaa.webp"], "yone_ikari": ["怒り", "img/av/yone_ikari.webp"], "yone_nemui": ["眠い", "img/av/yone_nemui.webp"], "yone_okashi": ["お菓子缶…!", "img/av/yone_okashi.webp"], "pon_main": ["通常(全身)", "img/av/pon_main.webp"], "pon_tsujo": ["通常", "img/av/pon_tsujo.webp"], "pon_egao": ["笑顔", "img/av/pon_egao.webp"], "pon_takuramu": ["企んでる", "img/av/pon_takuramu.webp"], "pon_ikari": ["怒り", "img/av/pon_ikari.webp"], "pon_bikkuri": ["びっくり", "img/av/pon_bikkuri.webp"], "pon_konwaku": ["困惑", "img/av/pon_konwaku.webp"], "pon_naki": ["泣き", "img/av/pon_naki.webp"], "pon_oyasumi": ["おやすみ", "img/av/pon_oyasumi.webp"], "luna_main": ["ふつう", "img/av/luna_main.webp"], "luna_jito": ["ジト目", "img/av/luna_jito.webp"], "luna_akire": ["呆れ", "img/av/luna_akire.webp"], "luna_nemui": ["眠い", "img/av/luna_nemui.webp"], "luna_dokuzetsu": ["毒舌", "img/av/luna_dokuzetsu.webp"], "luna_taoreru": ["赤字で倒れる", "img/av/luna_taoreru.webp"], "luna_odoroki": ["驚き", "img/av/luna_odoroki.webp"], "luna_tere": ["照れ", "img/av/luna_tere.webp"], "luna_keno": ["嫌悪", "img/av/luna_keno.webp"], "gou_main": ["熱血(全身)", "img/av/gou_main.webp"], "gou_nekketsu": ["熱血", "img/av/gou_nekketsu.webp"], "gou_kanrui": ["感涙", "img/av/gou_kanrui.webp"], "gou_bikkuri": ["びっくり", "img/av/gou_bikkuri.webp"], "gou_doya": ["ドヤ", "img/av/gou_doya.webp"], "gou_katsu": ["喝", "img/av/gou_katsu.webp"], "gou_kintore": ["筋トレ中", "img/av/gou_kintore.webp"], "gou_tsukare": ["疲れ", "img/av/gou_tsukare.webp"], "gou_naki": ["泣き", "img/av/gou_naki.webp"], "robo_main": ["通常(全身)", "img/av/robo_main.webp"], "robo_tsujo": ["通常", "img/av/robo_tsujo.webp"], "robo_miss": ["仕訳ミス", "img/av/robo_miss.webp"], "robo_error": ["ERROR", "img/av/robo_error.webp"], "robo_konwaku": ["困惑", "img/av/robo_konwaku.webp"], "robo_seikai": ["正解!", "img/av/robo_seikai.webp"], "robo_odoroki": ["驚き", "img/av/robo_odoroki.webp"], "robo_ochikomi": ["落ち込み", "img/av/robo_ochikomi.webp"], "robo_doya": ["ドヤ", "img/av/robo_doya.webp"], "robo_bug": ["バグ発生", "img/av/robo_bug.webp"], "robo_oyasumi": ["おやすみ", "img/av/robo_oyasumi.webp"], "niya_main": ["ドヤ(全身)", "img/av/niya_main.webp"], "niya_nichaa": ["ニチャア", "img/av/niya_nichaa.webp"], "niya_kusa": ["草ァ!", "img/av/niya_kusa.webp"], "niya_www": ["www", "img/av/niya_www.webp"], "niya_aseri": ["焦り", "img/av/niya_aseri.webp"], "niya_konwaku": ["困惑", "img/av/niya_konwaku.webp"], "niya_gyakugire": ["逆ギレ", "img/av/niya_gyakugire.webp"], "niya_naki": ["泣き", "img/av/niya_naki.webp"], "niya_tsujo": ["通常", "img/av/niya_tsujo.webp"]};
try{newChAv()}catch(e){}
const AVCH=[["niya","ニヤ豆","#5f9a2e"],["luna","ルナ","#7b5fb0"],["gou","鉄山 ゴウ","#e0612f"],["robo","カンジョー2号","#3f78c9"],["yone","ヨネばあちゃん","#c45a8c"],["pon","ポン吉","#8a5a3b"]];
var CUTS={"yone_nikkori2": "img/cut/yone_nikkori2.webp", "yone_yorokobi": "img/cut/yone_yorokobi.webp", "yone_bikkuri": "img/cut/yone_bikkuri.webp", "yone_konwaku2": "img/cut/yone_konwaku2.webp", "yone_fuman": "img/cut/yone_fuman.webp", "yone_naki": "img/cut/yone_naki.webp", "yone_ikari2": "img/cut/yone_ikari2.webp", "yone_nemui2": "img/cut/yone_nemui2.webp", "yone_manzoku": "img/cut/yone_manzoku.webp", "yone_okashi2": "img/cut/yone_okashi2.webp"};
chSkinVars();
function avSrc(k){return k&&AVS[k]?AVS[k][1]:APPICON}
function myAv(){return avSrc(REC.av)}
function avModal(){
  const cur=REC.av||"";
  const m=modal(`<h3>アバターをえらぶ</h3><div class="avsc">
    <div class="avgr"><div class="avgt">デフォルト</div><div class="avgl"><button class="avi ${cur?"":"on"}" data-k=""><img src="${APPICON}" alt="アプリアイコン"></button></div></div>
    ${AVCH.map(([c,n,col])=>`<div class="avgr"><div class="avgt" style="color:${col}">${n}</div><div class="avgl">${Object.keys(AVS).filter(k=>k.startsWith(c+"_")).map(k=>`<button class="avi ${cur===k?"on":""}" data-k="${k}" aria-label="${n} ${AVS[k][0]}"><img src="${AVS[k][1]}" alt=""><small>${AVS[k][0]}</small></button>`).join("")}</div></div>`).join("")}
  </div><button class="big sec" id="avc">とじる</button>`);
  m.querySelector(".mbox").classList.add("avbox");
  m.querySelectorAll(".avi").forEach(b=>b.onclick=()=>{REC.av=b.dataset.k;saveRec();se("item");m.remove();if(NET.nr&&NET.screen==="lobby"){setPres({av:REC.av||""});renderLobby()}else navTo(NAV)});
  m.querySelector("#avc").onclick=()=>m.remove();
}

let NAV="home";
function shell(tab,inner){
  NAV=tab;gInit();const L=lvInfo(),mc=msClaimable();
  return`<div class="sg">
   <div class="tbar">
    <button class="avbtn" id="avb" aria-label="アバターを変える"><img class="av" src="${myAv()}" alt=""><i>✎</i></button>
    <div class="pinfo"><button class="pname" id="pname">${esc(REC.name||"プレイヤー")} ✎</button><span id="cico" class="cico">${CLOUD.user?(CLOUD.err?"⚠️":"☁️"):""}</span>
     <div class="lvrow"><span class="lv">Lv.${L.lv}</span><div class="xpb"><i style="width:${L.cur/L.need*100}%"></i></div></div></div>
    <div class="pills"><div class="pill coin">🪙<b class="mono">${REC.coins}</b></div><div class="pill part">🔩<b class="mono">${REC.parts||0}</b></div>${REC.tix?`<div class="pill tix">🎟️<b class="mono">${REC.tix}</b></div>`:""}</div>
   </div>
   <div class="pg">${inner}</div>
   <nav class="bnav">
    ${[["home","🏠","ホーム"],["road","📗","ロード"],["battle","⚔️","バトル"],["gacha","🎰","ガチャ"],["col","🧰","コレクション"],["set","⚙️","設定"]].map(([t,i,l])=>`<button data-nav="${t}" class="${tab===t?"on":""}"><span>${i}</span><small>${l}</small>${t==="home"&&mc?`<em class="bdg">${mc}</em>`:""}</button>`).join("")}
   </nav></div>`;
}
function bindShell(){
  app.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>{se("key","IN");navTo(b.dataset.nav)});
  const pn=$("#pname");if(pn)pn.onclick=nameModal;const avb=$("#avb");if(avb)avb.onclick=avModal;
}
function navTo(t){
  if(ONTITLE){titleCloud();return}
  if(t==="home")return homeScreen();
  if(t==="battle")return vsMenu();
  if(t==="road")return roadScreen();
  if(t==="gacha"||t==="col")return gachaScreen(t);
  if(t==="set")return settingsScreen();
}
function modal(html){const m=document.createElement("div");m.className="mdl";m.innerHTML=`<div class="mbox">${html}</div>`;document.body.appendChild(m);m.onclick=e=>{if(e.target===m)m.remove()};return m}
function nameModal(){
  const m=modal(`<h3>名前を変える</h3><input id="nmi" maxlength="10" value="${esc(REC.name||"")}" placeholder="なまえ"><button class="big" id="nmok">決定</button>`);
  m.querySelector("#nmok").onclick=()=>{REC.name=m.querySelector("#nmi").value.trim()||"プレイヤー";saveRec();m.remove();navTo(NAV)};
}
function newsModal(){const m=modal(`<h3>📢 お知らせ</h3>${NEWS.map(([d,t])=>`<div class="nw"><span>${d}</span>${t}</div>`).join("")}<button class="big sec" id="nwok">とじる</button>`);m.querySelector("#nwok").onclick=()=>m.remove()}
function missionHTML(){
  const s=msState();
  return MISSIONS.map(m=>{const v=Math.min(s[m.id]||0,m.goal),done=v>=m.goal,got=s.got[m.id];
    return`<div class="ms ${done?"done":""} ${got?"got":""}"><div class="mt"><b>${m.n}</b><div class="mp"><i style="width:${v/m.goal*100}%"></i></div><small>${v}/${m.goal}</small></div>
     ${got?`<span class="mgot">受取済</span>`:done?`<button class="mclaim" data-m="${m.id}">🪙${m.rw}<br>受け取る</button>`:`<span class="mrw">🪙${m.rw}</span>`}</div>`}).join("");
}
function bindMissions(){app.querySelectorAll(".mclaim").forEach(b=>b.onclick=()=>{const m=MISSIONS.find(x=>x.id===b.dataset.m),s=msState();if(s.got[m.id])return;s.got[m.id]=1;addCoins(m.rw);se("item");toast(`🪙 +${m.rw}コイン!`);if(m.id==="all")setTimeout(()=>giveBoost(15,"デイリーミッション全達成!"),600);homeScreen()})}
function homeScreen(){
  stopTimer();stopCpu();bgmStop();leaveNet&&leaveNet();
  if(REC._dailyNew){REC._dailyNew=false;saveRec();setTimeout(()=>toast("🪙 ログインボーナス +100コイン"),400)}
  const sg=REC.soloGr||"1",bt=recArr("ta",sg)[0],bs=recArr("sa",sg)[0],eq=REC.eq||{},L=curCalc();
  const myCalc=eq.skin?miniCalc(eq.skin):miniCalc("_");
  app.innerHTML=shell("home",`
   ${nagHTML()}
   ${examCardHTML()}
   <button class="xpc frh" id="frh"><span>👥 フレンド</span><span>応援・ランキング・対戦 ›</span></button>
   <button class="xpc" id="xpc"><span>📊 今週のXP <b>${wxp().xp}</b></span><span>${xpMul()>1?`<em>⚡2倍中</em>`:""}週間ランキング ›</span></button>
   <div class="hbnr" id="bnr">
    <div class="bntx"><em>PICK UP</em><b>電卓ガチャ</b><span>UR「黄金の電卓」「宇宙の電卓」排出中!</span><small>10連でSR以上1つ確定</small></div>
    <div class="bncs"><div class="bnc b1">${miniCalc("gold")}</div><div class="bnc b2">${miniCalc("cosmos")}</div></div>
    <div class="shine"></div>
   </div>
   <div class="hrow">
    <div class="side">${nbDone()?"":`<button class="sbt nb" id="nbb">🎁<small>ログボ</small>${nbReady()?`<em class="bdg">!</em>`:""}</button>`}<button class="sbt" id="news">📢<small>お知らせ</small></button><button class="sbt" id="msb">📋<small>ミッション</small>${msClaimable()?`<em class="bdg">${msClaimable()}</em>`:""}</button></div>
    <div class="mycalc" id="myc"><div class="mcl">マイ電卓</div>${myCalc}<div class="mcn">${L.name}${eq.skin?" × "+GI[eq.skin].n:""}</div></div>
   </div>
   ${CLOUD.ok&&!CLOUD.user?`<button class="cnudge" id="cnudge">☁️ Googleでログインしてデータを保存 <b>›</b></button>`:""}
   <button class="hroad" id="hroad"><i>📗</i><span><b>簿記ロード 日商3級・2級・1級</b><small>1日1レッスン・2〜3分で基礎から</small></span><em>›</em></button>
   <button class="btlbtn" id="btl"><span class="bl1">⚔️ バトル</span><span class="bl2">CPU対戦 / オンライン対戦</span><i class="glow"></i></button>
   <div class="solo2">
    <button class="sbtn2 ta" id="ta"><b>⏱ タイムアタック</b><small>${bt?`${grL(sg)} BEST `+fmtT(bt.ms):"1・2・3級から選べる"}</small></button>
    <button class="sbtn2 sa" id="sa"><b>⚡ スコアアタック</b><small>${bs?`${grL(sg)} BEST `+bs.pts+"pt":"3分で何点?"}</small></button>
   </div>
   <div class="mpanel" id="mpanel"><div class="mph">📋 デイリーミッション<small>毎日リセット</small></div>${missionHTML()}</div>`);
  bindShell();bindMissions();
  $("#bnr").onclick=()=>navTo("gacha");$("#myc").onclick=()=>navTo("col");
  $("#btl").onclick=()=>navTo("battle");$("#hroad").onclick=()=>navTo("road");$("#ta").onclick=()=>soloModal("ta");$("#sa").onclick=()=>soloModal("sa");
  $("#news").onclick=newsModal;const nbb=$("#nbb");if(nbb)nbb.onclick=nbModal;
  {const ng=$("#nag");if(ng)ng.onclick=()=>{hap("tap");navTo("road")};const xc=$("#xpc");if(xc)xc.onclick=()=>xpBoard();const fh=$("#frh");if(fh)fh.onclick=()=>frScreen();const ex=$("#exd");if(ex)ex.onclick=()=>examSet();setTimeout(()=>{frPending();frInbox()},1500);nagApply()}
  if(REC.name&&REC.tut&&!REC.notifAsked&&!TUT.on&&!TUT.asking&&!document.querySelector(".mdl")&&!$("#rdov")&&"Notification" in window&&Notification.permission==="default")setTimeout(()=>{if(!document.querySelector(".mdl"))notifAsk()},700);
  else if(nbReady()&&REC.name&&!TUT.on&&!TUT.asking&&!document.querySelector(".mdl")&&!$("#rdov"))setTimeout(()=>{if(NAV==="home"&&!TUT.on&&!TUT.asking&&!document.querySelector(".mdl")&&!$("#rdov"))nbModal()},REC._dailyNew?900:300);const cn=$("#cnudge");if(cn)cn.onclick=()=>navTo("set");$("#msb").onclick=()=>$("#mpanel").scrollIntoView({behavior:"smooth",block:"center"});
  window.scrollTo(0,0);
}


/* ================= タイトル画面 ================= */
let ONTITLE=false;
function titleScreen(){
  ONTITLE=true;stopTimer&&stopTimer();stopCpu&&stopCpu();bgmStop();leaveNet&&leaveNet();
  document.querySelectorAll(".mdl,.gov,.tts").forEach(x=>x.remove());
  const keys=["1","3","7","9","+","−","×","÷","=","00","%","AC","M+","GT","¥","入"];
  const t=document.createElement("div");t.className="tts";
  t.innerHTML=`<div class="tray"></div><div class="tbgk">${Array.from({length:22},(_,i)=>`<span style="--x:${(i*41)%100}%;--fs:${14+(i*7)%22}px;--o:${.08+((i*13)%10)/60};--d:${9+(i*5)%9}s;--dl:${-(i*1.7)%12}s;--r:${(i%2?1:-1)*(90+(i*37)%200)}deg">${keys[i%keys.length]}</span>`).join("")}</div>
    <img class="tic" src="${APPICON}" alt="">
    <div class="tlg"><em>ボキバトル</em><span class="k1">1級</span></div>
    <div class="tsub">簿記 早解きバトル(全商1級・日商2級・3級)</div>
    <div class="tstart">TAP TO START</div>
    <div class="tcl" id="tcl"></div>
    <div class="tft">ver 1.5 ・ データはこの端末${CLOUD.ok?"(Googleログインでクラウド)":""}に保存されます</div><div class="twh"></div>`;
  document.body.appendChild(t);
  app.innerHTML="";
  titleCloud();
  t.onclick=e=>{
    if(e.target.closest(".gbtn,button"))return;
    if(t.classList.contains("go"))return;
    audioInit();se("gopen","SR");
    t.classList.add("go");
    setTimeout(()=>{t.remove();ONTITLE=false;homeScreen();if(!REC.name)setTimeout(firstName,350)},430);
  };
}
function titleCloud(){
  const c=document.querySelector("#tcl");if(!c)return;
  if(!CLOUD.ok){c.innerHTML="";return}
  if(CLOUD.user){const u=CLOUD.user,nm=(u.user_metadata&&(u.user_metadata.full_name||u.user_metadata.name))||u.email||"";c.innerHTML=`<small>☁️ ${esc(nm)} でログイン中</small>`}
  else{c.innerHTML=`<button class="gbtn" id="tglog"><span class="gg">G</span>Googleでログイン(データ引き継ぎ)</button>`;c.querySelector("#tglog").onclick=e=>{e.stopPropagation();cloudLogin()}}
}
/* ================= チュートリアル(ヨネばあちゃんが案内) ================= */
const TUT={on:false};
function notifAsk(cb){
  if(REC.notifAsked||!("Notification" in window)||Notification.permission!=="default"){cb&&cb();return}
  REC.notifAsked=1;saveRec();
  const m=modal(`<div class="tutm">${castFace("tencho","nikkori","tutf")}<h3>🔔 通知をONにする?</h3>
    <div class="dwarn">勉強をサボりそうな日に、ヨネが通知で声をかけるよ。<br>連続記録が途切れそうなときも教えてあげる。<br><small>あとから設定画面でいつでも変えられるよ。</small></div>
    <button class="big" id="nfy">通知をONにする</button><button class="big sec" id="nfn">あとで</button></div>`);
  m.onclick=null;
  m.querySelector("#nfy").onclick=async()=>{m.remove();await notifSetup(true);cb&&cb()};
  m.querySelector("#nfn").onclick=()=>{m.remove();cb&&cb()};
}
function tutAsk(){
  if(!REC.notifAsked&&"Notification" in window&&Notification.permission==="default"){notifAsk(tutAsk);return}
  if(REC.tut){TUT.asking=false;return}
  const m=modal(`<div class="tutm">${castFace("tencho","nikkori","tutf")}<h3>チュートリアルをやる?</h3>
    <div class="dwarn">ヨネばあちゃんが<b>3分くらい</b>で遊び方を案内するよ。<br>終わるとガチャチケット×3がもらえる。あとから設定画面でいつでもやり直せるよ。</div>
    <button class="big" id="tuy">やる!</button><button class="big sec" id="tun">スキップ</button></div>`);
  m.onclick=null;
  m.querySelector("#tuy").onclick=()=>{TUT.asking=false;m.remove();audioInit();tutStart()};
  m.querySelector("#tun").onclick=()=>{TUT.asking=false;REC.tut="skip";saveRec();m.remove();navTo("home")};
}
/* セリフを順に出す。sel を渡すとその場所にスポットライト */
function tutSay(lines,done){
  let i=0;const old=$("#tutov");if(old)old.remove();
  const ov=document.createElement("div");ov.id="tutov";document.body.appendChild(ov);
  const show=()=>{
    if(i>=lines.length){ov.remove();if(done)done();return}
    const[face,text,sel]=lines[i];const t=sel&&document.querySelector(sel);let ring="",pos="bottom";
    if(t){t.scrollIntoView({block:"center"});const r=t.getBoundingClientRect();ring=`<div class="tutring" style="left:${r.left-6}px;top:${r.top-6}px;width:${r.width+12}px;height:${r.height+12}px"></div>`;if(r.top+r.height/2>innerHeight*.55)pos="top"}
    ov.className=t?"spot":"";
    ov.innerHTML=`${ring}<div class="tutbox ${pos}">${castFace("tencho",face,"tutf")}<div class="tutt"><b>ヨネばあちゃん</b><div class="tutx"></div><small>${i+1}/${lines.length} ・ タップで次へ</small></div></div>`;
    ov._tw=typeOut(ov.querySelector(".tutx"),text,"tencho");
  };
  ov.onclick=()=>{if(ov._tw&&!ov._tw.done){ov._tw.skip();return}se("key","IN");i++;show()};
  setTimeout(show,t0Delay(lines));
}
function t0Delay(lines){return lines[0]&&lines[0][2]?250:0}
function tutStart(){
  TUT.on=true;navTo("home");
  tutSay([["nikkori","いらっしゃい。わたしはこの店の店長、ヨネばあちゃんだよ。"],
    ["aramaa","ここは簿記をゲームで覚えるお店さ。あらまぁ、勉強になるねぇ。"],
    ["tsujo","まずは「簿記ロード」で、仕訳のきほんを1つやってみようかね。","#hroad"]],()=>rdRun({kind:"tut"}));
}
function tutRoadSteps(){const TF=(l,r,cap)=>`<div class="tfm"><div class="tfh"><span>借方(左)</span><span>貸方(右)</span></div><div class="tfb"><span>${l}</span><span>${r}</span></div>${cap?`<div class="tfc">${cap}</div>`:""}</div>`;
  return[
  TALK([["tencho","はじめまして、ヨネだよ。簿記をまったく知らなくても大丈夫。きほんの「き」から教えるからね。"],
        ["tencho","<b>簿記</b>っていうのは、お店のお金やモノの出入りを、決まったルールでノートに記録することだよ。"],
        ["tencho","ルールが決まってるから、だれが書いても、だれが読んでも同じようにわかる。お店の家計簿みたいなものだね。"]],
       {n:"簿記(ぼき)",d:"お店のお金・モノの動きを、決まった書き方で記録すること。この書き方さえ覚えれば、ほかは全部その応用!"}),
  TALK([["tencho","たとえば「商品を 5,000円 仕入れて、現金で払った」とするね。"],
        ["tencho","このとき起きたことは2つ。<b>①商品を仕入れた</b> と <b>②現金が減った</b>。"],
        ["tencho","簿記では、1つの取引をこんなふうに<b>2つに分けて、左と右に並べて</b>書くの。これを<b>仕訳(しわけ)</b>っていうよ。"]],
       {n:"仕訳(しわけ)",d:TF("仕入 5,000","現金 5,000","取引を左と右に分けて書く")}),
  TALK([["tencho","この「T」の字みたいな形を<b>T字勘定</b>(Tフォーム)っていうの。真ん中の線で左と右に分かれてるでしょ。"],
        ["tencho","左側を<b>借方(かりかた)</b>、右側を<b>貸方(かしかた)</b>って呼ぶよ。"],
        ["tencho","お金を「借りる」「貸す」とは関係ない、ただの名前だから気にしないでね。<b>借方=左、貸方=右</b>。これだけ覚えればいいよ。"],
        ["tencho","覚え方はね、「か<b>り</b>」の「り」は最後を<b>左</b>にはらう、「か<b>し</b>」の「し」は最後を<b>右</b>にはらう。"]],
       {n:"借方と貸方",d:TF("借方(かりかた)<br><small>「り」は左にはらう</small>","貸方(かしかた)<br><small>「し」は右にはらう</small>")}),
  MC("借方(かりかた)は、左と右のどっち?",["左","右"],"左","「かり」の「り」は左にはらう。借方=左、貸方=右だよ。"),
  TALK([["tencho","「現金」「仕入」「売上」みたいに、取引につける名前を<b>勘定科目(かんじょうかもく)</b>っていうよ。"],
        ["tencho","じゃあ、どっちに書くかはどう決めるか。最初は<b>この3つだけ</b>覚えればOK!"],
        ["tencho","①<b>現金</b>みたいな「持っているもの(資産)」は、<b>増えたら左、減ったら右</b>。"],
        ["tencho","②<b>仕入</b>みたいな「お金を使ったこと(費用)」は<b>左</b>。"],
        ["tencho","③<b>売上</b>みたいな「もうけ(収益)」は<b>右</b>。"]],
       {n:"左右のきまり(はじめの3つ)",d:`<b>現金</b>(資産):増えたら<b>左</b>/減ったら<b>右</b><br><b>仕入</b>(費用):<b>左</b><br><b>売上</b>(収益):<b>右</b>`}),
  S("現金","現金はお金そのもの。持っていてうれしいもの=資産。だから増えたら左だよ。"),
  LR("商品 5,000円を仕入れ、代金は現金で支払った。それぞれ左と右のどっちに書く?",["仕入"],["現金"],[],"仕入(費用)は左。現金は減ったので右。"),
  TALK([["tencho","左右が決まったら、あとは金額を書けば仕訳の完成。"],
        ["tencho","ポイントは、<b>左の金額と右の金額は必ず同じ</b>になること。片方だけ書き忘れるとすぐわかるのが簿記のいいところだよ。"],
        ["tencho","じゃあ実際に作ってみよう。①左の科目 → ❶左の金額 → ②右の科目 → ❷右の金額の順に埋めてね。"]],
       {n:"仕訳の書き方",d:TF("① 科目 ❶ 金額","② 科目 ❷ 金額","左の金額=右の金額")}),
  JR("商品 5,000円を仕入れ、代金は現金で支払った。",[["仕入",5000]],[["現金",5000]],["売上","買掛金"]),
  TALK([["tencho","よくできたね!じゃあ今度は、お店が商品を<b>売った</b>ときだよ。"],
        ["tencho","商品を売って現金をもらった → <b>現金が増えた</b>から左。もうけの<b>売上</b>は右だね。"]],null),
  JR("商品を 3,000円で売り、代金は現金で受け取った。",[["現金",3000]],[["売上",3000]],["仕入","買掛金"]),
  TALK([["tencho","最後は電卓。簿記では計算もたくさん出てくるけど、ほとんどは<b>たし算・ひき算・かけ算</b>だよ。"]],null),
  CALC("商品 1個 1,200円を 3個 仕入れた。仕入の金額は?","仕入",3600,"1,200×3=3,600。電卓で「1200 × 3 =」と打って「入力」"),
  TALK([["tencho","これで仕訳のきほんはおしまい!「左と右に分けて、金額は同じ」。これがわかれば、もう簿記の入り口に立ってるよ。"],
        ["tencho","ロードでは、ほかの勘定科目も1つずつ増やしていくから、毎日1レッスンずつ進めようね。"]],null)]}
function tutAfterRoad(){
  navTo("home");
  tutSay([["nikkori","上手だねぇ!仕訳はブロックを置いて作るんだよ。"],
    ["tsujo","次は電卓で戦う「バトル」。ニヤ豆が手加減してくれるってさ。","#btl"]],tutBattle);
}
function tutBattle(){
  startBattle("cpu",{lv:0,seed:`${newCode()}:${Date.now()}#tut`,oppName:"ニヤ豆(手加減)",cpuWho:0,cpuGr:"3"});
  G.tut=1;G.cpuL={n:"手加減",read:45,spd:90,acc:.45,itm:0};
  setTimeout(()=>{if(!G||!G.tut||G.ended)return;pause();
    tutSay([["tsujo","上の問題の<b>空欄</b>をタップして、下の<b>電卓</b>で計算するよ。",".sheet"],
      ["nikkori","計算できたら<b>「入力」</b>キー。正解すると相手にダメージ!","#calc"],
      ["odoroki","続けて正解すると<b>連鎖</b>がのびて、どんどん強い攻撃になるよ。"],
      ["konwaku","相手の攻撃は<b>赤いしましま</b>で予告されるよ。当たるまでに正解すると<b>相殺</b>して打ち消せるからね。大きい攻撃ほど、当たるまで時間があるよ。",".hud"],
      ["aramaa","わからないときは少し待つと、打ち方の<b>ガイド</b>が出るからね。さあ、やってごらん。"]],()=>{if(G&&!G.ended)resume()})},5700);
}
function tutAfterBattle(win){
  navTo("home");
  tutSay([[win?"nikkori":"aramaa",win?"勝ったねぇ!おばあちゃん、鼻が高いよ。":"あらまぁ、負けちゃったねぇ。でも勉強になったでしょう?"],
    ["tsujo","最後に、お店の中を案内しようね。"],
    ["tsujo","<b>簿記ロード</b>。3級から1級まで、ストーリーで順番に学べるよ。","#hroad"],
    ["nikkori","<b>バトル</b>。CPUやお友だちと対戦。ランクマッチもあるよ。","#btl"],
    ["tsujo","<b>タイムアタック・スコアアタック</b>。級を選んで記録に挑戦。ランキングもあるよ。","#ta"],
    ["nikkori","<b>ミッション</b>。毎日達成するとコインがもらえるよ。","#msb"],
    ["okashi","コインは<b>ガチャ</b>で使ってね。電卓のスキンやアバターが当たるよ。",'[data-nav="gacha"]'],
    ["tsujo","<b>設定</b>では電卓の種類や音を変えられる。このチュートリアルもここからやり直せるよ。",'[data-nav="set"]']],tutFinish);
}
function tutFinish(){
  const first=REC.tut!=="done";TUT.on=false;REC.tut="done";if(first)REC.tix=(REC.tix||0)+3;saveRec();se("win");
  const m=modal(`<div class="tutm">${castFace("tencho","okashi","tutf")}<h3>🎉 チュートリアル完了!</h3><div class="dwarn">${first?"ごほうびに <b>🎟️ ガチャチケット×3</b> をあげようねぇ。":"おさらい、えらいねぇ。"}<br>まずは簿記ロードの1レッスンからどうぞ。</div><button class="big" id="tuok">はじめる!</button></div>`);
  m.querySelector("#tuok").onclick=()=>{m.remove();navTo("home")};
}
function firstName(){
  const m=modal(`<h3>👋 ようこそ!</h3><div class="dwarn" style="margin-bottom:10px">対戦で表示される名前を決めよう(あとで変えられるよ)</div><input id="nmi" maxlength="10" placeholder="なまえ"><button class="big" id="nmok">はじめる!</button>`);
  m.onclick=null;
  m.querySelector("#nmok").onclick=()=>{REC.name=m.querySelector("#nmi").value.trim()||"プレイヤー";saveRec();m.remove();if(!REC.tut)TUT.asking=true;homeScreen();setTimeout(tutAsk,300)};
}
/* ================= データ消去(リセマラ用) ================= */
function resetModal(){
  const m=modal(`<h3>🗑️ データを消す</h3>
    <div class="dwarn">コイン・ガチャのアイテム・レベル・記録・ログインボーナスの進み具合が<b>すべて消えて</b>、最初からになるよ。<br>${CLOUD.user?"<b>Googleでログイン中なので、クラウドのデータも初期化されます。</b><br>":""}元には戻せません。</div>
    <button class="big del" id="dl1">消す</button><button class="big sec" id="dlc">やめる</button>`);
  m.querySelector("#dlc").onclick=()=>m.remove();
  m.querySelector("#dl1").onclick=()=>{
    const b=m.querySelector("#dl1");
    if(!b.dataset.ok){b.dataset.ok="1";b.textContent="本当に消す(もう一度押す)";se("ng");return}
    m.remove();resetAll();
  };
}
async function resetAll(){
  const keep={};if(CLOUD.user)keep._cloudUid=CLOUD.user.id;
  const nm=REC.name;
  try{localStorage.removeItem(KEY)}catch(e){}
  REC=Object.assign({ta:[],sa:[],win:{cpu:0,cpuL:0,on:0,onL:0}},keep);
  gInit();saveRec();
  if(CLOUD.user){clearTimeout(CLOUD.timer);await cloudPush()}
  toast("データを消したよ");
  titleScreen();
}

/* ================= タイトル ================= */
function title(){homeScreen()}
function settingsScreen(){
  stopTimer();stopCpu();bgmStop();gInit();
  const bt=REC.ta[0],bs=REC.sa[0];
  const list=(arr,f)=>arr.length?arr.slice(0,3).map((r,i)=>`<div class="rec"><span>${i+1}. ${f(r)}</span><span class="r">${r.rank} <small style="color:var(--mute);font-weight:500">#${r.code}</small></span></div>`).join(""):`<div class="empty">まだ記録なし</div>`;
  app.innerHTML=shell("set",`<div class="title"><div class="pgh">⚙️ 設定</div>
   <div id="cloudbox">${cloudCardHTML()}</div>
   <div class="calcsel"><div class="cst">🧮 電卓の種類</div><div class="csl">${Object.entries(CALCS).map(([id,c])=>`<button data-c="${id}" class="${(REC.calc||"std")===id?"on":""}"><b>${c.name}</b><small>${c.sub}</small></button>`).join("")}</div></div>
   <div class="hand"><span>電卓を打つ手</span><div class="seg"><button data-h="0" class="${REC.lefty?"":"on"}">右手</button><button data-h="1" class="${REC.lefty?"on":""}">左手</button></div></div>
   <div class="hand"><span>お助けガイド(${AUTO_MS/1000}秒止まると自動表示)</span><div class="seg" id="ag"><button data-a="1" class="${REC.noAuto?"":"on"}">ON</button><button data-a="0" class="${REC.noAuto?"on":""}">OFF</button></div></div>
   <div class="hand"><span>次の問題で電卓をリセット(AC・MC)</span><div class="seg"><button data-r="1" class="${REC.noReset?"":"on"}">ON</button><button data-r="0" class="${REC.noReset?"on":""}">OFF</button></div></div>
   <div class="hand snd"><span>🔊 サウンド</span><div class="seg"><button data-s="se" class="${REC.se===false?"":"on"}">効果音</button><button data-s="bgm" class="${REC.bgm===false?"":"on"}">BGM</button><button data-s="hap" class="${REC.hap===false?"":"on"}">バイブ</button><button data-s="voice" class="${REC.voice===false?"":"on"}">ボイス</button></div>
    <input type="range" id="vol" min="0" max="1" step="0.05" value="${typeof REC.vol==="number"?REC.vol:0.7}"></div>
   <div class="code"><label>対戦コード(ソロモード用)</label>
    <div class="row"><input id="code" class="mono" inputmode="numeric" maxlength="6" value="${CODE}"><button class="sbtn" id="nc">🎲 新しく</button></div>
    <small>同じコードなら全員まったく同じ問題が出るよ。タイムを送り合って勝負もできる。</small></div>
   <div class="recs"><h3>⏱ タイムアタック 自己ベスト</h3>${list(REC.ta,r=>`<span class="mono">${fmtT(r.ms)}</span>`)}</div>
   <div class="recs"><h3>⚡ スコアアタック 自己ベスト</h3>${list(REC.sa,r=>`<span class="mono">${r.pts}pt</span>`)}</div>
   <div class="rules">● 出題範囲:連結会計/税効果/退職給付/減損/外貨換算/標準原価計算/CVP分析/最適セールスミックス<br>● 電卓とメモは右側(左手モードなら左側)。プレイ中も⇄で入れ替えOK。電卓の「入力」で答えを欄に入れる<br>● PCなら数字キー=電卓、Tab=入力、Ctrl+Enter=解答<br>● 記録はこの端末のブラウザに保存されます</div>
   <div class="hand"><span>🔔 サボったときの催促通知</span><div class="seg"><button id="ntf1" class="${REC.notif?"on":""}">ON</button><button id="ntf0" class="${REC.notif?"":"on"}">OFF</button></div></div>
   <h3 class="h3">👥 フレンドに見せる情報</h3>
   <div class="hand"><span>📍 今いる章</span><div class="seg"><button id="pv_r1" class="${frPriv().road?"on":""}">見せる</button><button id="pv_r0" class="${frPriv().road?"":"on"}">かくす</button></div></div>
   <div class="hand"><span>🕒 最終ログイン</span><div class="seg"><button id="pv_s1" class="${frPriv().seen!==false?"on":""}">見せる</button><button id="pv_s0" class="${frPriv().seen!==false?"":"on"}">かくす</button></div></div>
   <small class="bstn">レベル・連続日数・今週のXPは、いつもフレンドに見えるよ</small>
   <h3 class="h3">📈 対戦の記録</h3>${bstatHTML()}
   <button class="big sec" id="bugr" style="margin:6px 0 0">🐞 不具合・ご意見を送る</button>
   <button class="big sec" id="exset" style="margin:6px 0 0">🎯 試験日を設定</button>
   <button class="big sec" id="tutre" style="margin:6px 0 12px">🎓 チュートリアルをもう一度</button>
   <div class="dzone"><b>⚠️ データを消す</b><small>すべてのデータを消してタイトル画面から最初に戻るよ(リセマラ用)。</small><button class="big del ol" id="dreset">🗑️ データを消して最初から</button></div>
   <button class="big sec" id="totitle" style="margin-top:10px">🏁 タイトル画面へ</button>
  </div>`);bindShell();bindCloud();
  $("#dreset").onclick=resetModal;$("#totitle").onclick=titleScreen;$("#tutre").onclick=()=>{audioInit();tutStart()};$("#bugr").onclick=bugReport;$("#exset").onclick=examSet;
  $("#ntf1").onclick=async()=>{await notifSetup(true);navTo("set")};
  [["pv_r1","road",true],["pv_r0","road",false],["pv_s1","seen",true],["pv_s0","seen",false]].forEach(([id,k,v])=>{const b=$("#"+id);if(b)b.onclick=()=>{frPriv()[k]=v;saveRec();frSync();navTo("set")}});$("#ntf0").onclick=async()=>{await notifSetup(false);navTo("set")};
  const ci=$("#code");ci.oninput=()=>{ci.value=ci.value.replace(/\D/g,"");CODE=ci.value};
  $("#nc").onclick=()=>{CODE=newCode();ci.value=CODE};
  app.querySelectorAll(".csl button").forEach(b=>b.onclick=()=>{REC.calc=b.dataset.c;saveRec();app.querySelectorAll(".csl button").forEach(x=>x.classList.toggle("on",x===b));se("ok",2)});
  app.querySelectorAll(".seg button[data-h]").forEach(b=>b.onclick=()=>{REC.lefty=b.dataset.h==="1";saveRec();app.querySelectorAll(".seg button[data-h]").forEach(x=>x.classList.toggle("on",x===b))});
  app.querySelectorAll(".seg button[data-s]").forEach(b=>b.onclick=()=>{const k=b.dataset.s;REC[k]=REC[k]===false;saveRec();sndApply();b.classList.toggle("on",REC[k]!==false);if(k==="se"&&REC.se!==false){audioInit();se("ok",3)}if(k==="hap"&&REC.hap!==false)hap("heal");if(k==="voice"&&REC.voice!==false){audioInit();vSay("gou","ボイス オン!")}});
  const vol=$("#vol");if(vol){vol.oninput=()=>{REC.vol=+vol.value;saveRec();sndApply()};vol.onchange=()=>{audioInit();se("ok",1)}}
  app.querySelectorAll(".seg button[data-r]").forEach(b=>b.onclick=()=>{REC.noReset=b.dataset.r==="0";saveRec();app.querySelectorAll(".seg button[data-r]").forEach(x=>x.classList.toggle("on",x===b))});
  app.querySelectorAll(".seg button[data-a]").forEach(b=>b.onclick=()=>{REC.noAuto=b.dataset.a==="0";saveRec();app.querySelectorAll(".seg button[data-a]").forEach(x=>x.classList.toggle("on",x===b))});
  window.scrollTo(0,0);
}

/* ================= 対戦メニュー ================= */

function bsetHTML(){
  const s=bset(),seg=(k,opts)=>`<div class="bseg">${opts.map(([v,l])=>`<button class="${String(s[k])===v?"on":""}" data-bs="${k}=${v}">${l}</button>`).join("")}</div>`;
  const cl=road2Cleared().size;
  return`<div class="bset"><div class="bsr"><span>級</span>${seg("gr",[["1","全商1級"],["2","日商2級"],["3","日商3級"]])}</div>
   ${s.gr==="3"?`<div class="bsn">3級:売上原価・減価償却・貸倒引当金・消費税・商品有高帳・経過勘定など(日商3級)</div>`:`<div class="bsr"><span>範囲</span>${seg("sc",[["all","全部"],["com","商業"],["ind","工業"]])}</div>`}
   ${s.gr==="2"?`<div class="bsr"><span>ロード連動</span>${seg("road",[["false","オフ"],["true","オン"]])}</div><div class="bsn">${s.road?(cl?`2級ロードで進めた ${cl}章ぶんの問題だけが出るよ(CPU戦のみ)`:"まだ2級ロードを進めていないので、全範囲から出るよ"):"オンにすると、2級ロードで進めた章の問題だけが出る(CPU戦のみ)"}</div>`:""}
   <div class="bsn">オンライン対戦は、2人の「級・範囲」がそろっているときだけ始まるよ</div></div>`;
}
function cpuBtnsHTML(){
  const s=bset(),sub=["のんびり","ふつう","つよい"];
  const CC=CPUC[s.gr];
  if(!CC)return CPU_LV.map((c,i)=>`<button class="cpu" data-l="${i}"><b>${c.n}</b><small>${sub[i]}</small></button>`).join("");
  return CC.map((c,i)=>`<button class="cpu c2" data-l="${i}">${castFace(c.who,null,"sm")}<b>${c.n}</b><small>${sub[i]}</small></button>`).join("");
}
function startCpuBattle(lv){const s=bset(),c2=CPUC[s.gr]?CPUC[s.gr][lv]:null;
  startBattle("cpu",{lv,seed:battleBase(newCode()+":"+Date.now()),oppName:c2?c2.n:CPU_LV[lv].n,cpuWho:c2?lv:null,cpuGr:s.gr});
  const bp=battlesPlayed();if(G&&bp<EASY_N){const L=CPU_LV[lv];G.cpuL={...L,read:L.read*1.4,spd:L.spd*1.4,acc:Math.max(.4,L.acc-.1)};G.easy=EASY_N-bp}}
/* ================= ランクマッチ =================
   表:ティア(ブロンズ〜簿記マスター)+pt、裏:レート(イロ)でマッチングとCPUの強さを決める。
   順位表:public.rank_board(season,grade,user_id PK)。Googleログイン中だけ送信。 */
const TIERS=[["ブロンズ","🥉","#d08f55"],["シルバー","🥈","#c3cbe0"],["ゴールド","🥇","#f5c542"],["プラチナ","💠","#5fe0d0"],["ダイヤ","💎","#7ab8ff"],["簿記マスター","👑","#ff6ec7"]];
const RK_MASTER=1500,RK_WAIT=30;
const GHOSTS=["電卓の亡霊","夜勤の経理","決算の鬼","仕訳マシーン","伝説の簿記係","締め日の番人","貸借の妖精","監査の影"];
function seasonKey(d){d=d||new Date();const j=new Date(d.getTime()+9*3600e3);return j.getUTCFullYear()+"-"+String(j.getUTCMonth()+1).padStart(2,"0")}
function seasonLabel(k){const[y,m]=(k||seasonKey()).split("-");return`${y}年${+m}月シーズン`}
function rankOf(gr){REC.rank=REC.rank||{};let R=REC.rank[gr];const sk=seasonKey();
  if(!R)R=REC.rank[gr]={season:sk,r:1200,pt:0,w:0,l:0,best:0,streak:0,hist:[]};
  if(R.season!==sk){R.hist=(R.hist||[]).concat([{s:R.season,pt:R.pt,best:R.best,w:R.w,l:R.l}]).slice(-12);
    R.pt=Math.min(1200,Math.floor(R.pt*.5/100)*100);R.r=Math.round((R.r+1200)/2);R.w=0;R.l=0;R.best=R.pt;R.streak=0;R.season=sk;saveRec()}
  return R}
function tierOf(pt){if(pt>=RK_MASTER)return{t:5,div:"",in:pt-RK_MASTER};const t=Math.floor(pt/300);return{t,div:["III","II","I"][Math.floor(pt%300/100)],in:pt%100}}
function tierName(pt){const T=tierOf(pt);return TIERS[T.t][0]+(T.div?" "+T.div:"")}
function rkBadge(pt,sz){const T=tierOf(pt),c=TIERS[T.t];return`<span class="rkb ${sz||""}" style="--tc:${c[2]}"><i>${c[1]}</i><b>${tierName(pt)}</b></span>`}
function rkBar(pt){const T=tierOf(pt);return T.t===5?`<div class="rkbar m"><i style="width:100%"></i><span>${T.in} MP</span></div>`:`<div class="rkbar"><i style="width:${T.in}%;background:${TIERS[T.t][2]}"></i><span>${T.in} / 100 pt</span></div>`}
function rankApply(gr,win,oppR,cpu){
  const R=rankOf(gr),before=R.pt,tb=tierOf(before),r0=R.r;
  const exp=1/(1+Math.pow(10,(oppR-r0)/400));R.r=Math.round(r0+(cpu?20:32)*((win?1:0)-exp));
  let d,bonus=0;
  if(win){d=Math.round(20+Math.max(-8,Math.min(10,(oppR-r0)/20)));R.streak=Math.max(0,R.streak||0)+1;if(R.streak>=3)bonus=5;if(cpu)d=Math.round(d*.8);d+=bonus;R.w++}
  else{d=-Math.round(15+Math.max(-5,Math.min(8,(r0-oppR)/25)));R.streak=Math.min(0,R.streak||0)-1;R.l++}
  const floor=tb.t===5?RK_MASTER-100:tb.t*300;   /* ティア落ちなし(マスターだけダイヤIまで落ちる) */
  R.pt=Math.max(floor,Math.max(0,before+d));const ta=tierOf(R.pt);R.best=Math.max(R.best||0,R.pt);
  let msg="";
  if(ta.t>tb.t)msg=`⬆️ 昇格!${TIERS[ta.t][1]} ${tierName(R.pt)}`;
  else if(ta.t<tb.t)msg=`⬇️ 降格… ${tierName(R.pt)}`;
  else if(tierName(R.pt)!==tierName(before))msg=R.pt>before?`⬆️ ${tierName(R.pt)} に上がった!`:`⬇️ ${tierName(R.pt)} に下がった`;
  else if(!win&&R.pt===floor&&before+d<floor)msg=`🛡️ ${TIERS[tb.t][0]}から落ちることはないよ`;
  saveRec();rkUpload(gr);
  return{gr,before,after:R.pt,d:R.pt-before,msg,bonus,cpu}}
function rankResHTML(x){return`<div class="rkres"><div class="rkt">🏆 ランクマッチ ${grL(x.gr)}${x.cpu?" <small>(vs CPU)</small>":""}</div>
  ${rkBadge(x.after,"lg")}<div class="rkd ${x.d>=0?"up":"dn"}">${x.d>=0?"+":""}${x.d} pt</div>${rkBar(x.after)}
  ${x.bonus?`<div class="rkmsg">🔥 連勝ボーナス +${x.bonus}</div>`:""}${x.msg?`<div class="rkmsg">${x.msg}</div>`:""}</div>`}
function rkCpuL(r){const t=Math.max(-.3,Math.min(1.3,(r-800)/1200));return{n:"ゴースト",read:Math.max(4,16-10*t),spd:Math.max(6,28-17*t),acc:Math.min(.96,.65+.25*t),itm:Math.min(.7,.25+.35*t)}}
/* ---- マッチング(待合室 bb-q-<級> の presence を全員が同じ規則でペアにする) ---- */
const RQ={nr:null,gr:"",t0:0,id:"",tk:null,cand:null,candN:0,peers:[],off:false,unsub:null,munsub:null,inv:null,done:false};
function rkLeave(){if(RQ.tk)clearInterval(RQ.tk);RQ.tk=null;if(RQ.nr){try{RQ.unsub&&RQ.unsub();RQ.munsub&&RQ.munsub()}catch(e){}RQ.nr.leave().catch(()=>{})}RQ.nr=null;RQ.unsub=null;RQ.munsub=null;RQ.peers=[];RQ.inv=null}
async function rankQueue(gr,keep){
  stopCpu();leaveNet();rkLeave();NET.ranked=null;G=null;
  const R=rankOf(gr);Object.assign(RQ,{gr,t0:keep&&keep.t0?Math.max(keep.t0,Date.now()-(RK_WAIT-10)*1000):Date.now(),inv:null,done:false,id:Math.random().toString(36).slice(2,10),cand:null,candN:0,peers:[],off:false});
  app.innerHTML=`<div class="title"><div class="lobby rkq"><div class="lc">🏆 ランクマッチ ${grL(gr)}</div>${rkBadge(R.pt,"lg")}
    <div class="rkspin"></div><div class="ls" id="rqs">対戦相手をさがしています…</div><div class="rqt mono" id="rqt">0:00</div><small id="rqn"></small>
    <small class="rqh">${RK_WAIT}秒たっても見つからなければ、近い強さのCPU(ゴースト)と対戦します</small>
    <button class="big sec" id="rqc">キャンセル</button></div></div>`;
  $("#rqc").onclick=()=>{rkLeave();vsMenu()};
  RQ.tk=setInterval(rkTick,700);
  if(!ROOM||!navigator.onLine){RQ.off=true;return}
  try{const nr=await ROOM.join("bb-q-"+gr);if(RQ.gr!==gr||!RQ.tk){nr.leave().catch(()=>{});return}
    RQ.nr=nr;nr.presence({v:NETV,q:1,id:RQ.id,r:R.r,pt:R.pt,t:RQ.t0,nm:REC.name||"プレイヤー"}).catch(()=>{});
    RQ.unsub=nr.onPeers(ch=>{RQ.peers=ch.peers||[]});
    RQ.munsub=nr.onMsg(m=>{if(!m||RQ.done||RQ.gr!==gr)return;
      if(m.t==="inv"&&m.to===RQ.id){nr.send({t:"acc",to:m.from,from:RQ.id,code:m.code});rkCommit(m.code,m.from)}
      else if(m.t==="acc"&&m.to===RQ.id&&RQ.inv&&m.code===RQ.inv.code)rkCommit(m.code,m.from)})}catch(e){RQ.off=true}
}
function rkPair(){
  const t=Date.now(),seen=new Set();
  const list=RQ.peers.map(p=>p.presence).filter(p=>p&&p.q&&p.v===NETV&&p.id&&!seen.has(p.id)&&seen.add(p.id)).sort((a,b)=>(a.t-b.t)||(a.id<b.id?-1:1));
  const used=new Set();
  for(const a of list){if(used.has(a.id))continue;
    for(const b of list){if(b===a||used.has(b.id))continue;
      const w=(t-Math.min(a.t,b.t))/1000;
      if(Math.abs(a.r-b.r)<=150+12*w){used.add(a.id);used.add(b.id);if(a.id===RQ.id)return b;if(b.id===RQ.id)return a;break}}}
  return null}
function rkTick(){
  if(!RQ.tk)return;const el=(Date.now()-RQ.t0)/1000;
  const tt=$("#rqt");if(!tt){rkLeave();return}tt.textContent=fmtMS(Math.floor(el));
  const n=new Set(RQ.peers.map(p=>p.presence&&p.presence.q&&p.presence.id).filter(Boolean)).size;
  const rn=$("#rqn");if(rn)rn.textContent=RQ.off?"オンラインにつながらないので、CPUと対戦します":`いま${grL(RQ.gr)}で待っている人:${Math.max(1,n)}人`;
  if(RQ.done)return;
  const o=RQ.off?null:rkPair();
  if(RQ.inv&&Date.now()-RQ.inv.at>3500)RQ.inv=null;   /* 返事がなければ出し直す */
  if(o){const s1=$("#rqs");if(s1)s1.textContent=`相手が見つかった!(${o.nm||"?"})つないでいます…`;
    /* 先に待っていた方が招待を送り、相手の「OK」が返ってきてから2人とも部屋へ移る */
    const meP=(RQ.peers.map(p=>p.presence).find(p=>p&&p.id===RQ.id))||{t:RQ.t0,id:RQ.id};
    const iProp=(meP.t-o.t)<0||(meP.t===o.t&&RQ.id<o.id);
    if(iProp&&(!RQ.inv||RQ.inv.to!==o.id)){const code="rk"+[RQ.id,o.id].sort().join("");RQ.inv={to:o.id,code,at:Date.now()};RQ.nr&&RQ.nr.send({t:"inv",to:o.id,from:RQ.id,code})}
    else if(iProp&&RQ.inv&&Date.now()-RQ.inv.at>1200&&!RQ.inv.re){RQ.inv.re=1;RQ.nr&&RQ.nr.send({t:"inv",to:o.id,from:RQ.id,code:RQ.inv.code})}}
  else{const s1=$("#rqs");if(s1)s1.textContent="対戦相手をさがしています…"}
  if(el>=(RQ.off?4:RK_WAIT)){const gr=RQ.gr;rkLeave();rkCpuStart(gr)}
}
function rkCommit(code,oid){if(RQ.done)return;RQ.done=true;const gr=RQ.gr,t0=RQ.t0;se("ok",4);
  const s1=$("#rqs");if(s1)s1.textContent="マッチング成立!";
  setTimeout(()=>{rkLeave();lobby(code,REC.name||"プレイヤー",{gr,t0,oid})},400)}
function rkCpuStart(gr){
  const R=rankOf(gr),cr=Math.round(R.r+(Math.random()*120-60));NET.ranked=null;
  startBattle("cpu",{lv:1,seed:`${newCode()}:${Date.now()}#${gr}.all`,oppName:GHOSTS[Math.floor(Math.random()*GHOSTS.length)]+"(CPU)"});
  G.cpuL=rkCpuL(cr);G.ranked={gr,oppR:cr,cpu:true};
}
/* ---- アップロードと順位表 ---- */
const RKB={err:""};
async function rkUpload(gr){
  const sb=sbClient();if(!sb||!CLOUD.user)return;const R=rankOf(gr);
  try{let{data,error}=await sb.rpc("submit_rank",{p_season:R.season,p_grade:gr,p_rating:R.r,p_pt:R.pt,p_w:R.w,p_l:R.l,p_name:(REC.name||"プレイヤー").slice(0,10),p_av:REC.av||""});
    if(error&&/PGRST202|42883/.test(error.code||""))({error}=await sb.from("rank_board").upsert({season:R.season,grade:gr,user_id:CLOUD.user.id,name:(REC.name||"プレイヤー").slice(0,10),av:REC.av||"",rating:R.r,pt:R.pt,w:R.w,l:R.l,updated_at:new Date().toISOString()}));
    RKB.err=error?(error.code||error.message||"err"):(data==="reject"?"reject":"")}catch(e){RKB.err="net"}
}
async function rkBoard(gr){
  gr=gr||"1";const sk=seasonKey(),R=rankOf(gr);
  app.innerHTML=shell("battle",`<div class="title"><button class="back" id="bk">← もどる</button><div class="pgh">📊 順位表</div>
    <div class="rktabs">${["1","2","3"].map(g=>`<button data-g="${g}" class="${g===gr?"on":""}">${grL(g)}</button>`).join("")}</div>
    <div class="rksea">${seasonLabel(sk)}(毎月1日にリセット)</div>
    <div class="rkme">あなた:${rkBadge(R.pt)} <b>${tierOf(R.pt).t===5?tierOf(R.pt).in+" MP":R.pt+" pt"}</b> ・ ${R.w}勝${R.l}敗</div>
    <div id="rklist" class="rklist"><div class="ls">読み込み中…</div></div></div>`);bindShell();
  $("#bk").onclick=vsMenu;app.querySelectorAll(".rktabs button").forEach(b=>b.onclick=()=>rkBoard(b.dataset.g));
  const box=$("#rklist"),sb=sbClient();
  if(!sb){box.innerHTML=`<div class="ls">オンラインにつながらないので順位表を表示できません</div>`;return}
  if(CLOUD.user)await rkUpload(gr);
  let rows=[];
  try{const{data,error}=await sb.from("rank_board").select("user_id,name,av,pt,rating,w,l").eq("season",sk).eq("grade",gr).order("pt",{ascending:false}).order("rating",{ascending:false}).limit(100);
    if(error)throw error;rows=data||[]}
  catch(e){box.innerHTML=`<div class="ls">順位表を読み込めませんでした${e&&e.code==="42P01"?"(サーバーに順位表の表がまだありません)":e&&e.code==="42501"?"(順位表を読む権限がサーバーで許可されていません。管理者:grant文を実行してね)":""}<br><small class="mono">${esc(String(e&&(e.code||e.message)||e))}</small></div>`;return}
  if(!$("#rklist"))return;
  const me=CLOUD.user&&CLOUD.user.id;
  box.innerHTML=(CLOUD.user?"":`<button class="cnudge" id="rklog">☁️ Googleでログインすると順位表にのるよ <b>›</b></button>`)+
    (rows.length?rows.map((x,i)=>`<div class="rkrow ${x.user_id===me?"me":""}"><span class="rkn">${i+1}</span><img src="${avSrc(x.av)}" alt=""><b>${esc(x.name||"?")}</b>${rkBadge(x.pt,"sm")}<span class="rkp mono">${x.pt>=RK_MASTER?(x.pt-RK_MASTER)+"MP":x.pt+"pt"}</span><small>${x.w}-${x.l}</small></div>`).join(""):`<div class="ls">まだ誰ものっていません。最初の1人になろう!</div>`);
  const lg=$("#rklog");if(lg)lg.onclick=cloudLogin;
}
function rankMenuHTML(){
  const bp=battlesPlayed();if(bp<RANK_UNLOCK)return`<h3 class="h3">🏆 ランクマッチ</h3><div class="rklock">🔒 <b>CPU対戦を${RANK_UNLOCK}回遊ぶと開放</b><br><small>あと${RANK_UNLOCK-bp}回。まずは下のCPU対戦で慣れよう!</small><div class="rklbar"><i style="width:${bp/RANK_UNLOCK*100}%"></i></div></div>`;
  if(tipOnce("rkopen"))setTimeout(()=>toast("🏆 ランクマッチが開放されたよ!"),300);
  return`<h3 class="h3">🏆 ランクマッチ <small class="rksm">${seasonLabel()}</small></h3>
   <div class="rkcards">${["1","2","3"].map(gr=>{const R=rankOf(gr);return`<div class="rkc"><div class="rkg">${grL(gr)}</div>${rkBadge(R.pt)}${rkBar(R.pt)}<small>${R.w}勝${R.l}敗 ・ レート ${R.r}</small><button class="big rkgo" data-g="${gr}">ランクマッチ</button></div>`}).join("")}</div>
   <button class="sbtn rkbd" id="rkbd">📊 順位表を見る</button>`}
function vsMenu(){
  stopCpu();leaveNet();rkLeave();NET.ranked=null;bgmStop();
  app.innerHTML=shell("battle",`<div class="title">
   <div class="pgh">⚔️ バトル</div>
   ${rankMenuHTML()}
   ${bsetHTML()}
   <h3 class="h3">🤖 CPUと対戦</h3>
   <div class="cpus">${cpuBtnsHTML()}</div>
   <h3 class="h3">🌐 友達とオンライン対戦</h3>
   <div class="code">
    <label>名前</label><div class="row"><input id="nm" maxlength="10" value="${esc(REC.name||"")}" placeholder="なまえ" style="letter-spacing:0;font-family:inherit;font-size:18px"></div>
    <label style="display:block;margin-top:10px">部屋コード(相手と同じ数字を入れる)</label>
    <div class="row"><input id="rc" class="mono" inputmode="numeric" maxlength="6" value="${esc(REC.room||newCode())}"><button class="sbtn" id="join">入室する</button></div>
    <small>2人とも同じ部屋コードで入室すると対戦できるよ。相手もこのアプリを開ける(共有されている)必要がある。</small>
   </div>
   <details class="rulesd"><summary>📖 ルールとアイテム</summary>
   <div class="howto">
    <div>⏳ 体力は${HP0}からスタートして<b>じわじわ減っていく</b>。1分ごとに減るスピードが上がる(第1四半期→第2四半期→…→決算期末)</div>
    <div>⚔ 欄を1つ正解するごとに<b>相手を攻撃</b>。先に体力が0になった方の負け</div>
    <div>🔗 正解が続くと<b>連鎖</b>!攻撃は 1〜2連鎖=1、3〜4連鎖=2、5連鎖〜=3。<b>5連鎖目からは攻撃の半分だけ体力も回復</b>(上限${MAXHP})。まちがえる・スキップすると連鎖は0に</div>
    <div>⚠ 相手の攻撃は<b>少し後に着弾</b>(1ダメージは3秒、大きい攻撃ほど長く最大6秒)(HPバーの赤い縞)。それまでに正解すると<b>相殺</b>して打ち消せる。余った分は撃ち返す!</div>
    <div>⚡ 対戦では1欄だけの<b>速攻問題</b>と大問が交互に出る。欄は「入力」した瞬間に判定</div>
    <div>🔥 <b>5連鎖・8連鎖・11連鎖…</b>は大攻撃(攻撃+2)</div>
    <div>🎁 1題まるごと全欄正解するとアイテムを1つゲット(最大${MAX_ITEMS}個)</div>
   </div>
   <div class="itemlist">${Object.entries(ITEMS).map(([k,v])=>`<div class="il"><span class="ii">${v.i}</span><div><b>${v.n}</b>${v.self?`<em>自分</em>`:`<em class="atk">おじゃま</em>`}<br><small>${v.d}</small></div></div>`).join("")}</div>
   </details></div>`);bindShell();
  app.querySelectorAll(".cpu").forEach(b=>b.onclick=()=>startCpuBattle(+b.dataset.l));
  app.querySelectorAll(".rkgo").forEach(b=>b.onclick=()=>{const nm=($("#nm")&&$("#nm").value.trim())||REC.name||"プレイヤー";REC.name=nm;saveRec();audioInit();rankQueue(b.dataset.g)});
  if($("#rkbd"))$("#rkbd").onclick=()=>rkBoard(["2","3"].includes(bset().gr)?bset().gr:"1");
  app.querySelectorAll("[data-bs]").forEach(b=>b.onclick=()=>{const [k,v]=b.dataset.bs.split("=");const st=bset();st[k]=k==="road"?v==="true":v;saveRec();se("key","IN");vsMenu()});
  const rc=$("#rc");rc.oninput=()=>rc.value=rc.value.replace(/\D/g,"");
  $("#join").onclick=()=>{const nm=$("#nm").value.trim()||"プレイヤー";REC.name=nm;REC.room=rc.value||newCode();saveRec();lobby(REC.room,nm)};
  window.scrollTo(0,0);
}

/* ================= ゲーム状態 ================= */
let G=null,timerId=null,P=null;
const MEMO={tab:"draw",text:"",img:null};
function resetDesk(){MEMO.text="";MEMO.img=null;MEMO.drawMode=false;TAPE.lines=[];TAPE.cur="";Object.assign(C,{disp:"0",acc:null,op:null,fresh:true,mem:0,lastOp:null,lastArg:null,err:false,k:null,lastKey:"",hist:[],egg:0,gt:0})}
/* ===== タイムアタック・スコアアタック:級えらび+ランキング ===== */
/* バトル側の級の呼び名(1級だけ全商) */
function grL(g){g=String(g||"1");return g==="1"?"全商1級":g+"級"}
const SOLO_GR=[["1","全商1級","連結・税効果・原価計算など"],["2","2級","日商2級 商業・工業簿記"],["3","3級","日商3級 売上原価・減価償却など"]];
function recArr(mode,gr){gr=gr||"1";if(gr==="1")return REC[mode]=REC[mode]||[];return REC[mode+gr]=REC[mode+gr]||[]}
function soloBestTxt(mode,gr){const b=recArr(mode,gr)[0];return b?(mode==="ta"?fmtT(b.ms):b.pts+"pt"):"記録なし"}
function soloModal(mode){
  const cur=REC.soloGr||"1";
  const m=modal(`<h3>${mode==="ta"?"⏱ タイムアタック":"⚡ スコアアタック"}</h3><div class="sgsub">${mode==="ta"?`${TA_N}題を最速で解く(ミス1欄 +10秒)`:"3分間で何点とれるか"}</div>
    <div class="sglist">${SOLO_GR.map(([g,n,d])=>`<button class="sgb ${g===cur?"on":""}" data-g="${g}"><b>${n}</b><small>${d}</small><em>BEST ${soloBestTxt(mode,g)}</em></button>`).join("")}</div>
    <button class="big" id="sgo">スタート</button><button class="big sec" id="sgr">📊 ランキングを見る</button><button class="big sec" id="sgc">とじる</button>`);
  let g=cur;
  m.querySelectorAll(".sgb").forEach(b=>b.onclick=()=>{g=b.dataset.g;m.querySelectorAll(".sgb").forEach(x=>x.classList.toggle("on",x===b));se("key","IN")});
  m.querySelector("#sgo").onclick=()=>{REC.soloGr=g;saveRec();m.remove();audioInit();startSolo(mode,g)};
  m.querySelector("#sgr").onclick=()=>{m.remove();scBoard(mode,g)};
  m.querySelector("#sgc").onclick=()=>m.remove();
}
const SCB={err:""};
async function scUpload(mode,gr){
  const sb=sbClient();if(!sb||!CLOUD.user)return;const b=recArr(mode,gr)[0];if(!b)return;
  try{let{data,error}=await sb.rpc("submit_score",{p_mode:mode,p_grade:gr,p_score:mode==="ta"?b.ms:b.pts,p_rank:b.rank||"",p_name:(REC.name||"プレイヤー").slice(0,10),p_av:REC.av||""});
    if(error&&/PGRST202|42883/.test(error.code||""))({error}=await sb.from("score_board").upsert({mode,grade:gr,user_id:CLOUD.user.id,name:(REC.name||"プレイヤー").slice(0,10),av:REC.av||"",score:mode==="ta"?b.ms:b.pts,rank:b.rank||"",updated_at:new Date().toISOString()}));
    SCB.err=error?(error.code||error.message||"err"):(data==="reject"?"reject":"")}catch(e){SCB.err="net"}
}
async function scBoard(mode,gr){
  mode=mode||"ta";gr=gr||"1";
  const fmt=v=>mode==="ta"?fmtT(v):v+"pt";
  app.innerHTML=shell("home",`<div class="title"><button class="back" id="bk">← もどる</button><div class="pgh">📊 ランキング</div>
    <div class="rktabs">${[["ta","⏱ タイム"],["sa","⚡ スコア"]].map(([k,l])=>`<button data-m="${k}" class="${k===mode?"on":""}">${l}</button>`).join("")}</div>
    <div class="rktabs">${["1","2","3"].map(g=>`<button data-g="${g}" class="${g===gr?"on":""}">${grL(g)}</button>`).join("")}</div>
    <div class="rkme">あなたのベスト:<b>${soloBestTxt(mode,gr)}</b></div>
    <button class="big" id="scgo" style="margin-bottom:12px">${mode==="ta"?"⏱ タイムアタック":"⚡ スコアアタック"} ${grL(gr)}に挑戦</button>
    <div id="rklist" class="rklist"><div class="ls">読み込み中…</div></div></div>`);bindShell();
  $("#bk").onclick=()=>navTo("home");
  app.querySelectorAll(".rktabs button[data-m]").forEach(b=>b.onclick=()=>scBoard(b.dataset.m,gr));
  app.querySelectorAll(".rktabs button[data-g]").forEach(b=>b.onclick=()=>scBoard(mode,b.dataset.g));
  $("#scgo").onclick=()=>{REC.soloGr=gr;saveRec();audioInit();startSolo(mode,gr)};
  const box=$("#rklist"),sb=sbClient();
  if(!sb){box.innerHTML=`<div class="ls">オンラインにつながらないのでランキングを表示できません</div>`;return}
  if(CLOUD.user)await scUpload(mode,gr);
  let rows=[];
  try{const{data,error}=await sb.from("score_board").select("user_id,name,av,score,rank").eq("mode",mode).eq("grade",gr).order("score",{ascending:mode==="ta"}).limit(100);
    if(error)throw error;rows=data||[]}
  catch(e){box.innerHTML=`<div class="ls">ランキングを読み込めませんでした${e&&e.code==="42P01"?"(サーバーにランキングの表がまだありません)":e&&e.code==="42501"?"(ランキングを読む権限がサーバーで許可されていません)":""}<br><small class="mono">${esc(String(e&&(e.code||e.message)||e))}</small></div>`;return}
  if(!$("#rklist"))return;
  const me=CLOUD.user&&CLOUD.user.id;
  box.innerHTML=(CLOUD.user?"":`<button class="cnudge" id="rklog">☁️ Googleでログインするとランキングにのるよ <b>›</b></button>`)+
    (rows.length?rows.map((x,i)=>`<div class="rkrow ${x.user_id===me?"me":""}"><span class="rkn">${i+1}</span><img src="${avSrc(x.av)}" alt=""><b>${esc(x.name||"?")}</b><span class="srk ${x.rank||""}">${x.rank||""}</span><span class="rkp mono">${fmt(x.score)}</span></div>`).join(""):`<div class="ls">まだ誰ものっていません。最初の1人になろう!</div>`);
  const lg=$("#rklog");if(lg)lg.onclick=cloudLogin;
}
function startSolo(mode,gr){
  gr=gr||REC.soloGr||"1";
  if(!CODE)CODE=newCode();resetDesk();
  G={mode,gr,code:CODE,base:mode+":"+CODE+(gr==="1"?"":"#"+gr+".all"),qi:0,elapsed:0,running:false,t0:0,pen:0,missBlanks:0,okBlanks:0,perfect:0,pts:0,combo:0,maxCombo:0,fx:{}};
  countdown(()=>{G.running=true;G.t0=performance.now();nextProblem();startTimer();bgmStart("solo")});
}
function countdown(cb){
  let n=3;const tick=()=>{if(!G||G.ended)return;se("count",n);if(n===0){cb();return}app.innerHTML=`<div class="cd"><span>${n}</span></div>`;n--;setTimeout(tick,800)};tick();
}
function now(){return G.elapsed+(G.running?performance.now()-G.t0:0)}
function pause(){if(G.running){G.elapsed+=performance.now()-G.t0;G.running=false}}
function resume(){if(!G.running){G.t0=performance.now();G.running=true}}
function startTimer(){stopTimer();timerId=setInterval(tick,100)}
function stopTimer(){if(timerId)clearInterval(timerId);timerId=null}
const isVS=()=>G&&(G.mode==="cpu"||G.mode==="online");
function tick(){
  if(!G)return;
  drawHud();
  autoGuideTick();
  drainTick();
  fxTick();
}
function autoGuideTick(){
  if(!G||!P||P.locked||G.ended||REC.noAuto)return;
  if(G.fx.auto===P.active)return;
  const bl=P.blanks[P.active];if(!bl||bl.t!=="num"||!bl.g||P.vals[P.active]!=="")return;
  if(now()-(G.lastProg||0)>AUTO_MS){G.fx.auto=P.active;G.fx.gstep={b:-1,s:0};toast("🧮 お助けガイドを表示");paintGuide()}
}
function progress(){if(G){G.lastProg=now();G.fx.auto=-1}}
function drawHud(){
  if(!G)return;const t=$("#hudt");
  if(G.mode==="ta"){if(t)t.textContent=fmtT(now()+G.pen)}
  else if(G.mode==="sa"){const left=SA_MS-now();if(t){t.textContent=fmtT(left);t.classList.toggle("warn",left<30000)}if(left<=0&&!G.ended){G.ended=true;pause();finishSolo()}}
  else{if(t)t.textContent=fmtT(now());paintHP()}
}
function deskReset(){if(TAPE.lines.length&&!TAPE.lines[TAPE.lines.length-1].startsWith("──"))tapePush("── 次の問題 ──");TAPE.cur="";if(REC.noReset)return;Object.assign(C,{disp:"0",acc:null,op:null,fresh:true,mem:0,lastOp:null,lastArg:null,err:false,k:null,lastKey:"",hist:[],gt:0})}
function nextProblem(){deskReset();P=makeProblem(G.base,G.qi);G.qi++;G.fx.gstep={b:-1,s:0};progress();if(G.fx.guideNext){G.fx.guideNext=false;G.fx.guideUntil=now()+20000}if(isVS()&&G.fx.messyNext){G.fx.messyNext=false;const m=makeProblem(P.base,P.idx,1);if(m)P=m}renderGame()}
function skipProblem(){
  if(!G||!P||P.locked||G.ended)return;
  G.skips=(G.skips||0)+1;
  const np=makeProblem(G.base+":skip"+G.skips,G.qi);if(!np)return;
  const lost=isVS()?G.streak:G.mode==="sa"?G.combo:0;
  if(isVS()){if(G.streak>1)chainCut(G.streak,true);G.streak=0}if(G.mode==="sa")G.combo=0;
  deskReset();P=np;G.fx.gstep={b:-1,s:0};progress();renderGame();
  se("skip");
  toast(lost>0?`⏭ スキップ!${isVS()?"連鎖":"コンボ"}は0に`:"⏭ 問題を引き直した");
}

/* ================= 問題画面 ================= */
function hudHTML(){
  const sw=`<div style="display:flex;align-items:center;gap:4px"><button class="x" id="quit">✕</button><button class="sw" id="sw" title="電卓の左右を入れ替え">⇄</button><button class="sw mute" id="mute">${REC.se===false&&REC.bgm===false?"🔇":"🔊"}</button></div>`;
  if(G.mode==="ta")return`<div class="hud">${sw}<div class="t mono" id="hudt">0:00.0</div><div class="p"><b>${G.qi}</b> / ${TA_N}<br>${G.pen?`<span class="pen">+${G.pen/1000}s</span>`:"&nbsp;"}</div></div>`;
  if(G.mode==="sa")return`<div class="hud">${sw}<div class="t mono" id="hudt">0:00.0</div><div class="p"><b class="mono">${G.pts}</b>pt<br>${G.combo>1?`<span style="color:var(--gold)">🔥${G.combo}コンボ</span>`:"&nbsp;"}</div></div>`;
  return`<div class="hud vsh">${sw}
    <div class="hpwrap">
     <div class="hpl"><span class="hpn bav"><img id="avme" src="${avSrc(REC.av)}" alt="${esc(G.myName)}"><i id="stme" class="bstk"></i></span><div class="hpbar me"><i id="hpme"></i></div><span class="hpv mono" id="hpmev"></span></div>
     <div class="hpl"><span class="hpn bav"><img id="avop" class="op" src="${oppAv()}" alt="${esc(G.oppName)}"><i id="stop" class="bstk op"></i></span><div class="hpbar op"><i id="hpop"></i></div><span class="hpv mono" id="hpopv"></span></div>
    </div>
    <div class="p"><span class="t mono" id="hudt" style="font-size:14px;color:var(--mute)"></span><br><span id="stk" class="stk"></span></div></div>
   <div class="itembar" id="itembar"></div>`;
}

/* ===== 仕訳(T字)と精算表の表示 ===== */
const CIRW="①②③④⑤⑥⑦⑧",CIRB="❶❷❸❹❺❻❼❽";
function jrSlots(){return P.jr.L.concat(P.jr.R)}
function jrSheetHTML(){const n=Math.max(P.jr.L.length,P.jr.R.length),all=jrSlots();
  const cell=(x)=>{if(!x)return`<div class="tjs"></div><div class="tjs"></div>`;const k=all.indexOf(x);return`<div class="tjs"><span class="jslot" data-b="${x[0]}"><i>${CIRW[k]}</i><em>ここに置く</em></span></div><div class="tjs"><button class="blank tjb" data-b="${x[1]}"></button><i class="tjn">${CIRB[k]}</i></div>`};
  let rows="";for(let r=0;r<n;r++)rows+=`<div class="tjrow">${cell(P.jr.L[r])}<div class="tjbar"></div>${cell(P.jr.R[r])}</div>`;
  return`<div class="tj2"><div class="tjhd"><span>借方</span><span></span><span>貸方</span></div>${rows}</div><div class="tjans" id="tjans"></div>
   <div class="tjblk">${P.blocks.map(b=>`<button class="jblk" data-v="${esc(b)}">${esc(b)}</button>`).join("")}</div>
   ${isVS()?`<button class="big tjchk" id="tjchk">✔ 仕訳をチェック</button>`:""}`}
function jrTap(v){if(!P||P.locked)return;
  const slot=jrSlots().find(([ai])=>P.vals[ai]==="");if(!slot){toast("科目はもう全部置いたよ(枠をタップで外せる)");return}
  P.vals[slot[0]]=v;se("key","IN");progress();
  if(P.vals[P.active]!==""||P.blanks[P.active].blk){const nx=jrSlots().find(([,ni])=>P.vals[ni]==="");if(nx)P.active=nx[1]}
  paintBlanks();paintGuide()}
function jrUnTap(ai){if(!P||P.locked||P.vals[ai]==="")return;P.vals[ai]="";se("key","C");paintBlanks()}
function jrGrade(){const res=P.blanks.map(()=>false);
  for(const side of ["L","R"]){const ans=P.jr[side].map(([ai,ni])=>[P.blanks[ai].ans,P.blanks[ni].ans]);
    P.jr[side].forEach(([ai,ni])=>{const va=P.vals[ai],vn=evalExpr(P.vals[ni]);const k=ans.findIndex(x=>x&&x[0]===va&&Math.abs(x[1]-vn)<.5);
      if(k>=0){ans[k]=null;res[ai]=res[ni]=true}})}
  return res}
function jrCheck(){if(!P||P.locked||!isVS())return;
  if(P.vals.some(v=>v==="")){const e=jrSlots().find(([ai,ni])=>P.vals[ai]===""||P.vals[ni]==="");if(e&&P.vals[e[1]]==="")P.active=e[1];paintBlanks();paintGuide();toast("空いている枠があるよ");return}
  const res=jrGrade(),all=res.every(Boolean);
  res.forEach((ok,i)=>{P.judged[i]=ok});G.okBlanks+=res.filter(Boolean).length;G.missBlanks+=res.filter(x=>!x).length;
  paintBlanks();vsHit(all,app.querySelector(".tj2"));if(G.mode==="online")netPub();paintHP();
  setTimeout(()=>finishProblemVS(),650)}
function paintJr(){
  const res=P.locked?P.res:(P.judged&&P.judged.length?P.judged:null);
  app.querySelectorAll(".jslot").forEach(el=>{const i=+el.dataset.b,v=P.vals[i],jr=res?res[i]:undefined;const k=el.querySelector("i").outerHTML;
    el.className="jslot"+(v?" f":"")+(jr===true?" ok":jr===false?" ng":"");
    el.innerHTML=k+(v?`<b>${esc(v)}</b>`:`<em>ここに置く</em>`);
    el.onclick=()=>jrUnTap(i)});
  const used=P.blanks.map((b,i)=>b.blk?P.vals[i]:"").filter(Boolean);
  app.querySelectorAll(".jblk").forEach(b=>b.classList.toggle("used",used.includes(b.dataset.v)));
  const ans=$("#tjans");if(ans){const bad=res&&res.some(x=>x===false);
    ans.innerHTML=bad?`正解:(借)${P.jr.L.map(([ai,ni])=>P.blanks[ai].ans+" "+yen(P.blanks[ni].ans)).join("・")} /(貸)${P.jr.R.map(([ai,ni])=>P.blanks[ai].ans+" "+yen(P.blanks[ni].ans)).join("・")}`:"";ans.style.display=bad?"block":"none"}
  const ck=$("#tjchk");if(ck)ck.style.display=P.locked?"none":"";
}
function wsSheetHTML(){const H=["借","貸"],G=[["試算表",0],["修正記入",2],["損益計算書",4],["貸借対照表",6]];
  const cell=(v,ci)=>v&&typeof v==="object"?`<td class="wc" data-c="${ci}"><button class="blank wsb" data-b="${v.b}"></button></td>`:v==="‥"?`<td class="wm" data-c="${ci}">‥</td>`:`<td data-c="${ci}">${v===""?"":yen(v)}</td>`;
  return`<div class="wsn">${P.notes.map((n,i)=>`<div data-nt="${i}">${n}</div>`).join("")}</div>
   <div class="wsw"><table class="wst"><thead><tr><th rowspan="2" class="wn">勘定科目</th>${G.map(([g,ci])=>`<th colspan="2" data-g="${ci}">${g}</th>`).join("")}</tr>
   <tr>${G.map(([g,ci])=>H.map((h,k)=>`<th data-c="${ci+k}">${h}</th>`).join("")).join("")}</tr></thead><tbody>
   <tr class="wf"><td colspan="9">… ほか${P.fold[0]}行</td></tr>
   ${P.rows.map(([n,cs],ri)=>`<tr data-r="${ri}"><td class="wn">${n}</td>${cs.map((v,ci)=>cell(v,ci)).join("")}</tr>`).join("")}
   <tr class="wf"><td colspan="9">… ほか${P.fold[1]}行</td></tr></tbody></table></div>`}
function paintWs(){
  const a=P.locked?-1:P.active;let ac=-1,ar=-1;
  P.rows.forEach(([n,cs],ri)=>cs.forEach((v,ci)=>{if(v&&typeof v==="object"&&v.b===a){ac=ci;ar=ri}}));
  app.querySelectorAll(".wst th[data-c]").forEach(th=>th.classList.toggle("hl",+th.dataset.c===ac));
  app.querySelectorAll(".wst th[data-g]").forEach(th=>th.classList.toggle("hl",ac>=0&&Math.floor(ac/2)*2===+th.dataset.g));
  app.querySelectorAll(".wst tr[data-r]").forEach(tr=>tr.classList.toggle("hl",+tr.dataset.r===ar));
  const nt=a>=0&&P.blanks[a]?P.blanks[a].nt:-1;
  app.querySelectorAll(".wsn [data-nt]").forEach(d=>d.classList.toggle("on",+d.dataset.nt===nt))}
function renderGame(){
  const vs=isVS();
  app.innerHTML=`<div class="game">${hudHTML()}
   <div class="gbody ${REC.lefty?"lefty":""}" id="gb">
    <div class="gleft">
     <div class="prob" id="prob">
      ${P.quick?`<span class="cat quick">⚡ 速攻</span>`:P.diff===3&&isVS()?`<span class="cat hard">🔥 難問 連鎖+2</span>`:""}<span class="cat">${P.cat}</span>${P.messy?`<span class="cat messy">🔢 端数地獄</span>`:""}
      <div class="ptitle">${P.title}</div>
      ${P.data.length?"":"<!--nodata-->"}<table class="data" ${P.data.length?"":"style=\"display:none\""}>${P.data.map(([k,v])=>`<tr><td>${k}</td><td>${typeof v==="number"?yen(v):v}</td></tr>`).join("")}</table>
      ${P.ui==="jr"?`<div class="sheet jr">${jrSheetHTML()}</div>`:P.ui==="ws"?`<div class="sheet ws">${wsSheetHTML()}</div>`:`<div class="sheet">${P.lines.map(([lab,bi])=>`<div class="ln"><span class="lab">${lab}</span><button class="blank ${P.blanks[bi].t==="ch"?"ch":""}" data-b="${bi}"></button>${P.blanks[bi].t==="ch"?`<div class="chrow" data-cr="${bi}">${P.blanks[bi].opts.map(o=>`<button class="cho" data-b="${bi}" data-c="${o}">${o}</button>`).join("")}</div>`:""}</div>`).join("")}</div>`}
      ${P.note?`<div class="note">※${P.note}</div>`:""}
      <div class="note">電卓で計算 →「入力」で選択中の欄に入る</div>
     </div>
     <div class="abar" id="abar"><button class="ab sk" id="bsk"><span style="font-size:16px">⏭</span><small>スキップ</small></button><button class="ab nx" id="bnx">次の欄 ▶</button><button class="ab go" id="bgo">解答する</button></div>
    </div>
    <div class="gright" id="gr">
     <div class="memo2">
      <div class="mhead"><button data-t="draw" class="on">✍️</button><button data-t="text">📝</button><button id="mclr">全消し</button></div>
      <canvas id="cv"></canvas><textarea id="mt" placeholder="メモ"></textarea>
     </div>
     <div class="calc" id="calc">
      <div class="tape" id="tape"><div class="thead"><span>🧾 計算テープ</span><button id="tclr">消す</button><button id="dtog" class="dtog">✍️ 手書き</button></div><div class="tbody" id="tbody"></div></div>
      <div class="guide" id="guide"></div>
      <div class="cdisp"><div class="cind" id="cind"></div><div class="cnum mono" id="cnum">0</div></div>
      <div class="ckeys2" id="ckeys"></div>
      <div class="shufb" id="shufb"></div>
     </div>
    </div>
   </div></div>`;
  $("#quit").onclick=()=>{if(confirmQuit()){if(G&&G.ranked&&!G.ended&&G.running){const x=rankApply(G.ranked.gr,false,G.ranked.oppR,G.ranked.cpu);toast(`ランクマッチを抜けたので負け(${x.d}pt)`)}if(G&&G.mode==="online"){netForfeit()}G=null;stopCpu();title()}};
  $("#mute").onclick=()=>{const off=!(REC.se===false&&REC.bgm===false);REC.se=!off;REC.bgm=!off;REC.voice=!off;if(off&&vSyn())vSyn().cancel();saveRec();sndApply();$("#mute").textContent=off?"🔇":"🔊";toast(off?"サウンドOFF":"サウンドON")};
  $("#sw").onclick=()=>{REC.lefty=!REC.lefty;saveRec();$("#gb").classList.toggle("lefty",REC.lefty);setTimeout(fitCv,60);toast(REC.lefty?"左手モード:電卓を左に":"右手モード:電卓を右に")};
  app.querySelectorAll(".blank").forEach(b=>b.onclick=()=>{if(P.locked)return;const i=+b.dataset.b;if(P.judged&&P.judged[i]!==undefined)return;P.active=i;paintBlanks();paintGuide()});
  app.querySelectorAll(".cho").forEach(b=>b.onclick=()=>{if(P.locked)return;const i=+b.dataset.b;if(P.judged&&P.judged[i]!==undefined)return;P.active=i;P.vals[i]=b.dataset.c;progress();if(isVS())judgeBlank(i);advance()});
  app.querySelectorAll(".jblk").forEach(b=>b.onclick=()=>jrTap(b.dataset.v));{const ck=$("#tjchk");if(ck)ck.onclick=jrCheck}
  if(P.ui==="jr"&&P.blanks[P.active]&&P.blanks[P.active].blk){const f=P.blanks.findIndex(b=>!b.blk);if(f>=0)P.active=f}
  $("#bnx").onclick=()=>advance(true);$("#bgo").onclick=submit;if(vs)$("#bgo").style.display="none";$("#bsk").onclick=()=>{if(skipArm()){skipProblem()}};
  renderCalcKeys();initMemo();paintTape();
  $("#tclr").onclick=()=>{TAPE.lines=[];TAPE.cur="";paintTape()};
  $("#dtog").onclick=()=>{MEMO.drawMode=!MEMO.drawMode;$("#gr").classList.toggle("drawmode",MEMO.drawMode);$("#dtog").textContent=MEMO.drawMode?"🧮 電卓":"✍️ 手書き";setTimeout(fitCv,50)};
  if(MEMO.drawMode){$("#gr").classList.add("drawmode");$("#dtog").textContent="🧮 電卓"}
  if(isPhone()&&vs){const ib=$("#itembar"),ab=$("#abar");if(ib&&ab){ab.appendChild(ib);ib.classList.add("inbar")}}
  paintBlanks();paintCalc();drawHud();
  if(vs){paintItems();paintHP();paintGuide()}
}
let quitArmed=0,skipArmed=0;
function skipArm(){const n=Date.now();if(n-skipArmed<2000){skipArmed=0;return true}skipArmed=n;toast(isVS()&&G.streak>0?`もう一度押すとスキップ(${G.streak}連鎖が0になる)`:"もう一度押すとスキップ");return false}
function confirmQuit(){const n=Date.now();if(n-quitArmed<2000)return true;quitArmed=n;toast("もう一度✕で中断");return false}
function evalExpr(s){
  if(s==null)return NaN;
  const e=String(s).replace(/,/g,"").replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-");
  if(!e.trim()||!/^[0-9+\-*/().\s]+$/.test(e))return NaN;
  try{const v=Function('"use strict";return ('+e+')')();return typeof v==="number"&&isFinite(v)?v:NaN}catch(_){return NaN}
}
function paintBlanks(){
  app.querySelectorAll(".blank").forEach(b=>{
    const i=+b.dataset.b,bl=P.blanks[i],v=P.vals[i];
    b.classList.toggle("on",i===P.active&&!P.locked);
    if(i===P.active&&!P.locked&&isPhone()&&b._was!==true){try{b.scrollIntoView({block:"nearest"})}catch(e){}}
    b._was=(i===P.active);
    if(bl.t==="ch")b.innerHTML=v||"<span style='color:#aab'>選択</span>";
    else{const n=evalExpr(v);b.innerHTML=`<span>${v===""?"&nbsp;":(isNaN(n)?esc(v):yen(n))}</span>`}
    const jr=P.locked?P.res[i]:(P.judged?P.judged[i]:undefined);
    if(jr!==undefined){const ok=jr;b.classList.add(ok?"ok":"ng");
      if(!ok&&P.ui!=="jr")b.insertAdjacentHTML("beforeend",`<span class="ca">正:${bl.t==="ch"?bl.ans:yen(bl.ans)}</span>`)}
  });
  paintCalc();
  if(P.ui==="jr")paintJr();if(P.ui==="ws")paintWs();
  app.querySelectorAll(".chrow").forEach(r=>{const i=+r.dataset.cr;r.style.display=(!P.locked&&!(P.judged&&P.judged[i]!==undefined)&&(i===P.active||(!P.vals[i]&&P.blanks[i].opts.length<=2)))?"flex":"none";
    r.querySelectorAll(".cho").forEach(c=>c.classList.toggle("sel",P.vals[i]===c.dataset.c))});
}
function advance(wrap){
  const n=P.blanks.length;
  for(let s=1;s<=n;s++){const j=(P.active+s)%n;if(P.blanks[j].blk)continue;if(!P.vals[j]&&!(P.judged&&P.judged[j]!==undefined)){P.active=j;paintBlanks();paintGuide();return}}
  if(wrap)P.active=(P.active+1)%n;
  paintBlanks();paintGuide();
}

/* ================= カシオ配列電卓 ================= */

/* ================= 電卓の種類 =================
   key: [k, ラベル, 種類, 列, 行, 横幅, 縦幅]
   k は計算の働き(AC/C/MC/MR/M+/M-/BS/NEG/SQ/%/GT/TXIN/TXOUT/CA/NOP/IN/数字/演算) */
const CALCS={
 std:{name:"ボキバト標準",sub:"カシオ配列・入力キー付き",cols:5,keys:[
  ["MC","MC","mem",1,1],["MR","MR","mem",2,1],["M-","M−","mem",3,1],["M+","M+","mem",4,1],["AC","AC","clr",5,1],
  ["BS","▶","fn",1,2],["C","C","clr",2,2],["NEG","+/−","fn",3,2],["SQ","√","fn",4,2],["/","÷","op",5,2],
  ["7","7","",1,3],["8","8","",2,3],["9","9","",3,3],["%","%","fn",4,3],["*","×","op",5,3],
  ["4","4","",1,4],["5","5","",2,4],["6","6","",3,4],["IN","入力","in",4,4,1,2],["-","−","op",5,4],
  ["1","1","",1,5],["2","2","",2,5],["3","3","",3,5],["+","+","op",5,5,1,2],
  ["0","0","",1,6],["00","00","",2,6],[".","・","",3,6],["=","=","eq",4,6]]},
 az:{name:"カシオ実務型",sub:"AZ-26S風・ACが左",cols:5,keys:[
  ["NOP","H/M/S","fn",1,1],["%","%","fn",2,1],["BS","▶","fn",3,1],["SQ","√","fn",4,1],["GT","GT","fn",5,1],
  ["MC","MC","mem",1,2],["MR","MR","mem",2,2],["M-","M−","mem",3,2],["M+","M+","mem",4,2],["/","÷","op",5,2],
  ["NEG","+/−","fn",1,3],["7","7","",2,3],["8","8","",3,3],["9","9","",4,3],["*","×","op",5,3],
  ["AC","AC","clr",1,4],["4","4","",2,4],["5","5","",3,4],["6","6","",4,4],["-","−","op",5,4],
  ["C","C","clr",1,5],["1","1","",2,5],["2","2","",3,5],["3","3","",4,5],["+","+","op",5,5,1,2],
  ["0","0","",1,6],["00","00","",2,6],[".","・","",3,6],["=","=","eq",4,6],
  ["IN","入力","in",1,7,5,1]]},
 df:{name:"カシオ卓上型",sub:"DF-120GT風・税計算キー",cols:6,keys:[
  ["AC","AC","clr2",1,1],["M+","M+","",2,1],["M-","M−","",3,1],["MR","MR","",4,1],["TXOUT","税抜","tax",5,1],["TXIN","税込","tax",6,1],
  ["NEG","+/−","",1,2],["7","7","num",2,2],["8","8","num",3,2],["9","9","num",4,2],["MC","MC","",5,2],["GT","GT","",6,2],
  ["BS","▶","",1,3],["4","4","num",2,3],["5","5","num",3,3],["6","6","num",4,3],["%","%","",5,3],["SQ","√","",6,3],
  ["C","C","clr",1,4],["1","1","num",2,4],["2","2","num",3,4],["3","3","num",4,4],["*","×","",5,4],["/","÷","",6,4],
  ["NOP","時間計算","time",1,5],["0","0","num",2,5],["00","00","num",3,5],[".","・","num",4,5],["+","+","",5,5,1,2],["-","−","",6,5],
  ["IN","入力","in",1,6,4,1],["=","=","",6,6]]},
 sh:{name:"シャープ型",sub:"EL-G37風・＝が右下",cols:5,keys:[
  ["GT","GT","teal",1,1],["NEG","+/−","",2,1],["SQ","√","",3,1],["BS","→","",4,1],["CA","CA","",5,1],
  ["MC","CM","teal",1,2],["MR","RM","teal",2,2],["M-","M−","teal",3,2],["M+","M+","teal",4,2],["AC","C","pink",5,2],
  ["7","7","",1,3],["8","8","",2,3],["9","9","",3,3],["%","%","",4,3],["C","CE","",5,3],
  ["4","4","",1,4],["5","5","",2,4],["6","6","",3,4],["*","×","",4,4],["/","÷","",5,4],
  ["1","1","",1,5],["2","2","",2,5],["3","3","",3,5],["+","+","",4,5,1,2],["-","−","",5,5],
  ["0","0","",1,6],["00","00","",2,6],[".","・","",3,6],["=","=","",5,6],
  ["IN","入力","in",1,7,5,1]]},
 tel:{name:"テンキー逆さま",sub:"電話みたいに1が上",cols:4,keys:[
  ["AC","AC","clr",1,1],["C","C","clr",2,1],["BS","▶","fn",3,1],["/","÷","op",4,1],
  ["1","1","",1,2],["2","2","",2,2],["3","3","",3,2],["*","×","op",4,2],
  ["4","4","",1,3],["5","5","",2,3],["6","6","",3,3],["-","−","op",4,3],
  ["7","7","",1,4],["8","8","",2,4],["9","9","",3,4],["+","+","op",4,4],
  [".","・","",1,5],["0","0","",2,5],["00","00","",3,5],["=","=","eq",4,5],
  ["NEG","+/−","fn",1,6],["MC","MC","mem",2,6],["MR","MR","mem",3,6],["M+","M+","mem",4,6],
  ["M-","M−","mem",1,7],["%","%","fn",2,7],["IN","入力","in",3,7,2,1]]}
};
function curCalc(){return CALCS[REC.calc]||CALCS.std}
function calcRows(L){return Math.max(...L.keys.map(k=>k[4]+(k[6]||1)-1))}

const C={disp:"0",acc:null,op:null,fresh:true,mem:0,lastOp:null,lastArg:null,err:false,k:null,lastKey:"",hist:[],egg:0};
const HELD=new Set();
function shufActive(){return P&&G&&G.fx&&G.fx.shufUntil&&now()<G.fx.shufUntil}
function renderCalcKeys(){
  const box=$("#ckeys");if(!box)return;
  const L=curCalc(),id=REC.calc&&CALCS[REC.calc]?REC.calc:"std",rows=calcRows(L);
  const calc=$("#calc");if(calc){calc.className="calc th-"+id+equipClass()}
  box.style.gridTemplateColumns=`repeat(${L.cols},1fr)`;
  box.style.gridTemplateRows=isPhone()?`repeat(${rows},${Math.max(30,Math.min(44,Math.floor(262/rows)))}px)`:`repeat(${rows},minmax(30px,1fr))`;
  box.style.gridAutoRows="";
  const sh=shufActive(),perm=sh?G.fx.perm:null;
  box.innerHTML=L.keys.map(([k,l,c,col,row,cs,rs])=>{let key=k,lab=l;const dig=/^\d$/.test(k);if(sh&&dig){key=String(perm[+k]);lab=key}
    if(eqSkin()==="shibui"&&/^\d+$/.test(lab))lab=toKJ(lab);
    if(eqFx()==="slot"&&lab==="7")lab=`<span class="s7">7</span>`;
    return`<button class="ck ${c||""} ${dig?"dg":""} ${sh&&dig?"shuf":""} ${k==="NOP"?"nop":""}" data-k="${key}" style="grid-column:${col} / span ${cs||1};grid-row:${row} / span ${rs||1}">${lab}</button>`}).join("");
  rainbowPaint();
  box.querySelectorAll(".ck").forEach(b=>{b.addEventListener("pointerdown",e=>{e.preventDefault();b.classList.add("dn");keyFx(b);HELD.add(b.dataset.k);calcKey(b.dataset.k)});
    ["pointerup","pointerleave","pointercancel"].forEach(t=>b.addEventListener(t,()=>{b.classList.remove("dn");HELD.delete(b.dataset.k)}))});
  paintGuide();
}
function cur(){return Number(C.disp)}
function setNum(v){if(!isFinite(v)||Math.abs(v)>=1e12){C.err=true;C.disp="0";return}v=Math.round(v*1e8)/1e8;C.disp=String(v)}
function apply(a,op,b){return op==="+"?a+b:op==="-"?a-b:op==="*"?a*b:b===0?NaN:a/b}
function finish_eq(){
  if(C.k){const a=C.k.a,x=cur(),o=C.k.op;setNum(o==="*"?a*x:o==="+"?x+a:o==="-"?x-a:(a===0?NaN:x/a));C.fresh=true;return}
  if(C.op){const arg=C.fresh&&C.lastArg!==null&&C.acc===null?C.lastArg:cur();
    const r=apply(C.acc,C.op,arg);C.lastOp=C.op;C.lastArg=arg;setNum(r);C.acc=null;C.op=null}
  else if(C.lastOp){setNum(apply(cur(),C.lastOp,C.lastArg))}
  C.fresh=true;
}
/* ===== 計算テープ ===== */
const PHONE_MQ=window.matchMedia?matchMedia("(max-width:600px) and (orientation:portrait)"):null;
function isPhone(){return !!(PHONE_MQ&&PHONE_MQ.matches)}
if(PHONE_MQ&&PHONE_MQ.addEventListener)PHONE_MQ.addEventListener("change",()=>{if(G&&P&&!G.ended&&$("#calc")){const ib=$("#itembar");if(ib)ib.classList.remove("inbar");renderGame();if(P.locked){const ab=$("#abar");if(ab)ab.style.visibility="hidden"}}});
const TAPE={lines:[],cur:""};
const SYM={"+":"+","-":"−","*":"×","/":"÷"};
function fnum(v){if(!isFinite(v))return"E";const neg=v<0;let s=String(Math.abs(Math.round(v*1e8)/1e8));let[ip,fp]=s.split(".");ip=Number(ip).toLocaleString("en-US");return(neg?"−":"")+ip+(fp?"."+fp:"")}
function tapePush(s){TAPE.lines.push(s);if(TAPE.lines.length>60)TAPE.lines.shift()}
let RDCALC=null;
function rdCalcHTML(){return`<div class="calc rdbc" id="calc"><div class="cdisp"><div class="cind" id="cind"></div><div class="cnum mono" id="cnum">0</div></div><div class="ckeys2" id="ckeys"></div></div>`}
function rdCalcMount(o){if(!G||G.ended||!G.running){P=null}RDCALC=o;Object.assign(C,{mem:0,disp:"0",acc:null,op:null,fresh:true,lastOp:null,lastArg:null,err:false,k:null,lastKey:"",hist:[],egg:0,gt:0});renderCalcKeys();if(o.compact){const bx=$("#ckeys"),R=calcRows(curCalc());if(bx)bx.style.gridTemplateRows=`repeat(${R},${Math.max(24,Math.min(isPhone()?31:36,Math.floor(innerHeight*.42/R)))}px)`}paintCalc()}
function calcKey(k){
  if(!P){if(RDCALC&&$("#calc")){se("key",k);calcKey0(k)}return}
  se("key",k);
  const preD=cur(),preF=C.fresh,preK=!!C.k,preV=P.vals[P.active],pa=P.active,preM=C.mem;
  calcKey0(k);
  try{
    if("+-*/".includes(k)&&k.length===1){
      if(C.k&&!preK){TAPE.cur=TAPE.cur.trim()+SYM[k]+" (定数) "}
      else if(!preF||!TAPE.cur)TAPE.cur+=fnum(preD)+" "+SYM[k]+" ";
      else TAPE.cur=TAPE.cur.replace(/[+−×÷] $/,SYM[k]+" ");
    }else if(k==="="){tapePush((TAPE.cur||"")+(preF&&!TAPE.cur?fnum(preD)+" ":TAPE.cur?fnum(preD)+" ":"")+"= "+fnum(cur()));TAPE.cur=""}
    else if(k==="%"){if(TAPE.cur){tapePush(TAPE.cur+fnum(preD)+"% = "+fnum(cur()));TAPE.cur=""}}
    else if(k==="SQ"){tapePush("√"+fnum(preD)+" = "+fnum(cur()))}
    else if(k==="TXIN"||k==="TXOUT"){tapePush(fnum(preD)+(k==="TXIN"?" 税込":" 税抜")+" = "+fnum(cur()))}
    else if(k==="GT"){tapePush("GT = "+fnum(cur()))}
    else if(k==="M+"||k==="M-"){tapePush((k==="M+"?"M+ ":"M− ")+fnum(cur())+"  (M="+fnum(C.mem)+")");TAPE.cur=""}
    else if(k==="AC"){if(TAPE.cur){TAPE.cur=""}}
    else if(k==="IN"&&P.vals[pa]!==preV){const ln=P.lines.find(l=>l[1]===pa);tapePush("→ "+(ln?ln[0]:"欄")+":"+fnum(evalExpr(P.vals[pa])))}
  }catch(e){}
  paintTape();
}
function paintTape(){
  const b=$("#tbody");if(!b)return;
  const ls=TAPE.lines.slice(-30);
  b.innerHTML=ls.map(s=>`<div class="tl ${s.startsWith("→")?"in":s.startsWith("──")?"sep":""}">${esc(s)}</div>`).join("")+(TAPE.cur?`<div class="tl cur">${esc(TAPE.cur)}</div>`:"");
  b.scrollTop=b.scrollHeight;
}
function calcKey0(k){
  if(!P&&!RDCALC)return;
  if(P&&P.locked&&k==="IN")return;
  guideTrack(k);
  C.hist.push(k);if(C.hist.length>5)C.hist.shift();
  if(C.egg){C.egg=0}
  if(C.err&&k!=="AC"&&k!=="C"){paintGuide();return}
  if(/^\d$/.test(k)||k==="00"){
    if(C.fresh){C.disp=k==="00"?"0":k;C.fresh=false}
    else{const digits=C.disp.replace(/[-.]/g,"").length;if(digits>=12)return;C.disp=C.disp==="0"?(k==="00"?"0":k):C.disp+k}
  }else if(k==="."){if(C.fresh){C.disp="0.";C.fresh=false}else if(!C.disp.includes("."))C.disp+="."}
  else if("+-*/".includes(k)){
    if(C.lastKey===k&&C.op===k&&C.fresh){/* 同じ演算キー2回 → 定数計算(K) */C.k={op:k,a:C.acc};C.op=null;C.acc=null;C.fresh=true}
    else{C.k=null;if(C.op&&!C.fresh)setNum(apply(C.acc,C.op,cur()));C.acc=cur();C.op=k;C.fresh=true}}
  else if(k==="="){const had=!!(C.op||C.k||C.lastOp);finish_eq();if(had||true){C.gt=(C.gt||0)+cur()}}
  else if(k==="GT"){setNum(C.gt||0);C.fresh=true}
  else if(k==="TXIN"){if(C.op&&!C.fresh)finish_eq();setNum(Math.round(cur()*1.1));C.fresh=true}
  else if(k==="TXOUT"){if(C.op&&!C.fresh)finish_eq();setNum(Math.round(cur()/1.1));C.fresh=true}
  else if(k==="NOP"){toast("このキーはゲームでは使わないよ")}
  else if(k==="CA"){C.disp="0";C.acc=null;C.op=null;C.fresh=true;C.lastOp=null;C.lastArg=null;C.err=false;C.k=null;C.mem=0;C.gt=0}
  else if(k==="%"){if(C.op){const a=C.acc,b=cur();let r;
      if(C.op==="*")r=a*b/100;else if(C.op==="/")r=a/b*100;else if(C.op==="+")r=a+a*b/100;else r=a-a*b/100;
      setNum(r);C.acc=null;C.op=null;C.fresh=true}}
  else if(k==="SQ"){setNum(Math.sqrt(Math.abs(cur())));C.fresh=true}
  else if(k==="NEG"){if(C.disp!=="0")C.disp=C.disp.startsWith("-")?C.disp.slice(1):"-"+C.disp}
  else if(k==="BS"){if(!C.fresh){C.disp=C.disp.slice(0,-1);if(C.disp===""||C.disp==="-")C.disp="0"}}
  else if(k==="C"){C.disp="0";C.fresh=true;C.err=false}
  else if(k==="AC"){C.disp="0";C.acc=null;C.op=null;C.fresh=true;C.lastOp=null;C.lastArg=null;C.err=false;C.k=null;C.gt=0;
    const seq=C.hist.join(",")==="1,3,7,9,AC",held=["1","3","7","9"].every(x=>HELD.has(x));
    if(seq||held){se("egg");C.egg=Date.now()+2500;setTimeout(()=>{if(C.egg&&Date.now()>=C.egg){C.egg=0;paintCalc()}},2600)}}
  else if(k==="M+"||k==="M-"){if(C.op)finish_eq();C.mem+=(k==="M+"?1:-1)*cur();C.fresh=true}
  else if(k==="MR"){setNum(C.mem);C.fresh=true}
  else if(k==="MC"){C.mem=0}
  else if(k==="IN"&&!P){if(C.op&&!C.fresh)finish_eq();const v=cur();C.acc=null;C.op=null;C.fresh=true;C.lastKey=k;paintCalc();RDCALC.onIn(v);return}
  else if(k==="IN"){
    if(C.op&&!C.fresh)finish_eq();
    const bl=P.blanks[P.active];
    if(bl.t==="ch"){toast("この欄は選択肢から選んでね");return}
    if(P.judged&&P.judged[P.active]!==undefined){advance();paintCalc();return}
    P.vals[P.active]=String(cur());C.acc=null;C.op=null;C.fresh=true;progress();
    if(isVS()&&G.fx.typoPending){G.fx.typoPending=false;P.vals[P.active]=typoOf(P.vals[P.active])}
    const b=app.querySelector(`.blank[data-b="${P.active}"]`);if(b){b.classList.remove("flash");void b.offsetWidth;b.classList.add("flash")}
    if(isVS()&&P.ui!=="jr")judgeBlank(P.active);
    advance();
  }
  C.lastKey=k;
  paintCalc();paintGuide();
}
function paintCalc(){
  const n=$("#cnum"),ind=$("#cind");if(!n)return;
  n.classList.toggle("egg",!!C.egg);
  if(C.egg){n.textContent="CASIO";ind.innerHTML="";return}
  let s=C.disp;const neg=s.startsWith("-");if(neg)s=s.slice(1);
  let [ip,fp]=s.split(".");ip=Number(ip).toLocaleString("en-US");
  const txt=(neg?"−":"")+ip+(fp!==undefined?"."+fp:"");
  if(eqSkin()==="shibui")n.textContent=toKJ(txt);
  else if(eqFx()==="slot"){const prev=n.dataset.v||"";n.dataset.v=txt;const pa=prev.split("").reverse();
    n.innerHTML=txt.split("").map((ch,i,a)=>{const changed=pa[a.length-1-i]!==ch;return /\d/.test(ch)?`<span class="reel ${ch==="7"?"r7":""} ${changed?"spin":""}">${ch}</span>`:`<span class="rsep">${ch}</span>`}).join("")}
  else n.textContent=txt;
  rainbowPaint();
  const tl=P&&!P.locked&&P.lines?(P.lines.find(l=>l[1]===P.active)||[""])[0]:(!P&&RDCALC&&RDCALC.tgt?RDCALC.tgt():"");
  if(!P&&RDCALC&&RDCALC.onDisp)RDCALC.onDisp(cur());
  ind.innerHTML=`<span class="tgt">${tl?"→ "+esc(tl.replace(/\(.*?\)/g,"")):""}</span><span>${C.gt?"GT":""}</span><span>${C.k?"K":""}</span><span>${C.mem!==0?"M":""}</span><span>${C.err?"E":""}</span><span>${C.op?{"+":"+","-":"−","*":"×","/":"÷"}[C.op]:""}</span>`;
}

/* ================= 検算ガイド ================= */
const KLAB={"*":"×","/":"÷","-":"−","NEG":"+/−","IN":"入力","M-":"M−","BS":"▶"};
function guideKeys(seq){const out=[];seq.concat(["IN"]).forEach((t,ti)=>{if(typeof t==="number"){String(t).split("").forEach(ch=>out.push({k:ch,t:ti}))}else out.push({k:t,t:ti})});return out}
function guideOn(){return !!(G&&P&&!P.locked&&G.fx&&((G.fx.guideUntil&&now()<G.fx.guideUntil)||G.fx.auto===P.active))}
function guideTimed(){return G.fx.guideUntil&&now()<G.fx.guideUntil}
function guideTrack(k){
  if(!guideOn())return;
  const bl=P.blanks[P.active];if(bl.t!=="num"||!bl.g)return;
  const gs=G.fx.gstep;if(gs.b!==P.active){gs.b=P.active;gs.s=0;gs.off=false}
  if(k==="CA")k="AC";
  const keys=guideKeys(bl.g),exp=keys[gs.s];
  if(exp&&k===exp.k&&!gs.off){gs.s++;if(k==="IN"){gs.b=-1}}
  else if(k==="00"&&exp&&exp.k==="0"&&keys[gs.s+1]&&keys[gs.s+1].k==="0"&&keys[gs.s+1].t===exp.t&&!gs.off){gs.s+=2}
  else if(k==="AC"){const i=keys.findIndex(x=>x.k==="AC");gs.s=i+1;gs.off=false}
  else if(k==="MC"&&keys[0].k==="MC"){gs.s=1;gs.off=false}
  else gs.off=true;
}
function paintGuide(){
  const box=$("#guide");if(!box)return;
  app.querySelectorAll(".ck.hint").forEach(x=>x.classList.remove("hint"));
  if(!guideOn()){box.style.display="none";return}
  box.style.display="block";
  const left=guideTimed()?Math.ceil((G.fx.guideUntil-now())/1000)+"s":"自動";
  const bl=P.blanks[P.active];
  if(bl.t!=="num"||!bl.g){box.innerHTML=`<div class="gh">🧮 検算ガイド <span>${left}</span></div><div class="gt">この欄は選択式(ガイドなし)</div>`;return}
  const gs=G.fx.gstep;if(gs.b!==P.active){gs.b=P.active;gs.s=0;gs.off=false}
  const keys=guideKeys(bl.g),seq=bl.g.concat(["IN"]);
  const curT=gs.off?-1:(keys[gs.s]?keys[gs.s].t:seq.length);
  box.innerHTML=`<div class="gh">🧮 ${guideTimed()?"検算ガイド":"お助けガイド"} <span>${left}</span></div><div class="gt">${seq.map((t,i)=>`<span class="${i<curT?"dn":i===curT?"cu":""}">${typeof t==="number"?yen(t):(KLAB[t]||t)}</span>`).join("")}</div>${gs.off?`<div class="goff">ずれたよ → AC から打ち直し</div>`:""}`;
  if(!gs.off&&keys[gs.s]){const b=app.querySelector(`.ck[data-k="${CSS.escape(keys[gs.s].k)}"]`);if(b)b.classList.add("hint");
    if(keys[gs.s].k==="0"&&keys[gs.s+1]&&keys[gs.s+1].k==="0"&&keys[gs.s+1].t===keys[gs.s].t){const b2=app.querySelector('.ck[data-k="00"]');if(b2)b2.classList.add("hint")}}
  else if(gs.off){const b=app.querySelector('.ck[data-k="AC"]');if(b)b.classList.add("hint")}
}

/* ================= メモ ================= */
let cv,cx,drawing=false,last=null;
function initMemo(){
  cv=$("#cv");cx=cv.getContext("2d");const mt=$("#mt");
  mt.value=MEMO.text;mt.oninput=()=>MEMO.text=mt.value;
  const setTab=t=>{MEMO.tab=t;app.querySelectorAll(".mhead [data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===t));cv.style.display=t==="draw"?"block":"none";mt.style.display=t==="text"?"block":"none";if(t==="draw")fitCv()};
  app.querySelectorAll(".mhead [data-t]").forEach(b=>b.onclick=()=>setTab(b.dataset.t));
  $("#mclr").onclick=()=>{if(MEMO.tab==="draw"){cx.clearRect(0,0,cv.width,cv.height);MEMO.img=null}else{mt.value="";MEMO.text=""}};
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();drawing=true;last=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}stroke(last,last)});
  cv.addEventListener("pointermove",e=>{if(!drawing)return;e.preventDefault();
    const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];(evs.length?evs:[e]).forEach(ev=>{const p=pos(ev);stroke(last,p);last=p})});
  ["touchstart","touchmove","touchend"].forEach(t=>cv.addEventListener(t,e=>e.preventDefault(),{passive:false}));
  ["pointerup","pointercancel"].forEach(t=>cv.addEventListener(t,()=>{if(drawing){drawing=false;MEMO.img=cv.toDataURL()}}));
  setTab(MEMO.tab);
}
function stroke(a,b){cx.strokeStyle="#1e2433";cx.lineWidth=2;cx.lineCap="round";cx.lineJoin="round";cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x+.01,b.y);cx.stroke()}
function fitCv(){
  if(!cv||!cv.isConnected)return;const r=cv.getBoundingClientRect();if(r.width<10)return;
  const d=window.devicePixelRatio||1;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);cx.setTransform(d,0,0,d,0,0);
  if(MEMO.img){const im=new Image();im.onload=()=>{cx.drawImage(im,0,0,r.width,r.height)};im.src=MEMO.img}
}
window.addEventListener("resize",()=>setTimeout(fitCv,60));
function inGame(t){const el=t&&t.nodeType===1?t:t&&t.parentElement;return el&&el.closest&&el.closest(".game")&&!el.closest("textarea,input")}
document.addEventListener("selectstart",e=>{if(inGame(e.target))e.preventDefault()});
document.addEventListener("contextmenu",e=>{if(inGame(e.target))e.preventDefault()});
document.addEventListener("selectionchange",()=>{const s=document.getSelection();if(s&&s.rangeCount&&inGame(s.anchorNode))s.removeAllRanges()});

document.addEventListener("keydown",e=>{
  if(!P&&RDCALC&&$("#calc")&&$("#rdov")){const tg=document.activeElement&&document.activeElement.tagName;if(tg==="INPUT"||tg==="TEXTAREA")return;
    if(/^[0-9.+\-*/%]$/.test(e.key)){e.preventDefault();calcKey(e.key);return}
    const m={"Enter":"=","=":"=","Backspace":"BS","Escape":"AC","Delete":"C","Tab":"IN"};if(m[e.key]){e.preventDefault();calcKey(m[e.key])}return}
  if(!G||!P||!$("#calc"))return;
  const tg=document.activeElement&&document.activeElement.tagName;
  if(tg==="INPUT"||tg==="TEXTAREA")return;
  if(P.locked){if(e.key==="Enter"){e.preventDefault();const b=$("#fbn");b&&b.click()}return}
  if(e.key==="Tab"){e.preventDefault();calcKey("IN");return}
  if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();submit();return}
  const bl=P.blanks[P.active];
  if(bl.t==="ch"&&/^[1-9]$/.test(e.key)){const n=+e.key;if(n<=bl.opts.length){P.vals[P.active]=bl.opts[n-1];advance()}return}
  if(/^[0-9]$/.test(e.key)){e.preventDefault();calcKey(shufActive()?String(G.fx.perm[+e.key]):e.key);return}
  if(/^[.+\-*/]$/.test(e.key)){e.preventDefault();calcKey(e.key);return}
  const map={"Enter":"=","=":"=","Backspace":"BS","Escape":"AC","Delete":"C","%":"%"};
  if(map[e.key]){e.preventDefault();calcKey(map[e.key])}
});

/* ================= 採点 ================= */
function submit(){
  if(!P||P.locked)return;
  if(isVS())return;
  if(!P.vals.every(v=>v!=="")){const j=P.vals.findIndex(v=>v==="");P.active=j;paintBlanks();paintGuide();toast("空欄があるよ");return}
  P.locked=true;
  P.res=P.ui==="jr"?jrGrade():P.blanks.map((bl,i)=>bl.t==="ch"?P.vals[i]===bl.ans:Math.abs(evalExpr(P.vals[i])-bl.ans)<0.5);
  const nOk=P.res.filter(Boolean).length,nNg=P.res.length-nOk,all=nNg===0;
  G.okBlanks+=nOk;G.missBlanks+=nNg;
  paintBlanks();paintGuide();
  if(isVS())return submitVS(nOk,nNg,all);
  pause();
  let gain=0;
  if(G.mode==="ta"){G.pen+=nNg*PEN_MS;if(all)G.perfect++}
  else{if(all){G.combo++;G.perfect++;G.maxCombo=Math.max(G.maxCombo,G.combo)}else G.combo=0;
    gain=nOk*100-nNg*30+(all?50*G.combo:0);G.pts=Math.max(0,G.pts+gain)}
  drawHud();
  se(all?"ok":"ng",all?3:0);if(all)calcHop();
  pop(G.mode==="ta"?(all?"PERFECT!":`+${nNg*10}s`):(gain>=0?"+":"")+gain+"pt",all?"var(--neon)":"var(--red)");
  const last=G.mode==="ta"&&G.qi>=TA_N;
  sheet(all,`<div class="meta">${G.mode==="ta"?(nNg?`ペナルティ +${nNg*10}秒 ・ `:"")+"タイマー停止中":`${gain>=0?"+":""}${gain}pt${G.combo>1?` ・ 🔥${G.combo}コンボ`:""} ・ タイマー停止中`}</div>`,
    last?"結果を見る":"次の問題 ▶",()=>{if(last){finishSolo();return}if(G.mode==="sa"&&SA_MS-now()<=0){G.ended=true;finishSolo();return}resume();nextProblem()});
}
function pop(text,color,anchor){
  const el=document.createElement("div");el.className="pop";el.style.color=color;el.textContent=text;
  if(anchor){const a=$(anchor);if(a){const r=a.getBoundingClientRect();el.style.top=(r.bottom+4)+"px";el.style.left=(r.left+r.width/2)+"px"}}
  document.body.appendChild(el);setTimeout(()=>el.remove(),1100);
}
function sheet(good,meta,btn,cb){
  const fb=document.createElement("div");fb.className="fb "+(good?"good":"bad");
  const nNg=P.res.filter(x=>!x).length;
  fb.innerHTML=`<h3>${good?(P.ui==="jr"?"✓ 仕訳かんぺき!":"✓ 全欄正解"):P.ui==="jr"?"✗ 仕訳がちがう":`✗ ${nNg}欄ミス`}</h3>${meta}<pre>${P.ex}</pre><button class="big" id="fbn">${btn}</button>`;
  document.body.appendChild(fb);
  $("#fbn").onclick=()=>{fb.remove();cb()};
  const ab=$("#abar");if(ab)ab.style.visibility="hidden";
}
function finishSolo(){
  stopTimer();pause();bgmStop();se("clear");
  document.querySelectorAll(".fb").forEach(x=>x.remove());
  const ta=G.mode==="ta";
  const total=G.okBlanks+G.missBlanks,acc=total?Math.round(G.okBlanks/total*100):0;
  let rec,rank,isBest=false,main;
  if(ta){const ms=Math.round(G.elapsed+G.pen);rank=rankTA(ms);rec={ms,rank,code:G.code,miss:G.missBlanks,d:Date.now()};
    const A=recArr("ta",G.gr);isBest=!A.length||ms<A[0].ms;A.push(rec);A.sort((a,b)=>a.ms-b.ms);A.length=Math.min(A.length,10);main=fmtT(ms)}
  else{rank=rankSA(G.pts);rec={pts:G.pts,rank,code:G.code,solved:G.qi,d:Date.now()};
    const A=recArr("sa",G.gr);isBest=!A.length||G.pts>A[0].pts;A.push(rec);A.sort((a,b)=>b.pts-a.pts);A.length=Math.min(A.length,10);main=G.pts+"pt"}
  saveRec();if(isBest)scUpload(G.mode,G.gr||"1");
  gInit();const rw=addCoins(20+({S:30,A:20,B:10,C:0}[rank]||0));msAdd("play",1);addXp(20);
  const share=ta?`🧮ボキバトル ${grL(G.gr||"1")}\n⏱タイムアタック ${main}(ミス${G.missBlanks}欄・+${G.pen/1000}秒)\nランク${rank} / 正答率${acc}%\n対戦コード:${G.code}\nこのコードで勝負しよう!`
   :`🧮ボキバトル ${grL(G.gr||"1")}\n⚡スコアアタック ${main}\nランク${rank} / ${G.qi}題・最大${G.maxCombo}コンボ\n対戦コード:${G.code}\nこのコードで勝負しよう!`;
  app.innerHTML=`<div class="res">
   ${isBest?`<div class="nb">🏆 自己ベスト更新!</div>`:""}
   <div style="color:var(--mute);font-weight:800">${ta?"タイムアタック":"スコアアタック"} ${grL(G.gr||"1")} 結果</div>
   <div class="rank ${rank}">${rank}</div><div class="final">${main}</div><div class="rwd">🪙 +${rw}コイン</div>
   <div class="stats">
    ${ta?`<div class="st"><span>解答タイム</span><b>${fmtT(G.elapsed)}</b></div><div class="st"><span>ペナルティ</span><b>+${G.pen/1000}s</b></div>`
        :`<div class="st"><span>解いた問題</span><b>${G.qi}題</b></div><div class="st"><span>最大コンボ</span><b>${G.maxCombo}</b></div>`}
    <div class="st"><span>正答率(欄)</span><b>${acc}%</b></div><div class="st"><span>全欄正解</span><b>${G.perfect}題</b></div>
   </div>
   <textarea class="share" id="sh" readonly>${share}</textarea>
   <button class="big" id="cp" style="margin-bottom:10px">📋 結果をコピー</button>
   <button class="big sec" id="again" style="margin-bottom:10px">🔁 同じコードで再挑戦</button>
   <button class="big sec" id="scb" style="margin-bottom:10px">📊 ${grL(G.gr||"1")}ランキング</button>
   <button class="big sec" id="home">ホームへ</button></div>`;
  $("#cp").onclick=async()=>{const t=$("#sh");try{await navigator.clipboard.writeText(t.value);toast("コピーした!")}catch(e){t.select();toast("選択したのでコピーしてね")}};
  {const gm=G.mode,gg=G.gr||"1";$("#again").onclick=()=>{CODE=G.code;startSolo(gm,gg)};$("#scb").onclick=()=>scBoard(gm,gg)}
  $("#home").onclick=()=>{CODE=newCode();title()};
  window.scrollTo(0,0);
}

/* ================= HPバトル ================= */
const CPU_LV=[{n:"見習い",read:16,spd:28,acc:.65,itm:.25},{n:"経理部員",read:10,spd:15,acc:.8,itm:.45},{n:"公認会計士",read:6,spd:9,acc:.9,itm:.6}];
function startBattle(mode,opt){
  resetDesk();
  G={mode,base:"vs:"+opt.seed,qi:0,elapsed:0,running:false,t0:0,okBlanks:0,missBlanks:0,perfect:0,
     hp:HP0,oppHp:HP0,oppPub:null,lastT:0,phase:0,lastPub:0,healed:0,oppHealed:0,streak:0,maxStreak:0,oppStreak:0,items:[],fx:{gstep:{b:-1,s:0}},
     myName:opt.myName||"あなた",oppName:opt.oppName,lv:opt.lv,gid:opt.gid||0,cpuWho:opt.cpuWho,cpuGr:opt.cpuGr,
     myAtks:[],blocked:[],seen:new Set(),seenBl:new Set(),ended:false,inc:[],dealt:0,oppPend:0};
  setTimeout(()=>{if(G&&!G.ended)bfxVS(()=>cdStart())},0);
  const cdStart=()=>countdown(()=>{if(!G||G.ended)return;G.running=true;G.t0=performance.now();G.lastT=0;nextProblem();startTimer();bgmStart("vs");if(mode==="cpu")startCpu();if(mode==="online")netPub();
    if(mode==="cpu"&&!G.tut&&G.easy)setTimeout(()=>banner(`🔰 はじめの${EASY_N}戦は相手が手加減してくれるよ(あと${G.easy}戦)`,"info"),400);
    if(mode==="cpu"&&!G.tut&&!G.ranked&&tipOnce("b1")){setTimeout(()=>{if(!G||G.ended)return;pause();tutSay([["tsujo","空欄に正解するたびに<b>相手を攻撃</b>!右上の「次 ⚔」の数字が、次の正解の攻撃力だよ。",".hud"],["nikkori","連鎖が長いほど強くなって、<b>5連鎖目からは体力も回復</b>するからね。"]],()=>{if(G&&!G.ended)resume()})},600)}});
}
function myHP(){return Math.max(0,G.hp)}
function oppDisp(){
  if(G.mode==="online"){if(!G.oppPub)return HP0;return Math.max(0,G.oppPub.hp-rateAt(now())*(now()-G.oppPub.at)/1000)}
  return Math.max(0,G.oppHp)}
function oppHP(){return oppDisp()}
function drainTick(){
  if(!G||!isVS()||!G.running||G.ended)return;
  if(G.mode==="online"&&G.oppPub&&oppDisp()<=0&&now()-G.oppPub.at>8000){endBattle(true,"相手の応答がなく体力が尽きた");return}
  const t=now(),dt=(t-G.lastT)/1000;if(dt<=0)return;
  const r=rateAt(t);G.hp-=r*dt*(boosted()?2:1);if(G.mode==="cpu")G.oppHp-=r*dt*(CPU.boostUntil&&t<CPU.boostUntil?2:1);G.lastT=t;incLand();
  const ph=phaseAt(t);if(ph!==G.phase){G.phase=ph;se("phase");bgmTempo(ph);banner(`⏰ ${PHASE[ph]}!体力の減りが速くなった`,"hit")}
  if(G.mode==="online"){if(t-G.lastPub>1000)netPub();netWatch()}
  paintHP();
}
function paintHP(){
  if(!G||!isVS())return;
  const a=$("#hpme"),b=$("#hpop"),mh=myHP(),oh=oppDisp();
  if(a){a.style.width=(mh/MAXHP*100)+"%";a.classList.toggle("low",mh<=8);$("#hpmev").textContent=Math.ceil(mh)}
  if(b){b.style.width=(oh/MAXHP*100)+"%";b.classList.toggle("low",oh<=8);$("#hpopv").textContent=Math.ceil(oh)}
  const g=$("#gb");if(g)g.classList.toggle("danger",mh<=8&&mh>0);bfxPinch(mh<=8&&mh>0&&!G.ended);bfxBadges();paintPend();BGM.danger=mh<=8&&mh>0;
  const bb=boosted();$("#hpme")&&$("#hpme").parentElement.classList.toggle("boost",bb);
  const ob=G.mode==="cpu"&&CPU.boostUntil&&now()<CPU.boostUntil;$("#hpop")&&$("#hpop").parentElement.classList.toggle("boost",!!ob);
  const cc=$("#calc");if(cc)cc.classList.toggle("aura",G.streak>=3&&(["gold","cosmos"].includes(REC.eq&&REC.eq.skin)||!!chOfSkin(REC.eq&&REC.eq.skin)));
  const s=$("#stk");if(s)s.innerHTML=`<span class="phs">${PHASE[G.phase]} ▼${(rateAt(now())*(bb?2:1)).toFixed(2)}/秒${bb?" 🔥×2":""}</span><br>${G.streak>0?`🔗${G.streak} `:""}次 <b>⚔${atkFor(G.streak+1)}</b>${healFor(G.streak+1,atkFor(G.streak+1))?`<b style="color:var(--neon)">💚${healFor(G.streak+1,atkFor(G.streak+1))}</b>`:""}`;
  if(!G.ended){if(mh<=0){if(G.mode==="online")netPub();endBattle(false)}else if(G.mode==="cpu"&&oh<=0)endBattle(true)}
}
async function submitVS(nOk,nNg,all){
  const ab=$("#abar");if(ab)ab.style.visibility="hidden";
  const before=G.healed,chain0=G.streak;
  await chainFx();
  if(!G||G.ended)return;
  const dmg=G.healed-before,dealt0=G.dealt;
  if(all)G.perfect++;
  let got=null;
  if(all&&G.items.length<MAX_ITEMS){got=ITEM_POOL[Math.floor(Math.random()*ITEM_POOL.length)];G.items.push(got);setTimeout(()=>se("item"),250)}
  if(G.mode==="online")netPub();
  paintHP();paintItems();
  if(G.ended)return;
  sheet(all,`<div class="meta">${dmg?`💚 <b style="color:var(--neon)">+${dmg}回復</b>`:""}${G.streak>1?` ・ 🔗${G.streak}連鎖中`:G.streak===0&&chain0>1?` ・ 連鎖ストップ`:""}${got?` ・ 🎁 ${ITEMS[got].i}${ITEMS[got].n} ゲット`:""}</div>`,
    "次の問題 ▶",()=>{if(!G||G.ended)return;nextProblem()});
}
/* ===== 入力した瞬間に判定 ===== */
const CHAIN_ATK=n=>n>=5&&(n-5)%3===0;   // 5,8,11…連鎖で連鎖アタック
/* 正解/不正解1回ぶんの連鎖・回復・演出 */
function vsHit(ok,el){
  hap(ok?(G.streak>=4?"combo":"tap"):"ng");
  if(ok){
    const prev=G.streak,inc=P.diff===3?2:1;G.streak+=inc;G.maxStreak=Math.max(G.maxStreak,G.streak);
    const n=G.streak,d=dmgFor(n),col=PCOL[(n-1)%PCOL.length];se("ok",n);calcHop();if(n>=2)msAdd("chain",n,true);
    if(inc>1&&el)pop("難問 連鎖+2!","#ff8a3d");
    if(el){burst(el,col,n);chainText(el,n,col)}
    chainCut(n);
    vsGain(n);
  }else{
    if(el)fizz(el);se("ng");
    if(G.streak>1){chainBreak(el);chainCut(G.streak,true)}
    G.streak=0;
  }
}
function judgeBlank(i){
  if(!P||P.locked||(P.judged[i]!==undefined))return;
  const bl=P.blanks[i],v=P.vals[i];
  const ok=bl.t==="ch"?v===bl.ans:Math.abs(evalExpr(v)-bl.ans)<0.5;
  P.judged[i]=ok;ok?G.okBlanks++:G.missBlanks++;
  paintBlanks();
  const el=app.querySelector(`.blank[data-b="${i}"]`)||app.querySelector(`.jslot[data-b="${i}"]`);
  vsHit(ok,el);
  if(G.mode==="online")netPub();
  paintHP();
  if(P.blanks.every((_,k)=>P.judged[k]!==undefined))setTimeout(()=>finishProblemVS(),650);
}
function finishProblemVS(){
  if(!G||G.ended||!P||P.locked)return;
  P.locked=true;P.res=P.blanks.map((_,k)=>!!P.judged[k]);
  const all=P.res.every(Boolean),heal=P.res.reduce((a,ok)=>a,0);
  if(all)G.perfect++;
  let got=null;
  if(all&&G.items.length<MAX_ITEMS){got=ITEM_POOL[Math.floor(Math.random()*ITEM_POOL.length)];G.items.push(got);setTimeout(()=>se("item"),250)}
  if(G.mode==="online")netPub();
  paintBlanks();paintGuide();paintItems();
  sheet(all,`<div class="meta">${all?(P.ui==="jr"?"💚 仕訳かんぺき!(1連鎖)":"💚 全欄正解!"):P.ui==="jr"?"仕訳がちがったので連鎖リセット":"まちがえた欄があったよ"}${G.streak>1?` ・ 🔗${G.streak}連鎖中`:""}${got?` ・ 🎁 ${ITEMS[got].i}${ITEMS[got].n} ゲット`:""}</div>`,
    "次の問題 ▶",()=>{if(!G||G.ended)return;nextProblem()});
}
function sendChainAttack(n){
  if(!G||G.ended)return;
  banner(`🔥 ${n}連鎖アタック!相手の体力の減りが10秒間2倍`,"atk");se("atk");bfxAttackOut(n);
  const fl=document.createElement("div");fl.className="atkfx";document.body.appendChild(fl);setTimeout(()=>fl.remove(),700);
  if(G.mode==="cpu"){CPU.boostUntil=now()+10000}
  else{const id=Math.random().toString(36).slice(2,10);G.myAtks.push({id,t:"chain",n});G.myAtks=G.myAtks.slice(-8);netPub()}
}
function boosted(){return G&&G.fx.boostUntil&&now()<G.fx.boostUntil}
/* 相手の連鎖も見えるように */
function oppChainFx(from,to){
  const tgt=$("#hpop");if(!tgt)return;
  for(let n=from;n<=to;n++){
    setTimeout(()=>{if(!G||G.ended)return;const col=PCOL[(n-1)%PCOL.length];burst(tgt,col,Math.min(n,4));
      const c=centerOf(tgt),t=document.createElement("div");t.className="chtxt opp";t.innerHTML=`相手 <b>${n}</b>れんさ`;t.style.left=c.x+"px";t.style.top=(c.y+14)+"px";t.style.color=col;t.style.fontSize=Math.min(14+n*2,28)+"px";
      document.body.appendChild(t);t.animate([{transform:"translate(-50%,0) scale(.4)",opacity:0},{transform:"translate(-50%,4px) scale(1.1)",opacity:1,offset:.3},{transform:"translate(-50%,16px) scale(1)",opacity:0}],{duration:900}).onfinish=()=>t.remove();
      const bar=$(".hpbar.op");if(bar){bar.classList.remove("heal");void bar.offsetWidth;bar.classList.add("heal")}
    },(n-from)*280);
  }
}
/* ===== ぷよ風・連鎖演出 ===== */
const PCOL=["#ff4d6d","#3ddc84","#4da3ff","#ffd23f","#b06cff"];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function centerOf(el){const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
async function chainFx(){
  const order=P.lines.map(l=>l[1]);
  for(const bi of order){
    if(!G||G.ended)return;
    const el=app.querySelector(`.blank[data-b="${bi}"]`)||app.querySelector(`.jslot[data-b="${bi}"]`);
    if(P.res[bi]){
      G.streak++;G.maxStreak=Math.max(G.maxStreak,G.streak);
      const d=dmgFor(G.streak),col=PCOL[(G.streak-1)%PCOL.length];
      if(el){burst(el,col,G.streak);chainText(el,G.streak,col)}
      chainCut(G.streak);
      await sleep(300);if(!G||G.ended)return;vsGain(G.streak);
      await sleep(G.streak>=3?220:160);
    }else{
      if(el)fizz(el);
      if(G.streak>1){chainBreak(el);chainCut(G.streak,true)}
      G.streak=0;await sleep(260);
    }
  }
}
function burst(el,col,n){
  const c=centerOf(el),k=Math.min(6+n*2,18);
  for(let i=0;i<k;i++){
    const b=document.createElement("div");b.className="pp";b.style.background=col;
    const sz=8+Math.random()*10;b.style.width=b.style.height=sz+"px";b.style.left=(c.x-sz/2)+"px";b.style.top=(c.y-sz/2)+"px";
    document.body.appendChild(b);
    const a=Math.PI*2*i/k+Math.random()*.4,dist=30+Math.random()*40+n*6;
    b.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${Math.cos(a)*dist}px,${Math.sin(a)*dist}px) scale(.2)`,opacity:0}],{duration:520+Math.random()*200,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>b.remove();
  }
}
function chainText(el,n,col){
  const c=centerOf(el),t=document.createElement("div");t.className="chtxt";
  t.innerHTML=`<b>${n}</b>れんさ!`;t.style.left=c.x+"px";t.style.top=(c.y-34)+"px";t.style.color=col;
  t.style.fontSize=Math.min(22+n*4,52)+"px";
  document.body.appendChild(t);
  t.animate([{transform:"translate(-50%,0) scale(.3) rotate(-12deg)",opacity:0},{transform:"translate(-50%,-14px) scale(1.25) rotate(4deg)",opacity:1,offset:.3},{transform:"translate(-50%,-20px) scale(1) rotate(0)",opacity:1,offset:.75},{transform:"translate(-50%,-40px) scale(.9)",opacity:0}],{duration:1000,easing:"ease-out"}).onfinish=()=>t.remove();
  if(n>=4){const g=$("#gb");if(g){g.classList.remove("flash"+(n>=6?"2":""));void g.offsetWidth;g.classList.add("flash"+(n>=6?"2":""))}}
}
function shoot(el,tgt,col,n){
  return new Promise(res=>{
    const a=centerOf(el),b=centerOf(tgt),o=document.createElement("div");o.className="shot";o.style.background=col;
    const sz=Math.min(16+n*3,34);o.style.width=o.style.height=sz+"px";o.style.left=(a.x-sz/2)+"px";o.style.top=(a.y-sz/2)+"px";
    document.body.appendChild(o);
    const dx=b.x-a.x,dy=b.y-a.y,mx=dx*.5+(dx>0?-60:60),my=dy*.5-80;
    const an=o.animate([{transform:"translate(0,0) scale(1)"},{transform:`translate(${mx}px,${my}px) scale(1.3)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.7)`}],{duration:Math.max(260,420-n*15),easing:"cubic-bezier(.5,0,.6,1)"});
    an.onfinish=()=>{o.remove();const c=centerOf(tgt);const r=document.createElement("div");r.className="ring";r.style.borderColor=col;r.style.left=c.x+"px";r.style.top=c.y+"px";document.body.appendChild(r);r.animate([{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:"translate(-50%,-50%) scale(2.2)",opacity:0}],{duration:420}).onfinish=()=>r.remove();res()};
  });
}
function fizz(el){const c=centerOf(el),t=document.createElement("div");t.className="fz";t.textContent="✕";t.style.left=c.x+"px";t.style.top=c.y+"px";document.body.appendChild(t);
  t.animate([{transform:"translate(-50%,-50%) scale(1.6)",opacity:1},{transform:"translate(-50%,-50%) scale(.6)",opacity:0}],{duration:500}).onfinish=()=>t.remove()}
function chainBreak(el){if(!el)return;const c=centerOf(el),t=document.createElement("div");t.className="chtxt brk";t.textContent="連鎖ストップ";t.style.left=c.x+"px";t.style.top=(c.y+20)+"px";document.body.appendChild(t);
  t.animate([{transform:"translate(-50%,0)",opacity:1},{transform:"translate(-50%,20px)",opacity:0}],{duration:900}).onfinish=()=>t.remove()}
function hitFx(d){
  const g=$("#gb");if(g){g.classList.remove("shake");void g.offsetWidth;g.classList.add("shake")}
  const f=document.createElement("div");f.className="redflash";document.body.appendChild(f);setTimeout(()=>f.remove(),450);
  pop(`-${d}`,"var(--red)","#hpme");
  const bar=$(".hpbar.me");if(bar){bar.classList.remove("hit");void bar.offsetWidth;bar.classList.add("hit")}
}
/* --- アイテム --- */
function paintItems(){
  const bar=$("#itembar");if(!bar||!G)return;
  let h="";
  for(let i=0;i<MAX_ITEMS;i++){const it=G.items[i];
    h+=it?`<button class="slot" data-i="${i}" title="${ITEMS[it].d}"><span>${ITEMS[it].i}</span><small>${ITEMS[it].n}</small></button>`:`<div class="slot empty"><small>空き</small></div>`}
  const st=[];
  if(G.fx.shield)st.push("🛡️内部統制");
  if(guideOn())st.push("🧮ガイド中");
  if(shufActive())st.push("🔀シャッフル中");
  const html=h+`<div class="fxs">${st.join("<br>")}</div>`;
  if(bar._h===html)return;bar._h=html;
  const prev=bar._n||0;bar._n=G.items.length;
  bar.innerHTML=html;
  bar.querySelectorAll(".slot[data-i]").forEach((s,i)=>{if(i>=prev)s.classList.add("new")});
  bar.querySelectorAll(".slot[data-i]").forEach(b=>b.onclick=()=>useItem(+b.dataset.i));
}
function useItem(i){
  if(!G||G.ended)return;const t=G.items[i];if(!t)return;
  if(t==="guide"&&P.locked){G.items.splice(i,1);G.fx.guideNext=true;toast("🧮 次の問題で検算ガイドが出るよ");paintItems();return}
  G.items.splice(i,1);se("use");
  if(t==="guide"){G.fx.guideUntil=now()+20000;G.fx.gstep={b:-1,s:0};banner("🧮 検算ガイド発動!(20秒)","self")}
  else if(t==="shield"){G.fx.shield=true;banner("🛡️ 内部統制を整備した","self")}
  else sendAttack(t);
  paintItems();paintGuide();
}
function sendAttack(t){
  const id=Math.random().toString(36).slice(2,10);
  banner(`${ITEMS[t].i} ${ITEMS[t].n}を送った!`,"atk");
  if(G.mode==="cpu")cpuReceive(t);
  else{G.myAtks.push({id,t});G.myAtks=G.myAtks.slice(-8);netPub()}
}
function receiveAttack(t,id,n){
  if(!G||G.ended)return false;
  if(t==="dmg"){incomingAtk(Number(n)||0);return true}
  if(t==="chain"){G.fx.boostUntil=now()+10000;se("hit");banner(`🔥 相手の${n?n+"連鎖":"連鎖"}アタック!10秒間 体力の減りが2倍`,"hit");bfxAttackIn();const f=document.createElement("div");f.className="redflash";document.body.appendChild(f);setTimeout(()=>f.remove(),450);return true}
  if(!ITEMS[t])return false;
  if(G.fx.shield){G.fx.shield=false;se("block");banner(`🛡️ 内部統制が${ITEMS[t].n}をブロック!`,"self");if(id&&G.mode==="online"){G.blocked.push(id);netPub()}paintItems();return false}
  se("hit");
  if(t==="messy"){banner("🔢 端数地獄!問題の数字が細かくなった","hit");applyMessy()}
  else if(t==="shuffle"){
    let perm;do{perm=[0,1,2,3,4,5,6,7,8,9];for(let k=9;k>0;k--){const j=Math.floor(Math.random()*(k+1));[perm[k],perm[j]]=[perm[j],perm[k]]}}while(perm.some((v,k)=>v===k)&&Math.random()<.9);
    G.fx.perm=perm;G.fx.shufUntil=now()+10000;banner("🔀 電卓シャッフル!数字キーがバラバラ(10秒)","hit");renderCalcKeys()}
  else if(t==="typo"){banner("✏️ 転記ミスを仕込まれた!どこかの数字が…","hit");applyTypo()}
  paintItems();
  return true;
}
function applyMessy(){
  if(!P||P.locked){G.fx.messyNext=true;return}
  const np=makeProblem(P.base,P.idx,P.messyN+1);if(!np)return;
  P.blanks.forEach((old,i)=>{const v=P.vals[i];if(v==="")return;
    const right=old.t==="ch"?v===old.ans:Math.abs(evalExpr(v)-old.ans)<0.5;
    np.vals[i]=right?(np.blanks[i].t==="ch"?np.blanks[i].ans:String(np.blanks[i].ans)):v});
  np.judged=P.judged.slice();np.active=P.active;P=np;G.fx.gstep={b:-1,s:0};
  renderGame();
}
function typoOf(v){
  let neg=v.startsWith("-"),s=neg?v.slice(1):v;
  const d=s.split("");const idx=[];for(let i=0;i<d.length-1;i++)if(/\d/.test(d[i])&&/\d/.test(d[i+1])&&d[i]!==d[i+1])idx.push(i);
  if(idx.length){const i=idx[Math.floor(Math.random()*idx.length)];[d[i],d[i+1]]=[d[i+1],d[i]]}
  else{const ds=[];d.forEach((c,i)=>{if(/\d/.test(c))ds.push(i)});const i=ds[ds.length-1];d[i]=String((+d[i]+3)%10)}
  s=d.join("").replace(/^0+(?=\d)/,"");return(neg?"-":"")+s;
}
function applyTypo(){
  if(C.disp.replace(/[-.]/g,"").length>=3&&!C.err){C.disp=typoOf(C.disp);paintCalc();const n=$("#cnum");if(n){n.classList.remove("tp");void n.offsetWidth;n.classList.add("tp")}return}
  if(!P||P.locked){G.fx.typoPending=true;return}
  const cand=P.blanks.map((b,i)=>b.t==="num"&&P.vals[i]!==""&&P.judged[i]===undefined&&!isNaN(evalExpr(P.vals[i]))?i:-1).filter(i=>i>=0);
  if(!cand.length){G.fx.typoPending=true;return}
  const i=cand[Math.floor(Math.random()*cand.length)];P.vals[i]=typoOf(String(evalExpr(P.vals[i])));paintBlanks();
}
function banner(html,cls){
  const b=document.createElement("div");b.className="banner "+(cls||"");b.innerHTML=html;
  const hd=isVS()&&document.querySelector(".hud.vsh");if(hd){b.classList.add("slim");b.style.top=(hd.getBoundingClientRect().bottom-6)+"px";document.querySelectorAll(".banner.slim").forEach(x=>x.remove())}
  document.body.appendChild(b);
  setTimeout(()=>b.classList.add("out"),1900);setTimeout(()=>b.remove(),2400);
}
let fxWasOn=false;
function fxTick(){
  if(!G||!isVS())return;
  if(G.fx.shufUntil&&now()>=G.fx.shufUntil){G.fx.shufUntil=0;renderCalcKeys();paintItems();toast("電卓が元に戻った")}
  const sb=$("#shufb");if(sb){if(shufActive()){sb.style.display="block";sb.textContent=`🔀 シャッフル中 ${Math.ceil((G.fx.shufUntil-now())/1000)}s`}else sb.style.display="none"}
  const g=guideOn();if(g||fxWasOn){paintGuide();if(!g)paintItems()}fxWasOn=g;
}

/* --- CPU --- */
const CPU={timer:null,qi:0,next:0,streak:0,shield:false,typo:false};
function startCpu(){Object.assign(CPU,{qi:0,streak:0,shield:false,typo:false,boostUntil:0,inc:[]});cpuSchedule();stopCpu();CPU.timer=setInterval(cpuStep,200)}
function stopCpu(){if(CPU.timer)clearInterval(CPU.timer);CPU.timer=null}
function cpuSchedule(){const L=G.cpuL||CPU_LV[G.lv],p=makeProblem(G.base,CPU.qi);CPU.n=p.blanks.length;CPU.next=now()+(L.read+CPU.n*L.spd)*(0.75+Math.random()*.5)*1000}
function cpuStep(){
  if(!G||G.mode!=="cpu"||G.ended||!G.running)return;
  if(now()<CPU.next)return;
  const L=G.cpuL||CPU_LV[G.lv];let ok=0,dmg=0;
  const res=[];for(let i=0;i<CPU.n;i++)res.push(Math.random()<L.acc);
  if(CPU.typo){const k=res.indexOf(true);if(k>=0)res[k]=false;CPU.typo=false}
  const s0=CPU.streak;let atk=0,cnl=0;
  res.forEach(r=>{if(r){ok++;CPU.streak++;const a=atkFor(CPU.streak);dmg+=healFor(CPU.streak,a);const o=incOffset(CPU.inc,a);cnl+=o.cancel;atk+=o.rest}else CPU.streak=0});
  if(cnl)setTimeout(()=>bfxSousai(cnl,false),ok*200);
  G.oppStreak=CPU.streak;
  if(CPU.streak>s0)oppChainFx(Math.max(s0+1,CPU.streak-ok+1),CPU.streak);
  if(dmg){G.oppHp=Math.min(MAXHP,G.oppHp+dmg);G.oppHealed+=dmg;setTimeout(()=>pop(`+${dmg}`,"var(--gold)","#hpop"),ok*280)}
  if(atk)setTimeout(()=>incomingAtk(atk),ok*280+200);
  if(ok===CPU.n&&Math.random()<L.itm){
    if(Math.random()<.18&&!CPU.shield){CPU.shield=true;banner(`相手が🛡️内部統制を整備した`,"info")}
    else{const t=["messy","shuffle","typo"][Math.floor(Math.random()*3)];setTimeout(()=>receiveAttack(t),300)}
  }
  CPU.qi++;cpuSchedule();paintHP();
}
function cpuReceive(t){
  if(CPU.shield){CPU.shield=false;setTimeout(()=>banner("相手の🛡️内部統制にブロックされた…","info"),700);return}
  if(t==="messy")CPU.next+=8000;else if(t==="shuffle")CPU.next+=4000;else if(t==="typo")CPU.typo=true;
}




/* ===== はじめて出会ったときだけ出る説明 ===== */
function tipOnce(k){REC.tips=REC.tips||{};if(REC.tips[k])return false;REC.tips[k]=1;saveRec();return true}
function battlesPlayed(){const w=REC.win||{};return(w.cpu||0)+(w.cpuL||0)+(w.on||0)+(w.onL||0)}
const RANK_UNLOCK=3,EASY_N=3;
/* 対戦の記録(最近30戦) */
function bstatAdd(win){if(!G)return;REC.bstat=(REC.bstat||[]).concat([{t:Math.round(G.elapsed/1000),w:win?1:0,s:G.souN||0,d:G.dealt||0,m:G.mode,lv:G.lv}]).slice(-30);saveRec()}
function bstatHTML(){const L=REC.bstat||[];if(!L.length)return`<div class="bst0">まだ対戦の記録がありません</div>`;
  const av=k=>L.reduce((a,x)=>a+x[k],0)/L.length,m=Math.round(av("t"));
  return`<div class="bstg"><div><small>平均試合時間</small><b>${Math.floor(m/60)}分${String(m%60).padStart(2,"0")}秒</b></div><div><small>勝率</small><b>${Math.round(av("w")*100)}%</b></div>
    <div><small>相殺(1試合平均)</small><b>${av("s").toFixed(1)}回</b></div><div><small>与えたダメージ(平均)</small><b>${Math.round(av("d"))}</b></div></div><small class="bstn">最近${L.length}戦の記録。バランス調整の参考にスクショで送ってね</small>`}
/* ================= 攻撃・着弾予告・相殺 =================
   正解1欄=攻撃。5連鎖目からは攻撃+その半分を回復。
   相手の攻撃は INC_MS ミリ秒後に着弾。それまでに自分が正解すると、その攻撃力ぶん打ち消せる(相殺)。余りは撃ち返す。 */
const INC_MS=3000;
/* 着弾までの時間:大きい攻撃ほど長い(1→3秒、2→4秒、3→5秒、4→5.5秒、5以上→6秒) */
function incWin(a){return[0,3000,4000,5000,5500,6000][Math.max(1,Math.min(5,Math.round(a)))]}
function atkFor(n){return Math.min(3,Math.ceil(n/2))+(n>=5&&(n-5)%3===0?2:0)}
function healFor(n,a){return n>=5?Math.ceil(a/2):0}
function incSum(l){return(l||[]).reduce((s,x)=>s+x.a,0)}
function incOffset(l,a){let c=0;while(a>0&&l.length){const k=Math.min(a,l[0].a);l[0].a-=k;a-=k;c+=k;if(l[0].a<=0)l.shift()}return{rest:a,cancel:c}}
function vsGain(n){
  if(!G||G.ended)return;
  const a=atkFor(n),h=healFor(n,a);
  if(h){G.hp=Math.min(MAXHP,G.hp+h);G.healed+=h;const bar=$(".hpbar.me");if(bar){bar.classList.remove("heal");void bar.offsetWidth;bar.classList.add("heal")}pop(`+${h}`,"var(--neon)","#hpme");se("heal")}
  const {rest,cancel}=incOffset(G.inc,a);
  if(cancel)bfxSousai(cancel,true);
  if(rest>0){G.dealt+=rest;const big=n>=5&&(n-5)%3===0;
    if(G.mode==="online"){const id=Math.random().toString(36).slice(2,10);G.myAtks.push({id,t:"dmg",n:rest});G.myAtks=G.myAtks.slice(-12)}
    bfxOrb("#avme",".hpbar.op",big?"#ff7a2f":"#ffd23f",big).then(()=>{if(!G||G.ended)return;
      if(G.mode==="cpu")CPU.inc.push({a:rest,land:now()+incWin(rest)});
      if(big){banner(`🔥 ${n}連鎖!大攻撃 ⚔${rest}`,"atk");se("atk")}
      bfxShake("#avop");paintHP()})}
  paintHP();if(G.mode==="online")netPub();
}
/* 相手から攻撃が飛んできた(予告開始) */
function incomingAtk(a,from){
  if(!G||G.ended||!(a>0))return;
  bfxOrb("#avop",".hpbar.me","#ff4d6d").then(()=>{if(!G||G.ended)return;
    G.inc.push({a,land:now()+incWin(a)});se("count",1);hap("ng");paintHP();if(G.mode==="online")netPub();
    if(!G.tut&&tipOnce("inc")){
      if(G.mode==="cpu"){pause();tutSay([["odoroki","相手の攻撃がきたよ!HPバーの<b>赤いしましま</b>が、もうすぐ減る分だよ。大きい攻撃ほど、当たるまで少し時間があるからね。",".hud"],["nikkori","着弾する前に正解すると<b>相殺</b>して打ち消せるの。余った分は相手に撃ち返せるよ!",".hud"]],()=>{if(G&&!G.ended)resume()})}
      else banner("💡 赤いしましまはもうすぐ減る分。その前に正解すると相殺!","info")}});
}
/* 着弾チェック(drainTick から毎回) */
function incLand(){
  const t=now();
  const due=G.inc.filter(x=>x.land<=t);if(due.length){G.inc=G.inc.filter(x=>x.land>t);const d=incSum(due);
    G.hp-=d;se("hit");bfxHitBar(".hpbar.me",`-${d}`,"#ff4d6d");{const h=$(".hud.vsh");if(h){h.classList.remove("bshkh");void h.offsetWidth;h.classList.add("bshkh")}}
    bfxShake("#avme");hap("ng");bfxFace(OPP_WIN[oppWho()],1000);const f=document.createElement("div");f.className="redflash";document.body.appendChild(f);setTimeout(()=>f.remove(),450);
    if(G.mode==="online")netPub()}
  if(G.mode==="cpu"){const dc=CPU.inc.filter(x=>x.land<=t);if(dc.length){CPU.inc=CPU.inc.filter(x=>x.land>t);const d=incSum(dc);
    G.oppHp-=d;bfxHitBar(".hpbar.op",`-${d}`,"#ffd23f");bfxShake("#avop");bfxFace(OPP_HIT[oppWho()],1000)}}
}
function bfxSousai(n,mine){
  if(mine&&G)G.souN=(G.souN||0)+1;
  se("block");hap("combo");const a=$(".hpbar.me"),b=$(".hpbar.op");if(!a||!b)return;
  const r1=a.getBoundingClientRect(),r2=b.getBoundingClientRect();
  const x=mine?r1.left+r1.width*.7:r2.left+r2.width*.7,y=mine?r1.top+r1.height/2:r2.top+r2.height/2;
  const d=document.createElement("div");d.className="bsou";d.innerHTML=`<i></i><b>相殺!</b><small>${n}</small>`;d.style.left=x+"px";d.style.top=y+"px";document.body.appendChild(d);setTimeout(()=>d.remove(),900)}
function paintPend(){
  const seg=(bar,pend,hp)=>{if(!bar)return;let e=bar.querySelector(".pend");if(!pend){if(e)e.remove();return}
    if(!e){e=document.createElement("span");e.className="pend";bar.appendChild(e)}
    const w=Math.min(pend,Math.max(0,hp))/MAXHP*100,l=Math.max(0,hp)/MAXHP*100-w;e.style.left=l+"%";e.style.width=Math.max(w,1.5)+"%"};
  seg($(".hpbar.me"),incSum(G.inc),myHP());
  seg($(".hpbar.op"),G.mode==="cpu"?incSum(CPU.inc):(G.oppPend||0),oppDisp());
  let w=$("#incw");const p=incSum(G.inc);
  if(!p){if(w)w.remove();return}
  const hud=$(".hud.vsh");if(!hud)return;
  if(!w){w=document.createElement("div");w.id="incw";hud.appendChild(w)}
  const sec=Math.max(0,(Math.min(...G.inc.map(x=>x.land))-now())/1000);
  w.innerHTML=`⚠ ${p} ダメージ着弾まで <b>${sec.toFixed(1)}</b>秒 ・ 正解で相殺!`;w.classList.toggle("hot",sec<1.2)
}
/* ================= 対戦演出(VS入場・アタックが飛ぶ・被弾・ピンチ・K.O.) =================
   ルール:問題文と電卓には重ねない。動くのは上のHPバーの帯の中と、画面のふちだけ。全画面は試合の前後だけ。 */
const OPP_HIT={pon:"naki",robo:"error",luna:"tere",niya:"gyakugire",gou:"kanrui"},OPP_WIN={pon:"takuramu",robo:"doya",luna:"jito",niya:"www",gou:"katsu"};
function oppWho(){if(!G||G.mode!=="cpu")return null;const c=(CPUC[G.cpuGr]||CPU2)[G.cpuWho];return c?c.who:(G.cpuWho===0||/ニヤ豆/.test(G.oppName||"")?"niya":null)}
function oppAv(face){const w=oppWho();if(w){const c=castOf(w);return castImg(c,face||"main")||castImg(c,"main")||APPICON}
  if(G&&G.mode==="online")return avSrc(NET.opp&&NET.opp.av);return APPICON}
function oppBig(face){const w=oppWho();if(!w)return oppAv();return chCutImg(castOf(w).set||w,face||"main")||oppAv(face)}
function bfxFace(face,ms){const im=$("#avop");if(!im||!oppWho())return;im.src=oppAv(face);clearTimeout(bfxFace.t);bfxFace.t=setTimeout(()=>{const x=$("#avop");if(x)x.src=oppAv()},ms||1000)}
function bfxShake(sel){const e=$(sel);if(!e)return;e.classList.remove("bshk");void e.offsetWidth;e.classList.add("bshk")}
function bfxBadges(){try{rainbowPaint()}catch(e){}const a=$("#stme"),b=$("#stop");if(!G)return;
  if(a){const n=G.streak||0;a.textContent=n>=2?"🔥"+n:"";a.className="bstk"+(n>=5?" hot":"")}
  if(b){const n=G.oppStreak||0;b.textContent=n>=2?"🔥"+n:"";b.className="bstk op"+(n>=5?" hot":"")}}
/* 光の弾:HPバーの帯の中だけを飛ぶ */
function bfxOrb(fromSel,toSel,col){return new Promise(res=>{const f=$(fromSel),t=$(toSel);if(!f||!t){res();return}
  const a=f.getBoundingClientRect(),b=t.getBoundingClientRect(),hud=(f.closest(".hud")||document.body).getBoundingClientRect();
  const x0=a.left+a.width/2,y0=a.top+a.height/2,x1=Math.min(b.right-6,b.left+b.width*.85),y1=b.top+b.height/2;
  const xm=Math.max(x0,x1)+40,ym=Math.max(hud.top+8,Math.min(y0,y1)-4);
  const o=document.createElement("div");o.className="borb";o.style.setProperty("--c",col);document.body.appendChild(o);
  const k=[[x0,y0],[ (x0+xm)/2,ym],[xm,(ym+y1)/2],[x1,y1]].map(([x,y],i,arr)=>({transform:`translate(${x-9}px,${y-9}px) scale(${i===arr.length-1?1.4:1})`}));
  o.animate(k,{duration:430,easing:"cubic-bezier(.4,0,.6,1)"}).onfinish=()=>{o.remove();res()}})}
function bfxHitBar(sel,label,col){const bar=$(sel);if(!bar)return;bar.classList.remove("bhit");void bar.offsetWidth;bar.classList.add("bhit");
  const v=bar.parentElement&&bar.parentElement.querySelector(".hpv");if(!v||!label)return;const r=v.getBoundingClientRect();
  const d=document.createElement("div");d.className="bdmg";d.textContent=label;d.style.color=col;d.style.left=(r.left-6)+"px";d.style.top=(r.top-4)+"px";document.body.appendChild(d);setTimeout(()=>d.remove(),900)}
async function bfxAttackOut(n){await bfxOrb("#avme",".hpbar.op","#ffb03b");if(!G||G.ended)return;
  bfxHitBar(".hpbar.op","×2","#ffb03b");bfxShake("#avop");bfxFace(OPP_HIT[oppWho()],1100);hap("combo")}
async function bfxAttackIn(){await bfxOrb("#avop",".hpbar.me","#ff4d6d");if(!G||G.ended)return;
  bfxHitBar(".hpbar.me","×2","#ff4d6d");{const h=$(".hud.vsh");if(h){h.classList.remove("bshkh");void h.offsetWidth;h.classList.add("bshkh")}}bfxShake("#avme");hap("ng");bfxFace(OPP_WIN[oppWho()],1100)}
/* ピンチ:ふちだけ赤く脈打つ+心音バイブ */
function bfxPinch(on){let e=$("#bpinch");if(on&&!e){e=document.createElement("div");e.id="bpinch";document.body.appendChild(e);
    clearInterval(bfxPinch.t);bfxPinch.t=setInterval(()=>{if(!$("#bpinch")){clearInterval(bfxPinch.t);return}hap("heart")},1100)}
  if(!on&&e){e.remove();clearInterval(bfxPinch.t)}}
/* VS入場 */
function bfxVS(cb){
  const ov=document.createElement("div");ov.className="bvs";const rk=G.ranked?rankOf(G.ranked.gr):null;
  const meT=rk?`${TIERS[tierOf(rk.pt).t][1]} ${tierName(rk.pt)}`:(G.mode==="cpu"?"":"オンライン"),opT=G.mode==="cpu"?(G.ranked?"ランクマッチCPU":`CPU`):(rk?"ランクマッチ":"");
  ov.innerHTML=`<div class="bvsl"><img src="${avSrc(REC.av)}" class="me"><b>${esc(G.myName==="あなた"?(REC.name||"あなた"):G.myName)}</b>${meT?`<small>${meT}</small>`:""}</div>
    <div class="bvsv">VS</div><div class="bvsr"><img src="${oppBig()}"><b>${esc(G.oppName||"")}</b>${opT?`<small>${opT}</small>`:""}</div>`;
  document.body.appendChild(ov);se("phase");hap("boost");
  let done=false;const go=()=>{if(done)return;done=true;ov.classList.add("out");setTimeout(()=>ov.remove(),300);cb()};
  if(G.mode!=="online")ov.onclick=go;setTimeout(go,1900);
}
/* K.O. */
function bfxKO(win,why){
  const ov=document.createElement("div");ov.className="bko "+(win?"w":"l");const w=oppWho();
  const img=w?oppBig(win?OPP_HIT[w]:OPP_WIN[w]):null;
  ov.innerHTML=`<div class="bkot">${why?(win?"WIN!":"LOSE…"):"K.O.!"}</div>${img?`<img src="${img}">`:""}<div class="bkos">${win?"あなたの勝ち!":"あなたの負け…"}</div>`;
  document.body.appendChild(ov);hap(win?"clear":"ng");const rm=()=>{ov.classList.add("out");setTimeout(()=>ov.remove(),300)};ov.onclick=rm;setTimeout(rm,1900)}
/* --- バトル終了 --- */
function endBattle(win,why){
  if(!G||G.ended)return;G.ended=true;stopCpu();pause();stopTimer();bgmStop();se(win?"win":"lose");bfxPinch(false);setTimeout(()=>bfxKO(win,why),30);
  document.querySelectorAll(".fb,.banner,#chcut").forEach(x=>x.remove());try{if(_babG)_babG.gain.value=0}catch(e){}
  if(G.mode==="cpu"){win?REC.win.cpu++:REC.win.cpuL++}else{win?REC.win.on++:REC.win.onL++}
  if(!G.tut)bstatAdd(win);
  if(G.ranked&&!G.rankRes)G.rankRes=rankApply(G.ranked.gr,win,G.ranked.oppR,G.ranked.cpu);
  gInit();const rw=addCoins(G.mode==="cpu"?(win?[30,40,60][G.lv]||30:10):(win?60:20));msAdd("play",1);if(win)msAdd("win",1);addXp(win?30:10);
  saveRec();
  if(G.mode==="online"&&NET.nr){if(NET.bc)netGame({gid:G.gid,hp:Math.max(0,Math.round(G.hp*10)/10),dead:!win});else{NET.pres.st="end";NET.nr.presence({st:"end",hp:Math.max(0,Math.round(G.hp*10)/10),dead:!win}).catch(()=>{})}}
  const total=G.okBlanks+G.missBlanks,acc=total?Math.round(G.okBlanks/total*100):0;
  const g=G;
  app.innerHTML=`<div class="res">
   <div class="wl ${win?"w":"l"}">${win?"WIN":"LOSE"}</div><div class="rwd">🪙 +${rw}コイン</div>
   <div style="color:var(--mute);font-weight:800;margin-bottom:6px">vs ${esc(g.oppName)}${why?` ・ ${why}`:""}</div>
   ${g.cpuWho!=null&&(CPUC[g.cpuGr]||CPU2)[g.cpuWho]?`<div class="cpuline">${castFace((CPUC[g.cpuGr]||CPU2)[g.cpuWho].who,win?({pon:"naki",robo:"error",luna:"tere",niya:"gyakugire",gou:"kanrui"})[(CPUC[g.cpuGr]||CPU2)[g.cpuWho].who]:({pon:"takuramu",robo:"doya",luna:"jito",niya:"www",gou:"katsu"})[(CPUC[g.cpuGr]||CPU2)[g.cpuWho].who],"sm")}<div class="rdbb">${win?(CPUC[g.cpuGr]||CPU2)[g.cpuWho].win:(CPUC[g.cpuGr]||CPU2)[g.cpuWho].lose}</div></div>`:""}
   ${g.rankRes?rankResHTML(g.rankRes):""}
   <div class="stats">
    <div class="st"><span>与えたダメージ</span><b>${g.dealt||0}</b></div><div class="st"><span>生き残った時間</span><b>${fmtT(g.elapsed)}</b></div>
    <div class="st"><span>最大連鎖</span><b>${g.maxStreak}</b></div><div class="st"><span>正答率(欄)</span><b>${acc}%</b></div>
    <div class="st"><span>解いた問題</span><b>${Math.max(0,g.qi-(P&&!P.locked?1:0))}題</b></div><div class="st"><span>到達</span><b style="font-size:15px">${PHASE[g.phase]}</b></div>
   </div>
   <button class="big" id="again" style="margin-bottom:10px">${g.ranked?"🏆 次のランクマッチ":g.mode==="cpu"?"🔁 もう一回":"🔁 ロビーに戻って再戦"}</button>
   <button class="big sec" id="home">対戦メニューへ</button></div>`;
  $("#again").onclick=()=>{if(g.ranked)rankQueue(g.ranked.gr);else if(g.mode==="cpu")startCpuBattle(g.lv);else backToLobby()};
  if(g.tut)setTimeout(()=>tutAfterBattle(win),1400);
  $("#home").onclick=()=>{G=null;vsMenu()};
  window.scrollTo(0,0);
}

/* ================= オンライン対戦 =================
   bc=true(Supabase): presence は {nm,st,rd,ra,gid,ff} だけ、対戦中の状態は broadcast。
   bc=false(roomのみ): 従来どおり presence に全部のせる。 */
const NET={nr:null,code:"",name:"",opp:null,unsub:null,munsub:null,pres:{},screen:"",bc:false,gs:{},msgAt:0,missAt:0};
function leaveNet(){
  if(G&&G.mode==="online"&&!G.ended){G.ended=true;try{stopTimer();bgmStop();bfxPinch(false)}catch(e){}document.querySelectorAll(".bvs").forEach(x=>x.remove())}
  if(NET.nr){try{NET.unsub&&NET.unsub()}catch(e){}try{NET.munsub&&NET.munsub()}catch(e){}NET.nr.leave().catch(()=>{});}
  NET.nr=null;NET.opp=null;NET.unsub=null;NET.munsub=null;NET.screen="";NET.missAt=0;if(NET.tk){clearInterval(NET.tk);NET.tk=null}
}
function setPres(patch){Object.assign(NET.pres,patch);if(NET.nr)NET.nr.presence(patch).catch(()=>{})}
function netGame(patch){
  if(!NET.nr)return;
  if(NET.bc){NET.gs=Object.assign({},NET.gs,patch);NET.nr.send(NET.gs)}else setPres(patch);
}
/* ===== オンラインのエラー表示 ===== */
const NERR={
  E01:["インターネットにつながっていません","Wi-Fiやモバイル通信がオフ、または電波が弱いみたい。","通信をオンにしてから入り直してね。"],
  E02:["オンライン対戦が設定されていません","このindex.htmlにサーバー(Supabase)のURLやキーが入っていません。","公開版のindex.htmlを使っているか確認してね。"],
  E03:["通信用のプログラムが読み込めませんでした","広告ブロッカー・学校/会社のネットワーク・通信制限で、supabase-jsの読み込みが止められているかも。","ページを再読み込みするか、別の回線(モバイル通信など)でためしてね。"],
  E04:["サーバーに入室を断られました","サーバー側の設定(Realtime)やキーが正しくない、または接続数が上限に達しています。","少し待ってもう一度。何度も出るなら管理者に連絡してね。"],
  E05:["サーバーの応答がありません","通信が遅いか、途中でブロックされています。","電波のよい場所で入り直してね。"],
  E06:["接続が切れました","サーバーとの接続が閉じられました。","もう一度入り直してね。"],
  E10:["相手が見つかりません","この部屋にはまだあなたしかいません。","相手と部屋コードが同じか確認してね(大文字・小文字も)。"],
  E11:["部屋が満員です","この部屋にはすでに2人以上います。いちばん早く入った人と対戦します。","別の部屋コードにするとスムーズだよ。"],
  E12:["相手のアプリが古いバージョンです","バージョンがちがうと対戦の通信ができません。","2人ともページを再読み込み(スマホならタブを閉じて開き直す)してから入り直してね。"],
  E13:["開始の合図が届きません","2人とも準備OKなのに、合図が相手に届いていないみたい。","一度「準備OKを取り消す」→もう一度押してね。直らなければ入り直してね。"],
  E20:["通信が不安定です(再接続中…)","サーバーとの接続が切れたので、自動で入り直しています。","そのまま少し待ってね。"],
  E21:["通信が切れたため対戦を中断しました","20秒以上サーバーにつながりませんでした。この対戦は勝敗に数えません。","電波のよい場所で、もう一度入り直してね。"],
  E22:["相手からの通信が止まっています","相手の電波が悪いか、アプリを閉じたかも。","10秒たっても戻らなければ、相手の退出として扱います。"],
};
function netErrHTML(code,extra){const e=NERR[code]||["エラーが発生しました","",""];
  return`<div class="nerr"><div class="net">⚠️ ${e[0]} <small class="mono">${code}</small></div>${e[1]?`<div>${e[1]}</div>`:""}${e[2]?`<div class="nfix">→ ${e[2]}</div>`:""}${extra?`<div class="ndet mono">${esc(String(extra)).slice(0,160)}</div>`:""}</div>`}
function joinErrCode(e){const c=e&&e.code||"";if(!navigator.onLine)return"E01";if(c==="CHANNEL_ERROR")return"E04";if(c==="TIMED_OUT"||c==="timeout")return"E05";if(c==="CLOSED")return"E06";return"E05"}
function lobbyFail(code,extra){const ls=app.querySelector(".lobby .ls");if(!ls)return;
  ls.innerHTML=netErrHTML(code,extra)+`<button class="big" id="retry" style="margin-top:12px">もう一度つなぐ</button><button class="big sec" id="tocpu" style="margin-top:8px">CPU対戦で遊ぶ</button>`;
  $("#retry").onclick=()=>lobby(NET.code,NET.name);$("#tocpu").onclick=()=>{leaveNet();vsMenu()}}
function netTick(){
  if(!NET.nr){return}
  const t=Date.now(),nr=NET.nr;
  if(NET.screen==="lobby"&&NET.ranked&&NET.opp&&(NET.opp.presence.v||0)===NETV){
    if(!NET.pres.rd)setPres({rd:true,ra:Date.now()});
    else if(NET.opp.presence.rd&&NET.bothRdAt&&t-NET.bothRdAt>3000&&!NET.rsent){NET.rsent=1;setPres({rd:true,ra:NET.pres.ra})}  /* 合図が届かないときは送り直す */
    checkStart();if(NET.screen!=="lobby")return}
  if(NET.screen==="lobby"&&NET.ranked&&(t-NET.joinAt>12000&&!NET.opp||NET.opp&&(NET.opp.presence.v||0)!==NETV&&t-NET.joinAt>5000)){const k=NET.ranked;leaveNet();rankQueue(k.gr,{t0:k.t0});return}
  if(NET.screen==="lobby"){
    let w="";
    if(nr.ok===false&&nr.downAt){w=t-nr.downAt>15000?netErrHTML("E21").replace("対戦を中断しました","部屋から切断されました").replace("この対戦は勝敗に数えません。",""):netErrHTML("E20")}
    else if(!navigator.onLine)w=netErrHTML("E01");
    else if(!NET.opp&&t-NET.joinAt>30000)w=netErrHTML("E10");
    else if(NET.nOthers>1)w=netErrHTML("E11");
    else if(NET.pres.rd&&NET.opp&&NET.opp.presence.rd&&NET.bothRdAt&&t-NET.bothRdAt>6000)w=netErrHTML("E13");
    if(NET.opp&&NET.pres.rd&&NET.opp.presence.rd){if(!NET.bothRdAt)NET.bothRdAt=t}else NET.bothRdAt=0;
    const box=app.querySelector("#netw");if(box&&box.dataset.h!==w){box.dataset.h=w;box.innerHTML=w}
  }
}
async function lobby(code,name,rk){
  stopCpu();leaveNet();rkLeave();
  NET.code=code;NET.name=name;NET.ranked=rk||null;
  app.innerHTML=`<div class="title"><button class="back" id="bk">← もどる</button><div class="lobby"><div class="lc">${rk?`🏆 ランクマッチ ${grL(rk.gr)}`:`部屋 <b class="mono">${esc(code)}</b>`}</div><div class="ls">接続中…</div></div></div>`;
  $("#bk").onclick=()=>{leaveNet();vsMenu()};
  if(!ROOM){await new Promise(r=>setTimeout(r,1500))}
  if(!navigator.onLine){lobbyFail("E01");return}
  if(!ROOM){lobbyFail(!SB_URL||!SB_KEY?"E02":!window.supabase?"E03":"E05");return}
  try{NET.nr=await ROOM.join("bb-"+code)}catch(e){
    if(NET.code!==code)return;if(rk){rankQueue(rk.gr,{t0:rk.t0});return}lobbyFail(joinErrCode(e),[e&&e.code,e&&e.msg].filter(Boolean).join(" / "));return}
  NET.joinAt=Date.now();NET.bothRdAt=0;NET.nOthers=0;NET.rsent=0;
  if(NET.tk)clearInterval(NET.tk);NET.tk=setInterval(netTick,1000);
  NET.bc=typeof NET.nr.send==="function"&&typeof NET.nr.onMsg==="function";
  NET.pres=NET.bc?{v:NETV,nm:name,st:"lobby",rd:false,ra:0,gid:0,ff:0,av:REC.av||"",bs:rk?rk.gr+".all":bsetKey(bset()),...(rk?{rk:{r:rankOf(rk.gr).r,pt:rankOf(rk.gr).pt}}:{})}
                 :{v:NETV,nm:name,st:"lobby",rd:false,ra:0,gid:0,hp:HP0,dead:false,at:[],bl:[],sk:0,ff:0,av:REC.av||"",bs:rk?rk.gr+".all":bsetKey(bset()),...(rk?{rk:{r:rankOf(rk.gr).r,pt:rankOf(rk.gr).pt}}:{})};
  NET.nr.presence(NET.pres).catch(()=>{});
  NET.unsub=NET.nr.onPeers(ch=>netPeers(ch.peers));
  if(NET.bc)NET.munsub=NET.nr.onMsg(netMsg);
  NET.screen="lobby";renderLobby();
}
function renderLobby(){
  if(NET.screen!=="lobby")return;
  const o=NET.opp,op=o&&o.presence||{};
  const me=NET.pres;
  app.innerHTML=`<div class="title"><button class="back" id="bk">← もどる</button>
   <div class="lobby">
    <div class="lc">${NET.ranked?`🏆 ランクマッチ ${grL(NET.ranked.gr)} ・ マッチング成立!`:`部屋 <b class="mono">${esc(NET.code)}</b>`}</div>
    <div class="pl"><div class="pc ${me.rd?"rd":""}"><img class="pav" src="${myAv()}" alt=""><b>${esc(me.nm)}</b><small>あなた</small><span>${me.rd?"準備OK":"待機中"}</span></div>
     <div class="vsx">VS</div>
     <div class="pc ${op.rd?"rd":""}">${o?`<img class="pav" src="${avSrc(op.av)}" alt=""><b>${esc(op.nm||"?")}</b><small>${NET.ranked&&op.rk?rkBadge(+op.rk.pt||0,"sm"):"相手"}</small><span>${op.st==="play"?"対戦中…":op.rd?"準備OK":"待機中"}</span>`:`<b>…</b><small>相手を待っています</small><span>同じ部屋コードで入室してもらってね</span>`}</div></div>
    <button class="big ${me.rd?"sec":""}" id="rdy" ${o?"":"disabled"}>${me.rd?"準備OKを取り消す":"準備OK!"}</button>
    <div class="ls" style="margin-top:12px">2人とも「準備OK」で対戦スタート ・ <b>${bsLabel(o?roomBs():me.bs)}</b></div>
    ${o&&(op.v||0)!==NETV?netErrHTML("E12"):o&&(op.bs||"1.all")!==(me.bs||"1.all")?`<div class="ls">設定がちがうので、先に準備OKした人の「${bsLabel(roomBs())}」で対戦するよ</div>`:""}
    <div id="netw" data-h=""></div>
   </div></div>`;
  $("#bk").onclick=()=>{leaveNet();vsMenu()};
  $("#rdy").onclick=()=>{setPres(me.rd?{rd:false}:{rd:true,ra:Date.now()});renderLobby();checkStart()};
  if(NET.ranked){const r=$("#rdy");if(r)r.style.display="none";
    if(o&&!me.rd&&(op.v||0)===NETV){setPres({rd:true,ra:Date.now()});setTimeout(()=>{renderLobby();checkStart()},0)}}
}
function netPeers(peers){
  if(!NET.nr)return;
  const others=peers.filter(p=>!p.sameTab&&p.presence&&typeof p.presence.nm==="string").sort((a,b)=>a.peer<b.peer?-1:1);NET.nOthers=others.length;
  const prev=NET.opp;
  NET.opp=others.find(p=>prev&&p.peer===prev.peer)||others[0]||null;
  if(NET.screen==="lobby"){renderLobby();checkStart();return}
  if(G&&G.mode==="online"&&!G.ended){
    const o=NET.opp;
    if(!o){if(!NET.missAt)NET.missAt=Date.now();return}
    NET.missAt=0;
    const op=o.presence;
    if(op.ff&&op.ff===G.gid){endBattle(true,"相手が降参した");return}
    if(!NET.bc)netApply(op);
  }
}
function netMsg(p){
  if(!G||G.mode!=="online"||G.ended||!p)return;
  if(p.gid!==G.gid)return;
  NET.msgAt=Date.now();NET.missAt=0;
  netApply(p);
}
function netApply(op){
  if(op.ff&&op.ff===G.gid){endBattle(true,"相手が降参した");return}
  if(op.gid!==G.gid)return;
  if(typeof op.hp==="number")G.oppPub={hp:op.hp,at:now()};if(typeof op.pd==="number")G.oppPend=op.pd;
  if(op.dead){endBattle(true,"相手の体力が0になった");return}
  const nsk=Number(op.sk)||0;if(nsk>(G.oppStreak||0))oppChainFx((G.oppStreak||0)+1,nsk);G.oppStreak=nsk;
  (Array.isArray(op.at)?op.at:[]).forEach(a=>{if(a&&typeof a.id==="string"&&!G.seen.has(a.id)){G.seen.add(a.id);receiveAttack(a.t,a.id,a.n)}});
  const mine=new Set(G.myAtks.map(a=>a.id));
  (Array.isArray(op.bl)?op.bl:[]).forEach(id=>{if(mine.has(id)&&!G.seenBl.has(id)){G.seenBl.add(id);banner("相手の🛡️内部統制にブロックされた…","info")}});
  paintHP();
}
/* 退出判定:自分の接続が生きていて、相手が部屋から消えたまま10秒、かつ相手からの通信も10秒ない時だけ */
function netWatch(){
  if(!G||G.mode!=="online"||G.ended||!NET.nr)return;
  const t=Date.now();
  if(NET.nr.ok===false){NET.missAt=0;const d=NET.nr.downAt?t-NET.nr.downAt:0;
    if(d>20000){netFatal("E21");return}
    if(d>2000&&!G.nwarn){G.nwarn=1;banner("📡 通信が切れた…再接続中(E20)","info")}return}
  if(G.nwarn){G.nwarn=0;banner("📡 再接続できた!","info")}
  if(!navigator.onLine&&!G.offw){G.offw=1;banner("📡 インターネットにつながっていません(E01)","info")}else if(navigator.onLine)G.offw=0;
  const quiet=t-(NET.msgAt||t);
  if(NET.opp&&G.running&&quiet>6000&&!G.qwarn){G.qwarn=1;banner("⏳ 相手からの通信が止まっています(E22)","info")}
  if(quiet<3000)G.qwarn=0;
  if(NET.opp||!NET.missAt)return;
  if(t-NET.missAt>=10000&&t-(NET.msgAt||0)>=10000)endBattle(true,"相手が退出した");
}
function netFatal(code){
  if(!G||G.ended)return;G.ended=true;stopTimer();bgmStop();try{pause()}catch(e){}
  document.querySelectorAll(".fb,.banner").forEach(x=>x.remove());
  app.innerHTML=`<div class="title"><div class="lobby">${netErrHTML(code)}<button class="big" id="retry" style="margin-top:14px">部屋に入り直す</button><button class="big sec" id="home2" style="margin-top:8px">もどる</button></div></div>`;
  $("#retry").onclick=()=>{G=null;lobby(NET.code,NET.name)};$("#home2").onclick=()=>{G=null;leaveNet();vsMenu()};
}
function bsLabel(k){if(!k)return"全商1級・全部";const [g,s]=k.split(".");return`${grL(g)}・${{all:"全部",com:"商業",ind:"工業"}[s]||"全部"}`}
const NETV=5;
/* 級・範囲がちがうときは、先に「準備OK」した人の設定に合わせる(同時なら文字順) */
function roomBs(){const o=NET.opp,op=o&&o.presence||{},me=NET.pres;const a=me.bs||"1.all",b=op.bs||"1.all";if(a===b)return a;
  const ra=me.rd?Number(me.ra)||0:Infinity,rb=op.rd?Number(op.ra)||0:Infinity;if(ra!==rb)return ra<rb?a:b;return a<b?a:b}
function checkStart(){
  const o=NET.opp;if(!o||NET.screen!=="lobby")return;
  const op=o.presence,me=NET.pres;
  if((op.v||0)!==NETV)return;
  const bs=roomBs();
  const gid0=Math.max(Number(me.ra)||0,Number(op.ra)||0);
  /* 相手が先に始めた(準備OK→対戦中が同時に届いた)場合も一緒に始める */
  if(me.rd&&me.st==="lobby"&&((op.rd&&op.st==="lobby")||(op.st==="play"&&op.gid===gid0&&gid0>0))){
    const gid=gid0;
    NET.screen="play";NET.missAt=0;NET.msgAt=Date.now()+4000;
    if(NET.bc){setPres({st:"play",rd:false,gid,ff:0});NET.gs={gid,hp:HP0,dead:false,at:[],bl:[],sk:0}}
    else setPres({st:"play",rd:false,gid,hp:HP0,dead:false,at:[],bl:[],sk:0,ff:0});
    startBattle("online",{seed:NET.code+":"+gid+"#"+bs,gid,myName:me.nm,oppName:op.nm||"相手"});
    if(NET.ranked&&G)G.ranked={gr:NET.ranked.gr,oppR:+(op.rk&&op.rk.r)||rankOf(NET.ranked.gr).r,cpu:false};
  }
}
function netPub(){
  if(!G||G.mode!=="online")return;
  G.lastPub=now();
  if(!NET.bc)setPres({st:G.ended?"end":"play"});
  netGame({gid:G.gid,hp:Math.max(0,Math.round(G.hp*10)/10),dead:G.hp<=0,at:G.myAtks.slice(-12),bl:G.blocked.slice(-8),sk:G.streak,pd:incSum(G.inc)});
}
function netForfeit(){if(NET.nr&&G){if(NET.bc)netGame({gid:G.gid,ff:G.gid});setPres({st:"lobby",rd:false,ff:G.gid});NET.screen="";const nr=NET.nr;NET.nr=null;
  try{NET.unsub&&NET.unsub()}catch(e){}try{NET.munsub&&NET.munsub()}catch(e){}NET.opp=null;NET.unsub=null;NET.munsub=null;
  setTimeout(()=>nr.leave().catch(()=>{}),700)}}
function backToLobby(){G=null;setPres({st:"lobby",rd:false,ff:0});NET.screen="lobby";renderLobby()}

titleScreen();
cloudInit().then(()=>{if(ONTITLE)titleCloud();else if(CLOUD.user)navTo(NAV);else cloudRefreshUI()});


/* ===== PWA:オフライン対応とアップデート通知 ===== */
function swInit(){
  if(!("serviceWorker" in navigator)||(location.protocol!=="https:"&&location.hostname!=="localhost"))return;
  let reloading=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reloading)return;reloading=true;location.reload()});
  navigator.serviceWorker.register("sw.js").then(reg=>{
    const ask=w=>{if(!w||!navigator.serviceWorker.controller||document.querySelector("#updbar"))return;
      const b=document.createElement("div");b.id="updbar";b.innerHTML=`<span>🔄 新しいバージョンがあります</span><button>更新する</button>`;
      b.querySelector("button").onclick=()=>{b.remove();w.postMessage("skip")};document.body.appendChild(b)};
    if(reg.waiting)ask(reg.waiting);
    reg.addEventListener("updatefound",()=>{const w=reg.installing;if(w)w.addEventListener("statechange",()=>{if(w.state==="installed")ask(w)})});
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")reg.update().catch(()=>{})});
  }).catch(()=>{});
}
swInit();
