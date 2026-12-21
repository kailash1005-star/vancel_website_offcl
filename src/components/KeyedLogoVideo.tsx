import { useEffect, useRef, useState } from 'react';

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// The supplied animation has a baked-in checkerboard instead of real alpha.
// The logo is the only saturated-blue content, so key on "blueness".
const FRAG = `precision mediump float;varying vec2 v;uniform sampler2D t;
void main(){
  vec3 c=texture2D(t,v).rgb;
  float k=c.b-max(c.r,c.g);
  float a=smoothstep(.07,.22,k);
  vec3 col=clamp(c*1.55+vec3(.02,.05,.12),0.,1.);
  gl_FragColor=vec4(col*a,a);
}`;

interface Props {
  src: string;
  fallbackSrc: string;
  className?: string;
  onEnded?: () => void;
}

/** Plays the Vancel logo animation with its fake-transparent background keyed out. */
export function KeyedLogoVideo({ src, fallbackSrc, className, onEnded }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
    if (!gl) {
      setFailed(true);
      return;
    }
    const sh = (type: number, s: string) => {
      const o = gl.createShader(type)!;
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.clearColor(0, 0, 0, 0);

    let raf = 0;
    const draw = () => {
      if (video.readyState >= 2) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    video.play().catch(() => setFailed(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={className}>
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="auto"
        onEnded={onEnded}
        onError={() => setFailed(true)}
        className="hidden"
      />
      {failed ? (
        <img src={fallbackSrc} alt="Vancel" className="h-full w-full object-contain" />
      ) : (
        <canvas
          ref={canvasRef}
          width={1920}
          height={1080}
          role="img"
          aria-label="Vancel"
          className="h-full w-full"
        />
      )}
    </div>
  );
}
