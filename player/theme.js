export const theme=`
:host{
 --mint:#7af7c0;--line:#c8dfff38;--glass:#c6ddff0c;--paper:#f3f7ff;
 display:block;color-scheme:dark;color:var(--paper);
 background:radial-gradient(ellipse at 8% 12%,#39448088,transparent 53%),
 radial-gradient(ellipse at 95% 93%,#05617670,transparent 53%),linear-gradient(120deg,#152344,#09172d 70%);
}
main{height:100%;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
header,footer{background:#0e1c331c;border-color:var(--line);backdrop-filter:blur(15px)}
header{padding:9px 1.5%;gap:7px}
header #mark{width:31px;display:block}
header small,.meter,#bar,#parts,#tick,#vocal,#guitar,button,select,header button,header select,textarea,input{color:var(--paper)}
button,select,header button,header select,#delay,.speedGroup,textarea,#custom{background:var(--glass);border:1px solid var(--line)}
button,select{transition:background .16s;touch-action:manipulation}
button:hover,select:hover,button:active{background:#a5d8ff23}
select option{background:#192849;color:white}
#speed,#parts,#more,#full,#minus,#plus,#tick,#guitar,#vocal,.skip,#replay{background:transparent;border:0}
#parts{font-size:17px}#bar{white-space:nowrap}
#tune,#history,#sections,#load,#live,#readout,#stats,#upNext,button[aria-pressed=true]{background:#74e6c018;color:var(--mint);border-color:#85efc956}
#record,#finish,#errors button,#detail button.bad{background:#fa65851c;border:1px solid #ff90ab61;color:#ffacbc}
#record:before{background:#ff92a6}
#micError,#erase,#exitLoop{color:#ffa0af}
#play,#play:hover,button.primary,#sections[aria-pressed=true]{background:var(--mint);color:#082337;box-shadow:none}
#play{box-shadow:0 0 22px #68ffd627}
#play:active{transform:scale(.96)}
#tick:before,#guitar:before,#vocal:before{background:radial-gradient(circle at 10px 50%,white 7px,transparent 8px),#606e87}
#tick[aria-pressed=true]:before,#guitar[aria-pressed=true]:before,#vocal[aria-pressed=true]:before{background:radial-gradient(circle at 24px 50%,white 7px,transparent 8px),#26c990}
input{accent-color:var(--mint)}
footer{padding:8px 2%;gap:6px}
dialog,#load{background:#132541f7;color:var(--paper);border:1px solid var(--line);box-shadow:0 18px 60px #0004}
dialog::backdrop{background:#060e226e;backdrop-filter:blur(7px)}
#guide strong,#audioState,#countdown strong,#pitchLive,#pitchSummary,.tools a{color:var(--mint)}
small,.hint,.edges,.practice p,.practice small,#takeMeta,#spotTitle,#position,#hz,.muted{color:#bdcfe5}
.cutoffs b{background:var(--glass)}
.cutoffs b:nth-child(1){color:#ffdc8d}.cutoffs b:nth-child(2){color:#77e7ff}.cutoffs b:nth-child(3){color:white}.cutoffs b:nth-child(4){color:#ff8598}
.field,.rateRow{border-color:var(--line)}
#strip button.selected,#detail button.selected{background:#416188;color:white}
#reward{background:#123c47ed;color:var(--mint);top:34%}
#comboLive.hit{color:#ffda8c}
#live{color:#e7efff}
@media(min-width:950px){#bar{display:block}}
@media(max-width:1150px){header{gap:4px;padding:7px 1%}header button,header select,#record,#history{padding:7px 5px}h1{font-size:20px}}
@media(max-width:930px){header{gap:3px}header #mark{width:24px}header button,header select,#record,#history,#sections,#tune,#delay,#speed,#parts{font-size:13px;padding:6px 4px}}
@media(max-height:610px){header,footer{padding-block:4px}#play{height:40px;width:40px}section{min-height:240px}main{min-height:400px}footer{gap:1px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
#simulate{white-space:nowrap;color:#a9f9dc;border:1px solid #80e8cc50;font-size:14px}
#simulate[aria-pressed=true]{background:var(--mint);color:#102b35}
#simBar{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:6px 1%;font-size:13px;border-bottom:1px solid var(--line);background:#07162766}
#simBar button{padding:6px 10px;border-radius:9px}
#simBar button[aria-pressed=true]{border-color:currentColor;background:#ecf5ff15}
#simBar label{display:flex;align-items:center;gap:4px;cursor:pointer}
#simSlow{min-width:0;width:16px;height:16px}
#simLabel{font-size:16px;font-weight:750;min-width:88px;text-align:center}
#simLabel.hit{animation:hit .24s ease-out}
#simCount{font-size:17px;font-variant-numeric:tabular-nums}
#endSim{color:var(--mint)}
@media(max-width:1240px){header small:first-of-type{display:none}header{gap:4px}#simulate{padding:7px 5px;font-size:13px}}
@media(max-width:950px){#simBar small{display:none}#simBar{gap:5px}#simBar button{padding:5px}}
#countdown{position:fixed;inset:0;margin:auto;width:100%;height:100%;max-width:none;max-height:none;padding:0;border:none;border-radius:0;background:transparent;box-shadow:none;overflow:hidden;color:#fff}
#countdown::backdrop{background:rgba(3,8,26,var(--shade,.55));backdrop-filter:blur(var(--soft,10px));-webkit-backdrop-filter:blur(var(--soft,10px))}
.countRail{position:absolute;top:50%;left:0;right:0;display:flex;align-items:center;transform:translateY(-50%)}
.countRail:before,.countRail:after{content:"";flex:1;height:1px;background:#ffffff85}
#countdown #digit{font:350 clamp(46px,10vmin,92px)/1.15 ui-rounded,system-ui,sans-serif;color:white;font-variant-numeric:tabular-nums;min-width:2.1em;line-height:1.55;background:radial-gradient(ellipse,#0a1735 12%,#0a1735ed 43%,transparent 72%);text-shadow:0 1px 24px #08102f}
.countActions{position:absolute;left:0;right:0;bottom:max(7%,env(safe-area-inset-bottom));display:flex;justify-content:center;gap:18px}
.countActions button{color:#ecf3ff;font-size:14px;font-weight:500;background:#0c183ab0;min-width:96px;padding:11px 14px}
#skip{color:var(--mint)}
header{flex-wrap:nowrap;justify-content:flex-start;gap:8px}
header .grow{display:block;flex:1}
#partLabel{font-size:14px;color:#bbcee4;white-space:nowrap}
#partLabel:before{content:'/';margin-right:8px;color:#8498b4}
header #record,header #sections{white-space:nowrap;font-size:14px;padding:8px 12px;min-height:36px}
.countChoice{display:flex;align-items:center;justify-content:space-between;margin-top:12px}
main{min-height:0}
section{min-height:0;min-width:0}
header,footer{flex-shrink:0}
@media(max-width:600px){
 header{gap:6px;padding:10px 12px}
 header h1{font-size:19px}
 header #record,header #sections{font-size:13px;padding:7px 9px;min-height:38px}
 #partLabel{font-size:12px}
 #partLabel:before{margin-right:5px}
 footer{padding:6px 12px 8px;gap:4px}
 .transport{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center}
 .transport>div:nth-child(2){grid-column:1/-1;grid-row:1;gap:10px;justify-content:center}
 .transport>div:first-child{gap:6px;flex-wrap:wrap}
 .transport .end{flex-wrap:wrap;max-width:124px}
 #tick,#guitar,#vocal{font-size:12px;gap:2px;padding:2px 0;min-height:36px}
 #play{width:52px;height:52px}
 #replay,.skip{min-width:40px;min-height:40px}
 #loop,#exitLoop{font-size:12px;padding:7px}
 #live{justify-content:center;gap:6px 10px}
 .rateRow{grid-template-columns:48px 32px minmax(40px,1fr) 32px 51px;gap:4px;font-size:13px}
 #speedPanel .tools button{font-size:13px;padding:10px}
 .practice{max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 16px)}
}
@media(max-width:365px){#partLabel{display:none}header #record,header #sections{padding-inline:7px}.transport>div:first-child{gap:2px}}
@media(orientation:landscape) and (max-height:500px){
 header{padding:3px 1.5%}
 header #record,header #sections{padding:4px 10px;min-height:32px}
 footer{padding:2px 1.5%}
 .transport{display:flex;justify-content:space-between;flex-direction:row}
 .transport>div:nth-child(2){order:0}
 .transport>div{gap:2px}
 #play{height:36px;width:36px}
 #timebar{height:22px}
 .row{font-size:12px}
 #live{min-height:30px;gap:4px}
}
`
