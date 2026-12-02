"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fond « marbre liquide » animé (bleu marine / blanc), flouté.
 * Dessiné en WebGL à basse résolution (il est flouté de toute façon : léger pour le processeur).
 * Secours sans WebGL : l'image public/fond-marbre.jpg, floutée et animée en CSS.
 */
const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision mediump float;
uniform vec2 r;
uniform float t;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), u.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) { v += a * n(p); p = m * p; a *= 0.5; }
  return v;
}
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * r) / min(r.x, r.y);
  // Tourbillon principal en haut, comme sur le modèle
  vec2 c = uv - vec2(0.1, 0.32);
  float d = length(c);
  vec2 p = rot(3.6 * exp(-d * 1.2) + 0.035 * t) * c * 2.0;
  // Déformation douce (domain warping) : formes fluides, sans taches
  vec2 q = vec2(fbm(p * 0.9 + 0.03 * t), fbm(p * 0.9 + vec2(5.2, 1.3) - 0.025 * t));
  float f = fbm(p + 1.8 * q);
  // Bandes fines et parallèles qui s'enroulent (effet marbre)
  float bandes = sin(f * 40.0 + d * 10.0 - 0.3 * t);
  float m = smoothstep(-0.1, 0.1, bandes);
  vec3 marine = vec3(0.133, 0.196, 0.278);  // #223247
  vec3 blanc = vec3(1.0);
  gl_FragColor = vec4(mix(marine, blanc, m), 1.0);
}`;

export default function FondMarbre() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [secours, setSecours] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      setSecours(true);
      return;
    }

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = shader(gl.VERTEX_SHADER, VERTEX);
    const fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
    const prog = gl.createProgram()!;
    if (!vs || !fs) {
      setSecours(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setSecours(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");

    // Basse résolution : l'image est floutée, inutile de calculer chaque pixel
    const ECHELLE = 0.5;
    const redimensionner = () => {
      canvas.width = Math.max(64, Math.round(window.innerWidth * ECHELLE));
      canvas.height = Math.max(64, Math.round(window.innerHeight * ECHELLE));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    redimensionner();
    window.addEventListener("resize", redimensionner);

    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let dernier = 0;
    const debut = performance.now();
    const dessiner = (maintenant: number) => {
      raf = requestAnimationFrame(dessiner);
      if (maintenant - dernier < 33) return; // ~30 images/s suffisent
      dernier = maintenant;
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, (maintenant - debut) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (reduit) {
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, 12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      raf = requestAnimationFrame(dessiner);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", redimensionner);
    };
  }, []);

  return (
    <div className="fond-marbre" aria-hidden>
      {secours ? <div className="fond-marbre__image" /> : <canvas ref={canvasRef} className="fond-marbre__canvas" />}
      <div className="fond-marbre__voile" />
    </div>
  );
}
