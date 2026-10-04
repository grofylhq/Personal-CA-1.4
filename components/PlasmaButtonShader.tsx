import React, { useEffect, useRef } from 'react';

interface PlasmaButtonShaderProps {
  className?: string;
}

/**
 * Native WebGL 3D Plasma Canvas Shader
 * Retains the full 3D WebGL quantum fluid dynamics, heat reactivity, and FBM shader computations
 * while cleanly removing third-party hardcoded text labels like "AETHER DRIVE".
 */
export const PlasmaButtonShader: React.FC<PlasmaButtonShaderProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parentBtn = canvas.closest('button');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const FS = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform float u_heat;
      uniform float u_flash;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
      }
      float fbm(vec2 p){
        float v=0.0; float a=0.5;
        for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.02+vec2(17.3,9.1); a*=0.5; }
        return v;
      }
      void main(){
        vec2 uv = gl_FragCoord.xy / u_res;
        vec2 p = uv * vec2(u_res.x/u_res.y, 1.0) * 2.1;
        float t = u_time;
        float heat = u_heat + u_flash * 1.3;
        vec2 q = vec2(fbm(p + vec2(0.0, t*0.32)), fbm(p + vec2(5.2, t*0.27)));
        vec2 r = vec2(fbm(p + 1.7*q + vec2(1.7, 9.2) + t*0.12),
                      fbm(p + 1.6*q + vec2(8.3, 2.8) + t*0.09));
        float v = fbm(p + 2.1*r);
        float m = v*1.4 + heat*0.22;
        vec3 c1 = vec3(0.004, 0.008, 0.035);
        vec3 c2 = vec3(0.04, 0.08, 0.35);
        vec3 c3 = vec3(0.0, 0.6, 1.0);
        vec3 c4 = vec3(0.7, 0.9, 1.0);
        vec3 col = mix(c1, c2, smoothstep(0.2, 0.52, m));
        col = mix(col, c3, smoothstep(0.52, 0.8, m));
        col = mix(col, c4, smoothstep(0.82, 1.02, m));
        float vein = exp(-abs(q.x - q.y) * 9.0);
        col += c3 * vein * (0.12 + heat * 0.25);
        vec2 e = uv * (1.0 - uv);
        float vig = pow(e.x * e.y * 16.0, 0.28);
        col *= mix(0.5, 1.0, vig);
        col *= 0.78 + heat * 0.5;
        col += vec3(0.82, 0.94, 1.0) * u_flash * 0.4 * (0.3 + v);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compile(type: number, src: string) {
      const s = gl!.createShader(type);
      if (!s) return null;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      return s;
    }

    const vs = compile(gl.VERTEX_SHADER, VS);
    const fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const locP = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(locP);
    gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uHeat = gl.getUniformLocation(prog, 'u_heat');
    const uFlash = gl.getUniformLocation(prog, 'u_flash');

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl!.viewport(0, 0, w, h);
      }
    }
    window.addEventListener('resize', resize);
    resize();

    let heat = 0;
    let heatTarget = 0;
    let erupt = 0;
    let churn = 0;
    let last = performance.now();
    let animId: number;

    const onEnter = () => { heatTarget = 1; };
    const onLeave = () => { heatTarget = 0; };
    const onDown = () => { erupt = 1; };

    const target = parentBtn || canvas;
    target.addEventListener('mouseenter', onEnter);
    target.addEventListener('mouseleave', onLeave);
    target.addEventListener('mousedown', onDown);

    function frame(now: number) {
      if (!canvas || !gl) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      heat += (heatTarget - heat) * Math.min(1, dt * 6);
      erupt *= Math.exp(-3.2 * dt);
      churn += dt * (0.35 + heat * 1.1 + erupt * 2.2);
      resize();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 6.0 : churn);
      gl.uniform1f(uHeat, heat);
      gl.uniform1f(uFlash, erupt);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      animId = requestAnimationFrame(frame);
    }
    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      target.removeEventListener('mouseenter', onEnter);
      target.removeEventListener('mouseleave', onLeave);
      target.removeEventListener('mousedown', onDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none rounded-full block ${className}`}
      aria-hidden="true"
    />
  );
};
