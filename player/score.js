import verse from './lyrics.js'

// 天韵吉他《成都》6/8，变调夹二品。每格为八分音符，弦号从细到粗。
export const forms={C:'x32010',Am:'x02210',Em:'022000',G:'320003',C7:'x32310',Fmaj7:'xx3210',F:'133211',Dm:'xx0231',Dm7:'xx0211'}
const intro='C Am Fmaj7 C C Am Fmaj7 C C'
const main='C Em F G C Em F G Em Am F/G C'
const chorus='C Am F/G C C Am F/G C F/G C F/G C Dm Dm Dm G G'
// 1 房为第 22–26 小节。反复回第 10 小节，第二次直入 Em。
const bars=[intro,main,'Em Am F/G C C',main,'Em F/G C C7',chorus,chorus,intro].join(' ').split(' ')
export const barCount=bars.length, slots=barCount*6
export const starts=[0,53,155,251,353,456,slots]
export const fx={}, printed=new Set(), ties=new Set()
const notes=[],chords=[],lyrics=[]
function pick(ch,string){
 const fret=forms[ch][6-string]
 if(fret==='x')throw Error('无效弦位 '+ch+string)
 return [string-1,Number(fret)]
}
// 一位为和弦内的弦号，二位为弦号与指定品位，+ 表示同时发声。
// 每项为 [格, 弦位, 至下一音的技法或本格奏法]。
const opening=[[0,'5+13'],[1,'3'],[2,'2'],[3,'13'],[4,'10'],[5,'13']]
const am=[[0,'50+13'],[1,'15'],[2,'15']]
const major7=[[0,'4+2'],[1,'30','H'],[1.5,'32'],[2,'2'],[3,'23'],[4,'10'],[5,'23']]
const turn=[[3,'13','P'],[4,'10'],[5,'21','H'],[5.5,'23']]
const special={
 1:opening,2:[...am,[3,'23','H'],[4,'25'],[5,'23']],
 3:major7,4:[[0,'5+1'],[1,'3'],[2,'2'],[3,'23','P'],[4,'21'],[5,'3']],
 5:opening,6:[...am,[3,'23','H'],[3.5,'25'],[4,'23','H'],[4.5,'25','P'],[5,'23']],
 7:major7,8:[[0,'5+2'],[1,'4'],[2,'3'],...turn],
 9:[[0,'5+21'],[3,'3']],
 25:[[0,'5'],[1,'3'],[2,'2'],...turn],
 26:[[0,'21'],[3,'','拍']],
 42:[[0,'5+3'],[1,'4'],[2,'3'],[3,'1'],[4,'2'],[5,'3']],
 58:[[0,'6'],[1,'3'],[2,'2'],[3,'15'],[4,'13'],[5,'10']],
 59:Array.from({length:6},(_,i)=>[i,'5+4+3+2+1','琶']),
 85:[[0,'5+21'],[3,'5']]
}
for(const [index,chord] of bars.entries()){
 const bar=index+1,base=index*6
 const source=bar>=77&&bar<=84?bar-76:bar>=60&&bar<=76?bar-17:bar
 const [a,b]=chord.split('/')
 chords.push([base,a])
 if(b)chords.push([base+3,b])
 const strings=b?'632632':({C:'532123',Am:'532123',F:'632123',Em:'632123',G:'632123',Dm:'432123'})[a]
 const row=special[source]??Array.from(strings,(s,i)=>[i,s])
 for(const [offset,pattern,tech] of row){
  const t=base+offset,ch=offset>=3&&b?b:a
  const group=pattern?pattern.split('+').map(code=>{
   if(code.length===1)return pick(ch,+code)
   const j=Number(code[0])-1
   printed.add(t*6+j)
   return [j,Number(code.slice(1))]
  }):[]
  notes.push([t,group])
  if(tech)fx[t]=tech
 }
 if(bar===85)ties.add(base)
 const words=bar===59?'5和':verse[source-9]
 if(words)for(const token of words.split(' '))lyrics.push([base+Number(token.slice(0,-1)),token.slice(-1)])
}
export default [notes,chords,lyrics]
