export const markup = `<main><header><svg id="mark" viewBox="0 0 48 48" aria-label="拨片"><mask id="stringsCut"><rect width="48" height="48" fill="white"/><path d="M22 13L15 29M29 9L18 36M33 16L26 32" stroke="black" stroke-width="2.6" stroke-linecap="round"/></mask><path mask="url(#stringsCut)" fill="#78f5c1" d="M24 2C35 2 45 8 43 19S29 46 24 46S7 30 5 19S13 2 24 2Z"/></svg><h1>成都</h1><span id="partLabel"></span><div class="grow"></div><button id="sections">速度设置</button><button id="record" disabled>录音评分</button></header>
<dialog class="practice" id="speedPanel">
<div class="cap"><h2>速度设置</h2><button id="cancelRates" aria-label="关闭">×</button></div>
<p>左右滑动调速，点 − / + 微调 0.01 倍。音高保持不变。</p>
<select id="rateMode" aria-label="速度模式"><option value="all">全曲统一速度</option><option value="parts">分段独立速度</option></select>
<div id="speedRows"></div>
<label class="countChoice">播放前倒计时<select id="delay" aria-label="播放前倒计时"><option value="0">倒计时关</option><option value="5">倒计时 5 秒</option><option value="10">倒计时 10 秒</option></select></label>
<div class="tools"><button id="resetRates">全部恢复 1.00×</button><button class="primary" id="applyRates">应用速度</button></div>
</dialog>
<div id="live" hidden>
 <div class="meterIn"><i></i>录音中 <meter id="level" min="0" max="1" value="0"></meter></div>
 <div id="judgement">准备</div><small id="offset"></small><span id="pitchLive"></span>
 <div><b id="comboLive">0</b> COMBO</div><div><b id="pointsLive">0</b> 分</div>
 <button id="finish">结束</button>
</div>
<dialog id="studio" class="practice">
 <div class="cap"><h2>录音跟弹</h2><button id="leaveStudio" aria-label="关闭">×</button></div>
 <button hidden id="history">上次录音复盘</button><p id="scope"></p><label id="startOption" hidden><input type="checkbox" id="fromCurrent"> 改从当前小节开始</label>
 <p>请戴耳机，避免伴奏被误计。按节奏和单音音准评分，变调夹夹二品。明确错音记 MISS，音高不确定、多弦和特殊技法只评节奏。</p>
 <div class="cutoffs"><b>PERFECT<br>≤ 45 ms</b><b>GREAT<br>≤ 90 ms</b><b>GOOD<br>≤ 140 ms</b><b>MISS<br>未命中</b></div>
 <label class="cal">输入延迟补偿 <output id="lagText">0 ms</output><input id="lag" type="range" min="-150" max="400" value="0" step="5"></label>
 <small>若跟拍稳定却总显示 LATE，可按偏差增加补偿。录音时点击「结束」可提前结算。</small>
 <p>只在本机浏览器保留最近一次录音，可在复盘页下载或删除。新录音会替换上一次。</p>
 <p id="micError" role="alert"></p><button class="primary wide" id="goRecord">允许麦克风并开始</button>
</dialog>
<dialog id="review" class="practice">
 <div class="cap"><h2 id="reportTitle">录音复盘</h2><button id="closeReview" aria-label="关闭">×</button></div>
 <div id="takeMeta"></div>
 <div id="stats"></div>
 <div id="breakdown" class="cutoffs"></div>
 <div id="pitchSummary"></div><div id="errors"></div><p id="advice"></p>
 <div class="cap"><strong>我的录音</strong><span id="position"></span></div>
 <audio id="reviewAudio" controls preload="metadata"></audio>
 <div id="strip" aria-label="点击小节回听"></div>
 <div class="cap"><span id="spotTitle"></span><label><input type="checkbox" id="repeatBar"> 循环本小节</label></div>
 <div id="detail"></div>
 <small id="storageNote"></small>
 <div class="tools"><a id="downloadTake" download="成都-跟弹录音.wav">下载录音</a><button id="erase">删除录音</button><button class="primary" id="retryBar">再练本小节</button></div>
</dialog>
<section><span hidden id="upNext"></span><div id="reward"></div><canvas id="score"></canvas></section>
<button id="load" disabled>正在载入录音…</button><footer id="foot"><div class="row"><span id="now"></span><div id="timebar"><input class="grow" id="seek" type="range" min="0" max="510" step=".01" aria-label="练习进度"><div id="markers" hidden><span id="rangeBand"></span><i id="markA"></i><i id="markB"></i></div></div><span id="total"></span></div>
<div class="transport"><div><button id="guitar">吉他</button><button id="vocal">人声</button><button id="tick">节拍器</button></div><div><button id="replay" disabled title="从头重播 (R)">重播</button><button class="skip" id="prev" title="上一小节">|◀</button><button id="play" disabled aria-label="播放或暂停">▶</button><button class="skip" id="next" title="下一小节">▶|</button></div><div class="end"><span class="muted" id="bar"></span><button id="loop" disabled>片段循环</button><button hidden id="exitLoop">退出循环</button></div></div></footer></main>
<dialog id="countdown" aria-label="准备播放"><div class="countRail"><strong id="digit" aria-live="polite"></strong></div><div class="countActions"><button id="abort">取消</button> <button id="skip">立即播放</button></div></dialog>
<dialog id="clip" aria-labelledby="clipTitle">
<div class="head"><h2 id="clipTitle">片段循环</h2><button id="closeClip" aria-label="关闭">×</button></div>
<p class="hint">拖动 A、B 标记，或按小节和八分音符格精确选择。</p>
<div id="track"><div id="band"></div><button class="handle" id="pinA" aria-label="拖动起点">A</button><button class="handle" id="pinB" aria-label="拖动终点">B</button></div>
<div class="edges"><span>0:00</span><span id="length"></span></div>
<div id="fields"></div>
<p class="hint">从 A 开始，弹完 B 所选的格子。每小节有 6 格。</p>
<div class="qty"><label for="repeats">播放遍数</label><select id="repeats"><option value="0">无限循环</option><option value="2">2 遍</option><option value="3">3 遍</option><option value="5">5 遍</option><option value="10">10 遍</option><option value="-1">自定义</option></select><input id="custom" type="number" min="1" max="999" step="1" value="4" inputmode="numeric" aria-label="总遍数" hidden></div>
<p id="summary" role="status"></p><div class="actions"><button id="partLoop">循环当前段落</button><button class="primary" id="beginClip">开始练习</button></div>
</dialog>
<dialog id="dlg"><b id="heading"></b><p>每行依次填写八分音符位置（0 至小于 6）、和弦、歌词、弦号/品位。空项用 -，多个音用逗号分隔，拍弦写「拍」。末尾可加空格和技法 S、H、P、↓、↑ 或 琶。</p><small>例如 0 C - 5/3,2/1　·　只修改和弦名称不会改变示范音</small><textarea id="rows" spellcheck="false"></textarea><p id="error"></p><button id="cancel">取消</button> <button id="reset">恢复本节</button> <button id="save">保存到本机</button></dialog><dialog id="guide"><h2>读懂跟弹符号</h2><p><b style="color:#2263cf">S  滑弦</b>　沿同一根弦滑到目标品，斜线指示方向。</p><p><b style="color:#008863">H  击弦</b>　拨响第一个音，左手击到高品。</p><p><b style="color:#c26a00">P  勾弦</b>　勾离高品，留下低品或空弦。两个弧线连在一起时，只拨第一个音。</p><p><b style="color:#7249ba">↓ ↑  扫弦</b>　直箭头向下从低音弦扫到高音弦，向上反向扫。波浪箭头表示逐弦琶奏，拍弦用 × 纵列。</p><svg viewBox="0 0 426 119" role="img" aria-label="下扫、上扫和琶奏对比" style="display:block;width:100%;background:#f6f8fa;border-radius:12px"><text x="8" y="17" fill="#65748b" font-size="10">1</text><path d="M22 13H410" stroke="#c8d2de"/><text x="8" y="29" fill="#65748b" font-size="10">2</text><path d="M22 25H410" stroke="#c8d2de"/><text x="8" y="41" fill="#65748b" font-size="10">3</text><path d="M22 37H410" stroke="#c8d2de"/><text x="8" y="53" fill="#65748b" font-size="10">4</text><path d="M22 49H410" stroke="#c8d2de"/><text x="8" y="65" fill="#65748b" font-size="10">5</text><path d="M22 61H410" stroke="#c8d2de"/><text x="8" y="77" fill="#65748b" font-size="10">6</text><path d="M22 73H410" stroke="#c8d2de"/><path transform="translate(82 0)" d="M0 73V13m-6 8 6-8 6 8" stroke="#7249ba" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="82" y="102" text-anchor="middle" font-size="13" font-weight="600" fill="#593b96">下扫 · 6 → 1</text><path transform="translate(215 0)" d="M0 13V73m-6 -8 6 8 6 -8" stroke="#7249ba" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="215" y="102" text-anchor="middle" font-size="13" font-weight="600" fill="#593b96">上扫 · 1 → 6</text><path transform="translate(349 0)" d="M0 73q-8 -3 0 -6q8 -3 0 -6q-8 -3 0 -6q8 -3 0 -6q-8 -3 0 -6q8 -3 0 -6q-8 -3 0 -6q8 -3 0 -6q-8 -3 0 -6q8 -3 0 -6m-6 8 6-8 6 8" stroke="#7249ba" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="349" y="102" text-anchor="middle" font-size="13" font-weight="600" fill="#593b96">琶奏 · 逐弦</text></svg><p>点击下方按钮定位到对应小节。点歌词可跳到对应字，按空格播放或暂停。</p><button id="slide">第 2 小节 · 滑弦</button><button id="combo">第 3 小节 · 击弦</button><button id="pull">第 4 小节 · 勾弦</button><button id="brush">第 59 小节 · 琶奏</button><button id="dismiss">关闭</button></dialog><dialog id="prefs"><h3>练习设置</h3><div><strong id="tempo"></strong><button id="normal">恢复原速</button><small>6/8 拍 · 双开还原视频原声。单轨为分离试听，可能有串音。编辑仅改变谱面。</small><button id="mode">节奏谱</button><button id="help">技巧说明</button><button id="edit">编辑小节</button><button id="closePrefs">完成</button></div></dialog>`
export const styles = `
*{box-sizing:border-box}:host{margin:0;font:15px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#172238;background:#fcfcfd}:host,main{height:100dvh;display:flex;flex-direction:column}main{min-height:500px}header,footer,.row,.transport{display:flex;align-items:center;gap:12px}header,footer{background:white;padding:16px 4%;border-bottom:1px solid #e4e7ec}header{flex-wrap:wrap}h1{font-size:23px;margin:0}small,.muted{color:#6b7486;font-size:13px}.grow{flex:1}button,select{font:inherit;font-weight:550;color:inherit;border:1px solid #dce1e9;border-radius:12px;background:white;padding:9px 13px;cursor:pointer}button:hover,select:hover{background:#f2f5f8}button[aria-pressed=true]{background:#e9faed;color:#097539;border-color:#9cdeb2}button:focus-visible{outline:3px solid #ffba45}section{flex:1;min-height:310px;position:relative;margin:0 3%}canvas{width:100%;height:100%;position:absolute;cursor:pointer}footer{border-top:1px solid #e4e7ec;flex-direction:column;gap:15px}.row,.transport{width:100%}.row{font:14px ui-monospace,monospace}input{accent-color:#12ae55;cursor:pointer;min-width:40px}.transport{display:grid;grid-template-columns:1fr auto 1fr}.transport>div{display:flex;gap:9px;align-items:center}.end{justify-content:flex-end}#play{background:#0bb757;border:none;color:white;border-radius:50%;width:58px;height:58px;font-size:22px;box-shadow:0 4px 14px #06b84a33}.skip{font-size:22px;border:none}dialog{border:0;border-radius:20px;padding:28px;width:min(92%,530px);color:inherit}dialog::backdrop{background:#101c3444}textarea{display:block;width:100%;height:190px;padding:10px;font:16px monospace;margin:14px 0}#error{color:#b34705}#parts{border:0;font-size:18px;background:#f4f6f8}#mark{width:40px}#speed{font-variant-numeric:tabular-nums}
@media(max-width:850px){header,footer{padding:10px 2%;gap:6px}button,select,#parts{font-size:13px;padding:8px}#mark{width:29px}h1{font-size:18px}.muted{display:none}.transport>div{gap:3px}#play{width:48px;height:48px}.transport{gap:3px}}@media(max-width:590px){.transport{grid-template-columns:1fr 1fr}.transport>div:nth-child(2){grid-column:1/3;grid-row:1;justify-content:center}header .grow{display:none}header{justify-content:center}}
header{gap:9px}header small{white-space:nowrap}#bpm{font-size:14px}.meter{font-weight:bold;color:#172238}button,select{font-variant-numeric:tabular-nums}#play{padding:0}#play:hover{background:#079545}#score{touch-action:pan-y}#mode[aria-pressed=true]{color:#172238;background:white;border-color:#dce1e9}
@media(max-width:1080px){header{padding:10px 2%;gap:5px}header button,header select{padding:8px 7px}header small{font-size:12px}}
@media(max-width:670px){header{justify-content:center}header .grow{display:none}header small:first-of-type{display:none}}
header{padding:10px 2%;gap:8px}header button,header select{padding:8px 10px}#bar{white-space:nowrap}section{margin:0 2%}#guide p{line-height:1.65}#guide button{margin:3px}#guide strong{color:#075f41}#guide h2{margin:0 0 16px}#guide{max-width:485px}#score{touch-action:pan-y}
@media(max-width:1080px){header small:first-of-type{display:none}header{gap:4px}header button,header select{padding:6px}}@media(max-width:650px){#mark{display:none}.transport>div{gap:2px}.transport button{padding:6px 5px}}
:host{background:white}header{padding:10px 2.1%}header small{font-size:15px;color:#233044}h1{font-size:25px}#parts{font-weight:650;background:white;font-size:19px}header select,header button{border:0;background:white}#full{font-size:24px;padding:3px 6px}.meter,#speed{border-left:1px solid #dadedf;border-radius:0;padding-left:16px}footer{padding:10px 3%;gap:9px}#play{width:54px;height:54px;background:#10b712}input{accent-color:#22ae21}
#tick,#guitar{border:0;background:white;color:#162339;display:flex;align-items:center;gap:8px;padding:5px}
#tick:before,#guitar:before{content:"";display:inline-block;background:radial-gradient(circle at 10px 50%,white 7px,transparent 8px),#bac2cb;width:34px;height:20px;border-radius:20px}
#tick[aria-pressed=true]:before,#guitar[aria-pressed=true]:before{background:radial-gradient(circle at 24px 50%,white 7px,transparent 8px),#1abc2d}
#loop:before{content:"↻ ";font-size:18px}#bar{font-weight:550;color:#304050;font-size:15px}#prefs{width:360px}#prefs div{display:flex;flex-wrap:wrap;gap:12px;align-items:center}#prefs h3{margin-top:0}
@media(max-width:800px){#parts,h1{font-size:16px}#full{font-size:18px}#tick,#guitar{font-size:12px;gap:3px}#play{height:42px;width:42px}.meter,#speed{padding-left:5px}footer{gap:5px}}
#timebar{position:relative;flex:1;min-width:0;display:flex;align-items:center;height:26px}
#seek{width:100%;margin:0;touch-action:pan-y}
#markers{position:absolute;inset:0 8px;pointer-events:none}
#rangeBand,#band{position:absolute;top:50%;height:7px;border-radius:6px;background:#0ba76042;transform:translateY(-50%)}
#markers i{position:absolute;top:50%;height:16px;border-left:2px solid #038149;transform:translateY(-50%)}
#markers i::before{content:'A';position:absolute;right:0;bottom:100%;padding:2px 5px;border-radius:5px 5px 0 5px;background:#038149;color:white;font:bold 12px system-ui}
#markers #markB{border-color:#2167bc}#markers #markB:before{content:'B';left:-2px;right:auto;border-radius:5px 5px 5px 0;background:#2167bc}
footer.hasRange{padding-top:25px}#clip{padding:22px;width:min(96vw,520px)}#clip .head,#clip .edges,.qty,.actions,.field{display:flex;align-items:center;gap:10px;justify-content:space-between}
#clip h2{margin:0;font-size:22px}#closeClip{font-size:24px;padding:2px 10px;border:0}.hint,.edges{font-size:13px;color:#637387;line-height:1.6;margin:9px 0}
#track{position:relative;height:38px;margin:13px 22px 0;touch-action:none}
#track:before{content:'';position:absolute;top:16px;height:6px;width:100%;border-radius:6px;background:#e5eaf0}
#track .handle,.field b{background:#07864a;color:#fff;border:0;border-radius:10px;width:34px;height:36px;display:grid;place-items:center;padding:0}
#track .handle{position:absolute;top:1px;touch-action:none;cursor:grab;transform:translateX(-100%);border-radius:12px 3px 3px 12px}
#track #pinB,.field:last-child b{background:#2467b6}#track #pinB{transform:none;border-radius:3px 12px 12px 3px}
.field{padding:9px 0;border-bottom:1px solid #e7ebef;gap:6px}.field span{font-variant-numeric:tabular-nums;font-size:14px}.field select,.field button,#custom{font:500 15px system-ui;padding:9px 7px}#custom{width:70px;border:1px solid #cfd7de;border-radius:8px}.qty label{flex:1}.qty{margin-top:18px}#summary{color:#13704a;font-size:14px;min-height:20px}
.primary{background:#078447;color:white;border-color:transparent}.primary:hover{background:#096938}.primary:disabled{opacity:.5}.actions button{flex:1;min-height:45px}
#countdown{text-align:center;width:270px}#countdown strong{display:block;font-size:92px;color:#07954c;font-weight:650;line-height:1.35;font-variant-numeric:tabular-nums}
#countdown small{font-size:17px}#countdown::backdrop{background:#10253765}
#delay{font-size:14px;border:1px solid #dce1e9}#play.finished{width:86px;border-radius:30px;font-size:18px}#replay{padding:9px;border-color:transparent}#replay:hover{border-color:#cee3d5}
#exitLoop{color:#9a4127}#loop{white-space:nowrap}#loop:before{content:'↻ '}.transport{grid-template-columns:1fr auto 1fr}.transport>div{gap:5px}
@media(max-width:1130px){.transport button{padding:8px;font-size:14px}#bar{display:none}header small:first-of-type{display:none}}
@media(max-width:880px){#tick,#guitar{font-size:12px;padding:2px}.transport button{font-size:13px;padding:6px}.transport>div{gap:2px}#delay{padding:7px 3px}header{gap:3px}#replay{padding:5px}#loop{padding:7px}#tick:before,#guitar:before{transform:scale(.85)}}
@media(max-width:730px){.transport{grid-template-columns:1fr 1fr}.transport>div:nth-child(2){grid-row:1;grid-column:1/3;justify-content:center}#clip{padding:13px}.field button,.field select{font-size:13px;padding:8px 3px}.field b{width:26px}.field span{font-size:12px}header{justify-content:center}.meter{display:none}#parts,#speed,#delay{font-size:13px;padding:6px}#loop{font-size:12px}#exitLoop{padding:4px}}
@media(max-height:590px){#clip{padding:12px 20px}.field{padding:4px 0}.qty,.hint,#summary{margin:5px 0}#track{margin-top:4px}.edges{margin:1px}footer{padding:4px 2%}}#load{position:fixed;bottom:110px;left:50%;transform:translateX(-50%);z-index:3;color:#07563b}
#vocal{display:flex;align-items:center;gap:6px;background:white;color:#162339;border:0;padding:5px}
#vocal:before{content:"";width:34px;height:20px;border-radius:20px;background:radial-gradient(circle at 10px 50%,white 7px,transparent 8px),#bac2cb}
#vocal[aria-pressed=true]:before{background:radial-gradient(circle at 24px 50%,white 7px,transparent 8px),#1abc2d}
.speedGroup{display:flex;align-items:center;border:1px solid #dce1e9;border-radius:12px;overflow:hidden}
#speed{border:0;padding:6px;font-size:15px}#minus,#plus{font-size:18px;min-width:34px;padding:6px}
#audioState{color:#06844b;font-size:14px}button:disabled{opacity:.55}
@media(max-width:1060px){#vocal,#tick,#guitar{font-size:13px;padding:3px;gap:3px}.transport{grid-template-columns:auto auto auto;justify-content:space-between}}
@media(max-width:810px){#vocal,#tick,#guitar{font-size:12px;padding:2px}#audioState{display:none}}
@media(max-width:760px){.transport{grid-template-columns:auto auto}.transport>div:nth-child(2){grid-row:1;grid-column:1/3;justify-content:center}}
@media(max-width:450px){.transport{display:flex;flex-direction:column}.transport>div:nth-child(2){order:-1}section{min-height:255px}}

[hidden]{display:none!important}#clip select{min-width:0}#clip .field{white-space:nowrap}#record{color:#bc3346;background:#fff2f3;font-size:14px;border:1px solid #ffd5dc}#record:before,.meterIn i{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#df4050;margin-right:6px}
#history{font-size:14px;color:#096c49;background:#e8f8ef}#live,.cap,.tools{display:flex;align-items:center;justify-content:space-between;gap:10px}
#live{margin:0 2%;padding:5px 2%;border-radius:12px;background:#f3f8f6;font-size:14px;font-weight:650;min-height:48px}
#level{width:55px}#finish{color:#ba3543;padding:6px 12px}#judgement{font-size:21px;font-weight:850;min-width:100px;text-align:center}
#offset{min-width:96px}#live b{font-size:21px;font-variant-numeric:tabular-nums}
#reward{position:absolute;left:50%;top:60%;transform:translate(-50%,-50%);pointer-events:none;background:#087b4c;color:white;font-weight:700;border-radius:24px;padding:7px 18px;opacity:0}
#reward.pop{animation:bonus .8s ease-out}
@keyframes bonus{15%,65%{opacity:1}100%{transform:translate(-50%,-110%);opacity:0}}
.practice{width:min(94vw,600px);padding:22px;max-height:92dvh;overflow:auto}
.practice h2{font-size:21px;margin:0}.cap>button{border:0;font-size:24px;padding:0 7px}
.practice p,.practice small,#takeMeta,#spotTitle,#position{font-size:14px;line-height:1.55;color:#526374;margin:10px 0}
#micError,#erase{color:#b13446}.wide{width:100%;padding:12px}
.cutoffs,#stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;font-variant-numeric:tabular-nums}
.cutoffs b{padding:9px 1px;background:#f5f8fa;border-radius:10px;font-size:13px;line-height:1.6}
.cutoffs b:nth-child(1){color:#00834d}.cutoffs b:nth-child(2){color:#2660bc}.cutoffs b:nth-child(3){color:#a15c00}.cutoffs b:nth-child(4){color:#c2374b}
.cal{display:block;margin-top:15px;font-weight:600}.cal output{float:right}.cal input,#reviewAudio{width:100%;margin:9px 0}
#stats{background:#edf9f2;color:#076439;padding:13px 2px;border-radius:14px;margin:12px 0;font-size:13px}
#stats b{font-size:21px;display:block}#reviewAudio{height:42px}
#strip,#detail{display:flex;gap:5px;overflow-x:auto;padding:5px 2px}
#strip button,#detail button{min-width:43px;padding:6px 8px;border-radius:8px;font-size:13px;border-bottom:4px solid var(--color)}
#strip button.selected,#detail button.selected{background:#202d41;color:white}
#detail button{flex:1;min-width:76px}#detail span{display:block;font-size:12px;margin-top:4px}
.tools{margin-top:16px;flex-wrap:wrap}.tools a{color:#09744f}.practice .tools button{font-size:14px}
:host.taking #play{background:#cc3448}:host.taking #score{pointer-events:none}:host.taking #replay{display:none}
@media(max-width:1080px){header #audioState{display:none}#record,#history{padding:7px}}
@media(max-width:850px){#live{font-size:12px;gap:4px}#live b,#judgement{font-size:16px}#level{width:32px}header #parts,header #delay{font-size:13px}header #mark,header h1+span{display:none}}
@media(max-width:625px){#live{flex-wrap:wrap}#offset,#judgement{min-width:0}.practice{padding:15px}.cutoffs b{font-size:11px}#stats b{font-size:17px}}
#sections,#tune{border:1px solid #c8ddd4;color:#116545;background:#f5fbf8;font-size:14px;white-space:nowrap}
#sections[aria-pressed=true]{background:#0b8050;color:white}
#rateMode{width:100%;margin-bottom:10px}
.rateRow{display:grid;grid-template-columns:70px 40px 1fr 40px 62px;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #ebefee}
.rateDrag{display:flex;align-items:center;height:44px;min-width:0;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:pointer}
.rateRow input{width:100%;min-width:0;margin:0;pointer-events:none;accent-color:var(--mint)}.rateRow button{padding:8px}.rateRow output{text-align:right;font-variant-numeric:tabular-nums;font-weight:650}
#upNext{position:absolute;top:62%;right:2%;background:#184637;color:#fff;font-size:14px;padding:6px 12px;border-radius:18px;pointer-events:none;transform:translateY(-50%)}
#strings{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:16px}#strings button{font-size:14px;padding:8px 3px}
#readout{text-align:center;background:#f3f8f6;border-radius:16px;padding:14px;margin:18px 0}
#heard{font-size:50px}#hz{color:#465768}#gauge{height:10px;position:relative;border-radius:8px;background:linear-gradient(90deg,#c7d2df 45%,#37c88b 45% 55%,#c7d2df 55%);margin:22px 10%}
#needle{position:absolute;top:-7px;height:24px;width:4px;background:#173d35;border-radius:4px;transition:left .09s}
#signal{width:70%}#listen{margin-top:16px}
#live{background:#eff7f3}#pitchLive{font-size:14px;font-weight:600;color:#155c48}
#judgement{font-size:20px}#judgement.hit,#comboLive.hit{animation:hit .24s ease-out}#comboLive{display:inline-block}
@keyframes hit{0%{transform:scale(1.22)}100%{transform:scale(1)}}
#pitchSummary{font-size:14px;color:#195f46;margin-top:10px}
#detail button{min-width:110px}#detail button.bad{background:#fff0f2;color:#ab2a3d}
#detail button.selected{background:#172238;color:white}
#errors{display:flex;overflow:auto;gap:6px}#errors button{font-size:14px;white-space:nowrap;padding:6px;color:#a3333b}
@media(max-width:1280px){header #audioState{display:none}header button,header select{padding:7px}}
@media(max-width:1100px){header small:first-of-type,header #mark,header h1+span{display:none}header{gap:4px}#live{gap:5px;padding:5px 8px}}
@media(max-width:910px){#live{flex-wrap:wrap}#pitchLive{font-size:13px}#live #judgement{font-size:16px;min-width:70px}header .grow{display:none}header{justify-content:center}#parts{font-size:15px}#minus,#plus{min-width:26px}#delay,#speed,#sections,#tune,#record,#history{padding:6px 4px;font-size:13px}}
@media(max-width:520px){#strings{grid-template-columns:repeat(3,1fr)}.rateRow{grid-template-columns:55px 32px 1fr 32px 52px;gap:5px;font-size:14px}}
`