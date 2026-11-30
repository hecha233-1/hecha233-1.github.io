/* Food Duel — 背景动效（Sugar Glass 改编版）
 * 改动要点：
 *  1. 去掉鼠标/触摸跟随，只保留自动漂移（u_mouse 恒为 0）
 *  2. 配色由深焦糖改为暖白奶油，适配浅色主题，不抢正文
 *  3. DPR 上限 1.25，页面隐藏时暂停，prefers-reduced-motion 时只画一帧
 */
(function () {
  var canvas = document.getElementById("bgfx");
  if (!canvas) return;
  var gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) { canvas.style.display = "none"; return; }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CRACK_SPEED = 0.35;
  var LIGHT_BLEED = 0.85;
  var running = true;   // 先画一帧，只有真的切到后台才暂停（无头/预渲染环境 document.hidden 常为 true）

  var vertSrc = "attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}";

  var fragSrc = [
    "precision mediump float;",
    "uniform float u_time;",
    "uniform vec2 u_res;",
    "uniform float u_crackSpeed;",
    "uniform float u_lightBleed;",
    "uniform float u_dark;",
    "vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453123);}",
    "float hash1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}",
    "vec3 voronoi(vec2 p,float t){",
    "  vec2 n=floor(p); vec2 f=fract(p);",
    "  float minDist=8.0; vec2 nearestCell=vec2(0.0); vec2 nearestPoint=vec2(0.0);",
    "  vec2 g; vec2 o; vec2 diff; float d;",
    "  g=vec2(-1.,-1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(0.,-1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(1.,-1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(-1.,0.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(0.,0.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(1.,0.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(-1.,1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(0.,1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  g=vec2(1.,1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f; d=dot(diff,diff);",
    "  if(d<minDist){minDist=d;nearestCell=n+g;nearestPoint=diff;}",
    "  float minEdge=8.0;",
    "  g=vec2(-1.,-1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(0.,-1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(1.,-1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(-1.,0.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(0.,0.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(1.,0.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(-1.,1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(0.,1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  g=vec2(1.,1.); o=hash2(n+g)*.5+.25; o=.5+.4*sin(t*.3+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearestPoint,diff-nearestPoint)>.001){minEdge=min(minEdge,dot(.5*(nearestPoint+diff),normalize(diff-nearestPoint)));}",
    "  return vec3(sqrt(minDist),minEdge,hash1(nearestCell));",
    "}",
    "float voronoiEdge(vec2 p,float t){",
    "  vec2 n=floor(p); vec2 f=fract(p); float minDist=8.0; vec2 nearPt=vec2(0.0);",
    "  vec2 g; vec2 o; vec2 diff; float d;",
    "  g=vec2(-1.,-1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(0.,-1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(1.,-1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(-1.,0.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(0.,0.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(1.,0.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(-1.,1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(0.,1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  g=vec2(1.,1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f; d=dot(diff,diff); if(d<minDist){minDist=d;nearPt=diff;}",
    "  float minEdge=8.0;",
    "  g=vec2(-1.,-1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(0.,-1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(1.,-1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(-1.,0.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(0.,0.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(1.,0.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(-1.,1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(0.,1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  g=vec2(1.,1.); o=hash2(n+g); o=.5+.35*sin(t*.5+6.2831*o); diff=g+o-f;",
    "  if(dot(diff-nearPt,diff-nearPt)>.001){minEdge=min(minEdge,dot(.5*(nearPt+diff),normalize(diff-nearPt)));}",
    "  return minEdge;",
    "}",
    "void main(){",
    "  vec2 uv=gl_FragCoord.xy/u_res;",
    "  vec2 p=(gl_FragCoord.xy-u_res*0.5)/min(u_res.x,u_res.y);",
    "  float t=u_time*u_crackSpeed;",
    "  // 自动漂移：让整张玻璃缓慢平移+呼吸，制造流动感（无鼠标输入）",
    "  vec2 drift=vec2(sin(t*0.18)*0.35+cos(t*0.07)*0.15, cos(t*0.13)*0.28+sin(t*0.05)*0.12);",
    "  vec2 shimmer=vec2(sin(p.y*10.0+t*1.6)*0.004, cos(p.x*8.0+t*1.2)*0.004);",
    "  p+=shimmer;",
    "  vec3 macro=voronoi((p+drift)*3.0+0.5,t);",
    "  float macroCenter=macro.x; float macroEdge=macro.y; float cellId=macro.z;",
    "  float microEdge=voronoiEdge((p-drift*1.6)*8.0+vec2(3.7,1.2),t*0.7);",
    "  float pulse=0.5+0.3*sin(t*1.2)+0.2*sin(t*2.1+1.0);",
    "  float mw=0.075*pulse; float nw=0.040*pulse;",
    "  float macroCrack=1.0-smoothstep(0.0,mw,macroEdge);",
    "  float microCrack=1.0-smoothstep(0.0,nw,microEdge);",
    "  float crack=clamp(macroCrack+microCrack*0.35,0.0,1.0);",
    "  float macroGlow=1.0-smoothstep(0.0,mw*6.0,macroEdge);",
    "  float microGlow=1.0-smoothstep(0.0,nw*4.0,microEdge);",
    "  float glow=macroGlow*0.65+microGlow*0.35;",
    "  // 浅色玻璃：奶油/杏色系",
    "  vec3 cream=mix(vec3(0.996,0.964,0.918),vec3(0.098,0.075,0.062),u_dark);",
    "  vec3 peach=mix(vec3(0.984,0.933,0.871),vec3(0.129,0.098,0.078),u_dark);",
    "  vec3 sand=mix(vec3(0.972,0.906,0.824),vec3(0.165,0.122,0.090),u_dark);",
    "  float thick=0.6+0.4*cellId;",
    "  vec3 glass=mix(cream,peach,cellId);",
    "  glass=mix(sand,glass,thick);",
    "  glass=mix(glass,mix(vec3(0.988,0.945,0.894),vec3(0.145,0.108,0.086),u_dark),0.30*cellId);",
    "  float grad=smoothstep(0.0,0.6,macroCenter);",
    "  glass=mix(glass*1.02,glass*0.965,grad);",
    "  vec3 rose=vec3(0.99,0.87,0.83);",
    "  glass=mix(glass,rose,glow*0.18);",
    "  vec3 lineCol=mix(vec3(0.894,0.800,0.682),vec3(0.302,0.196,0.122),u_dark);",  // 焦糖细线
    "  vec3 lineHot=mix(vec3(0.933,0.859,0.749),vec3(0.412,0.275,0.169),u_dark);",
    "  vec3 lc=mix(lineCol,lineHot,crack);",
    "  vec3 col=glass;",
    "  col=mix(col,lc,glow*u_lightBleed*0.45);",
    "  col=mix(col,lc,crack*u_lightBleed*0.85);",
    "  float sss=0.5+0.5*sin(p.x*3.0+t*0.4)*sin(p.y*2.5+t*0.25);",
    "  col+=mix(vec3(0.012,0.008,0.004),vec3(0.020,0.014,0.008),u_dark)*sss*thick;",
    "  col*=1.0-macroEdge*0.035;",
    "  float vig=1.0-dot(p*0.75,p*0.75);",
    "  vig=smoothstep(0.0,1.0,vig);",
    "  col*=0.90+0.10*vig;",
    "  gl_FragColor=vec4(col,1.0);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error("[bgfx]", gl.getShaderInfoLog(s)); }
    return s;
  }

  var prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error("[bgfx]", gl.getProgramInfoLog(prog)); canvas.style.display = "none"; return; }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var uTime = gl.getUniformLocation(prog, "u_time");
  var uRes = gl.getUniformLocation(prog, "u_res");
  var uCrack = gl.getUniformLocation(prog, "u_crackSpeed");
  var uBleed = gl.getUniformLocation(prog, "u_lightBleed");
  var uDark = gl.getUniformLocation(prog, "u_dark");

  var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  var needsResize = true;

  function resize() {
    needsResize = false;
    var w = Math.round(canvas.clientWidth * dpr);
    var h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, canvas.width, canvas.height);
  }

  function frame(now) {
    if (!running && !reduce) return;
    if (needsResize) resize();
    gl.uniform1f(uTime, reduce ? 12.0 : now * 0.001);
    gl.uniform1f(uCrack, CRACK_SPEED);
    gl.uniform1f(uBleed, LIGHT_BLEED);
    gl.uniform1f(uDark, document.documentElement.getAttribute("data-theme") === "dark" ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (reduce) { running = false; return; }
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", function () { needsResize = true; }, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { running = false; }
    else if (!reduce) { running = true; requestAnimationFrame(frame); }
  });

  resize();
  requestAnimationFrame(frame);
})();
