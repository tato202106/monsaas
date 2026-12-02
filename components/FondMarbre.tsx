"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fond « marbre liquide » animé (bleu marine / blanc), dessiné en WebGL.
 *  - flou   : version floutée (questionnaire) ou nette (accueil)
 *  - obstacle : sélecteur CSS d'un élément rond (le cercle noir de l'accueil).
 *    Le liquide le contourne comme de l'eau autour d'un rocher, sans jamais passer dessous,
 *    et des vagues rebondissent contre son bord, côté où arrive le courant.
 * Secours sans WebGL : l'image public/fond-marbre.jpg, animée en CSS.
 */
const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 r;   // taille du canvas (pixels)
uniform float t;  // temps (secondes)
uniform vec3 o;   // obstacle : centre x, centre y, rayon (pixels) — rayon 0 = pas d'obstacle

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

const vec3 MARINE = vec3(0.133, 0.196, 0.278); // #223247
const vec3 BLANC = vec3(1.0);

// Marbre libre (questionnaire) : tourbillon en haut de l'écran
float marbreLibre(vec2 uv){
  vec2 c = uv - vec2(0.1, 0.32);
  float d = length(c);
  vec2 p = rot(3.6 * exp(-d * 1.2) + 0.035 * t) * c * 2.0;
  vec2 q = vec2(fbm(p * 0.9 + 0.03 * t), fbm(p * 0.9 + vec2(5.2, 1.3) - 0.025 * t));
  float f = fbm(p + 1.8 * q);
  return sin(f * 40.0 + d * 10.0 - 0.3 * t);
}

// Marbre autour d'un obstacle rond : écoulement d'un liquide autour d'un cylindre.
// z est exprimé en rayons du cercle (|z| = 1 sur le bord).
float marbreObstacle(vec2 z){
  float rr = length(z);
  // Potentiel complexe W = z + 1/z : W.y est la « ligne de courant ».
  // Sur le bord du cercle W.y = 0 : le liquide épouse le cercle et ne passe jamais dessous.
  vec2 W = z + vec2(z.x, -z.y) / (rr * rr);
  float courant = t * 0.22;                          // le liquide avance de gauche à droite
  float bord = smoothstep(0.0, 1.4, rr - 1.0);       // 0 contre le cercle, 1 au loin
  vec2 q = W * 0.55 + vec2(-courant, 0.0);
  vec2 ondulation = vec2(fbm(q), fbm(q + vec2(3.1, 7.4))) - 0.5;
  vec2 Wd = W + ondulation * 2.4 * bord;             // formes organiques, lissées près du bord
  // Vagues qui rebondissent contre le cercle, surtout du côté où arrive le courant (à gauche)
  float cosA = z.x / rr;
  float amont = 0.3 + 0.7 * (0.5 - 0.5 * cosA);
  float choc = 0.5 + 0.5 * sin(t * 0.9);             // les vagues arrivent par à-coups
  float vague = sin((rr - 1.0) * 18.0 - t * 3.4) * exp(-(rr - 1.0) * 1.8) * (0.45 + 0.45 * choc) * amont;
  float ligne = Wd.y + vague + 0.35 * fbm(Wd * 1.2 + vec2(-courant * 1.6, 0.0));
  return sin(ligne * 10.0);
}

void main(){
  float bandes;
  if (o.z > 0.0) {
    vec2 z = (gl_FragCoord.xy - o.xy) / o.z;
    if (length(z) < 1.0) { gl_FragColor = vec4(MARINE * 0.2, 1.0); return; }
    bandes = marbreObstacle(z);
  } else {
    vec2 uv = (gl_FragCoord.xy - 0.5 * r) / min(r.x, r.y);
    bandes = marbreLibre(uv);
  }
  float m = smoothstep(-0.1, 0.1, bandes);
  gl_FragColor = vec4(mix(MARINE, BLANC, m), 1.0);
}`;

export default function FondMarbre({
  flou = true,
  plein = true,
  obstacle,
}: {
  /** true : fond flouté (questionnaire) · false : motif net (accueil) */
  flou?: boolean;
  /** true : couvre tout l'écran (fixe) · false : remplit seulement sa section */
  plein?: boolean;
  /** Sélecteur CSS de l'élément rond que le liquide doit contourner */
  obstacle?: string;
}) {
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

    const compiler = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    // Certains téléphones ne gèrent pas « highp » : on retombe sur « mediump »
    const fs =
      compiler(gl.FRAGMENT_SHADER, FRAGMENT) ??
      compiler(gl.FRAGMENT_SHADER, FRAGMENT.replace("precision highp float;", "precision mediump float;"));
    const vs = compiler(gl.VERTEX_SHADER, VERTEX);
    if (!vs || !fs) {
      setSecours(true);
      return;
    }
    const prog = gl.createProgram()!;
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
    const uO = gl.getUniformLocation(prog, "o");

    // Flouté : basse résolution suffit. Net : résolution de l'écran (plafonnée pour rester léger).
    const ECHELLE = flou ? 0.5 : Math.min(window.devicePixelRatio || 1, 1.5);
    const redimensionner = () => {
      const rect = canvas.getBoundingClientRect();
      const largeur = Math.min(plein ? window.innerWidth : rect.width, 2000);
      const hauteur = Math.min(plein ? window.innerHeight : rect.height, 2000);
      canvas.width = Math.max(64, Math.round(largeur * ECHELLE));
      canvas.height = Math.max(64, Math.round(hauteur * ECHELLE));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    redimensionner();
    window.addEventListener("resize", redimensionner);

    // Position du cercle dans le canvas (mesurée à chaque image : suit l'animation d'entrée)
    const majObstacle = () => {
      const el = obstacle ? document.querySelector(obstacle) : null;
      if (!el) {
        gl.uniform3f(uO, 0, 0, 0);
        return;
      }
      const c = canvas.getBoundingClientRect();
      const e = el.getBoundingClientRect();
      const sx = canvas.width / c.width;
      const sy = canvas.height / c.height;
      gl.uniform3f(
        uO,
        (e.left + e.width / 2 - c.left) * sx,
        canvas.height - (e.top + e.height / 2 - c.top) * sy,
        (e.width / 2) * sx,
      );
    };

    const rendre = (secondes: number) => {
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, secondes);
      majObstacle();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduit) {
      // Pas d'animation : une seule image, redessinée si la fenêtre change de taille
      const redessiner = () => rendre(12);
      redessiner();
      window.addEventListener("resize", redessiner);
      const minuteur = setTimeout(redessiner, 1500); // après l'animation d'entrée du cercle
      return () => {
        clearTimeout(minuteur);
        window.removeEventListener("resize", redimensionner);
        window.removeEventListener("resize", redessiner);
      };
    }

    let raf = 0;
    let dernier = 0;
    const debut = performance.now();
    const boucle = (maintenant: number) => {
      raf = requestAnimationFrame(boucle);
      if (maintenant - dernier < 33) return; // ~30 images/s suffisent
      dernier = maintenant;
      rendre((maintenant - debut) / 1000);
    };
    raf = requestAnimationFrame(boucle);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", redimensionner);
    };
  }, [flou, plein, obstacle]);

  return (
    <div
      className={`fond-marbre${flou ? " fond-marbre--flou" : " fond-marbre--net"}${plein ? "" : " fond-marbre--section"}`}
      aria-hidden
    >
      {secours ? <div className="fond-marbre__image" /> : <canvas ref={canvasRef} className="fond-marbre__canvas" />}
      <div className="fond-marbre__voile" />
    </div>
  );
}
