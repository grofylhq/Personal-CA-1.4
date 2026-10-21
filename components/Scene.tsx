import React, { useEffect, useRef } from 'react';

interface ShaderCanvasProps {
  variant: 'portal' | 'nebula' | 'fluid' | 'plasma';
  className?: string;
}

const WebGLShaderCanvas: React.FC<ShaderCanvasProps> = ({ variant, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const vsSource = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

    const getFragmentShader = (mode: ShaderCanvasProps['variant']) => {
      if (mode === 'portal') {
        return `
          precision highp float;
          uniform vec2 u_res;
          uniform float u_time;
          float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
          float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
          }
          float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            for (int i = 0; i < 5; i++) {
              v += a * noise(p);
              p = p * 2.03 + vec2(13.7, 7.3);
              a *= 0.5;
            }
            return v;
          }
          void main() {
            vec2 uv = gl_FragCoord.xy / u_res;
            vec2 p = (uv - 0.5) * vec2(u_res.x / max(u_res.y, 1.0), 1.0) * 2.4;
            float r = length(p);
            float a = atan(p.y, p.x);
            float t = u_time * 0.35;
            float wave = fbm(vec2(r * 2.2 - t, a * 1.5 + t * 0.4));
            float ring = exp(-abs(r - 0.55 - wave * 0.25) * 4.5);
            vec3 c1 = vec3(0.01, 0.02, 0.05);
            vec3 c2 = vec3(0.05, 0.16, 0.38);
            vec3 c3 = vec3(0.12, 0.55, 0.85);
            vec3 col = mix(c1, c2, smoothstep(0.1, 0.8, wave));
            col += c3 * ring * 0.85;
            col *= smoothstep(1.65, 0.2, r);
            gl_FragColor = vec4(col, 1.0);
          }
        `;
      }
      return `
        precision highp float;
        uniform vec2 u_res;
        uniform float u_time;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbm(vec2 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p = p * 2.02 + vec2(17.3, 9.1);
            a *= 0.5;
          }
          return v;
        }
        void main() {
          vec2 uv = gl_FragCoord.xy / u_res;
          vec2 p = uv * vec2(u_res.x / max(u_res.y, 1.0), 1.0) * 2.0;
          float t = u_time * 0.25;
          vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, t * 0.8)));
          float v = fbm(p + 1.8 * q);
          vec3 c1 = vec3(0.01, 0.015, 0.04);
          vec3 c2 = vec3(0.03, 0.12, 0.28);
          vec3 c3 = vec3(0.06, 0.42, 0.68);
          vec3 col = mix(c1, c2, smoothstep(0.2, 0.6, v));
          col = mix(col, c3, smoothstep(0.6, 0.95, v));
          gl_FragColor = vec4(col, 1.0);
        }
      `;
    };

    const compileShader = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, getFragmentShader(variant));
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

    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    window.addEventListener('resize', resize);
    resize();

    let animId: number;
    const start = performance.now();

    const render = (now: number) => {
      resize();
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full block pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
};

export function Scene() {
  return (
    <div className="shader-frame w-full h-full">
      <WebGLShaderCanvas variant="portal" />
    </div>
  );
}

export function NebulaScene() {
  return (
    <div className="shader-frame w-full h-full">
      <WebGLShaderCanvas variant="nebula" />
    </div>
  );
}

export function FluidFieldScene() {
  return (
    <div className="shader-frame w-full h-full">
      <WebGLShaderCanvas variant="fluid" />
    </div>
  );
}

export function PlasmaButtonScene() {
  return (
    <div className="shader-frame w-full h-full">
      <WebGLShaderCanvas variant="plasma" />
    </div>
  );
}

export default Scene;
