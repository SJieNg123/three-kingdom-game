// The cartoon look, a trial of a cuter style. Adding ?style=cute to the page
// address turns it on; without it the battle looks as before. It changes how
// things are drawn, not the models: lighting falls into two soft bands, vertex
// colors are brighter and more saturated, the sky becomes a painted gradient and
// a full-screen pass draws dark outlines where depth jumps.
import * as T from 'three';

export const CUTE =
  typeof location !== 'undefined' && new URLSearchParams(location.search).get('style') === 'cute';

// Chibi proportions for the player's officer: a bigger head on a smaller body
// and shorter legs. The scales are uniform, so the animated joints keep their
// shapes; the weapon keeps its full size, and the officer stands lower so the
// short legs still reach the ground. Hit ranges and heights do not change.
export const CHIBI = CUTE ? { head: 1.6, body: 0.85, legs: 0.7, drop: 0.29 } : null;

// Every Lambert and Phong material is compiled from these chunks, so changing
// them before the first frame changes every lit surface in the battle.
if (CUTE) {
  const band = `float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	dotNL = 0.46 + 0.54 * smoothstep( 0.04, 0.16, dotNL );`;
  for (const name of ['lights_lambert_pars_fragment', 'lights_phong_pars_fragment'])
    T.ShaderChunk[name] = T.ShaderChunk[name].replace(
      'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
      band,
    );
  T.ShaderChunk.color_fragment += `
#if defined( USE_COLOR )
	float grey = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
	diffuseColor.rgb = clamp( mix( vec3( grey ), diffuseColor.rgb, 1.35 ) * 1.1, 0.0, 1.0 );
#endif`;
}

// Turns the painted sky into a gradient with soft white clouds taken from the
// bright parts of the picture.
export function cartoonSky(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <map_fragment>',
    `
 #include <map_fragment>
 float cloud = smoothstep( .58, .86, dot( diffuseColor.rgb, vec3( .3, .5, .2 ) ) );
 vec3 top = vec3( .19, .55, .95 ), low = vec3( .78, .93, 1. );
 diffuseColor.rgb = mix( mix( low, top, smoothstep( .48, .9, vMapUv.y ) ), vec3( 1. ), cloud * .85 );
 `,
  );
}

// Renders the scene into a target with a depth texture, then draws it to the
// screen, darkening pixels whose depth differs sharply from a neighbor's.
export function outliner(renderer) {
  const size = new T.Vector2();
  renderer.getDrawingBufferSize(size);
  const target = new T.WebGLRenderTarget(size.x, size.y, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(size.x, size.y),
  });
  const material = new T.ShaderMaterial({
    uniforms: {
      tColor: { value: target.texture },
      tDepth: { value: target.depthTexture },
      texel: { value: new T.Vector2(1 / size.x, 1 / size.y) },
      near: { value: 0.1 },
      far: { value: 1000 },
    },
    vertexShader: `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }`,
    fragmentShader: `#include <packing>
uniform sampler2D tColor, tDepth;
uniform vec2 texel;
uniform float near, far;
varying vec2 vUv;
float depthAt( vec2 uv ) {
  return -perspectiveDepthToViewZ( texture2D( tDepth, uv ).x, near, far );
}
void main() {
  vec4 color = texture2D( tColor, vUv );
  // A sharp bend in depth, not a steady slope like the ground's, marks an edge.
  vec2 dx = vec2( texel.x * 2.2, 0. ), dy = vec2( 0., texel.y * 2.2 );
  float z = depthAt( vUv );
  float bend = max(
    abs( depthAt( vUv - dx ) + depthAt( vUv + dx ) - 2. * z ),
    abs( depthAt( vUv - dy ) + depthAt( vUv + dy ) - 2. * z ) ) / z;
  float edge = smoothstep( .004, .014, bend ) * ( 1. - smoothstep( 80., 140., z ) );
  gl_FragColor = vec4( mix( color.rgb, color.rgb * vec3( .18, .12, .14 ), edge * .9 ), 1. );
  #include <colorspace_fragment>
}`,
    depthTest: false,
    depthWrite: false,
  });
  const screen = new T.Mesh(new T.PlaneGeometry(2, 2), material),
    view = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  screen.frustumCulled = false;
  view.add(screen);
  return (scene, camera) => {
    renderer.getDrawingBufferSize(size);
    if (size.x !== target.width || size.y !== target.height) {
      target.setSize(size.x, size.y);
      material.uniforms.texel.value.set(1 / size.x, 1 / size.y);
    }
    material.uniforms.near.value = camera.near;
    material.uniforms.far.value = camera.far;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(view, flat);
  };
}
