// Electromagnetic relay, world units. Y up, pivot at (-1.4, .30, 0).
// Each distance sample returns (distance, material). No textures or time state.
const brass = 1.;
const steel = 2.;
const enamel = 3.;
const copper = 4.;
const porcelain = 5.;
const bulb = 6.;
const wood = 7.;

fn block(p: vec3f, halfsize: vec3f, bevel: f32) -> f32 {
    let d = abs(p) - halfsize + bevel;
    return length(max(d, vec3f(0.))) + min(max(d.x, max(d.y, d.z)), 0.) - bevel;
}

fn shaft(p: vec3f, radius: f32, halfheight: f32) -> f32 {
    let d = vec2f(length(p.xz), abs(p.y)) - vec2f(radius, halfheight) + .014;
    return length(max(d, vec2f(0.))) + min(max(d.x, d.y), 0.) - .014;
}

fn part(a: vec2f, d: f32, material: f32) -> vec2f {
    return select(a, vec2f(d, material), d < a.x);
}

fn relay(p: vec3f) -> vec2f {
    let q = vec3f(abs(p.x), p.y, abs(p.z));
    var s = vec2f(block(p - vec3f(0., -1.22, 0.), vec3f(2.36, .17, .96), .085), wood);
    s = part(s, block(p - vec3f(0., -1.07, 0.), vec3f(2.28, .055, .89), .042), enamel);
    s = part(s, shaft(q - vec3f(2.07, -1.01, .68), .095, .041), brass);

    // Insulated feet and brass binding posts, shared by both sides.
    let post = q - vec3f(1.4, -.5, 0.);
    s = part(s, shaft(post, .143, .60), brass);
    s = part(s, shaft(post + vec3f(0., .255, 0.), .255, .215), porcelain);
    s = part(s, shaft(vec3f(post.x, abs(post.y + .255) - .215, post.z), .285, .041), brass);
    s = part(s, shaft(post - vec3f(0., .48, 0.), .217, .07), brass);
    s = part(s, shaft(p - vec3f(1.4, .08, 0.), .153, .04), steel);

    // Bobbin, rounded copper windings and protruding iron core.
    let ax = p + vec3f(0., .49, 0.);
    s = part(s, shaft(ax, .326, .664), steel);
    s = part(s, shaft(vec3f(ax.x, abs(ax.y) - .424, ax.z), .706, .061), enamel);
    let winding = clamp(round(ax.y / .08), -4., 4.);
    let wire = vec2f(length(ax.xz) - .58, ax.y - .08 * winding);
    s = part(s, length(wire) - .043, copper);
    s = part(s, shaft(ax, .554, .38), copper);

    // Armature and its contact rotate as one rigid body. The two silver faces
    // meet at y=.12 when angle is zero. The axle stays in the fork.
    let pin = p - vec3f(-1.4, .30, 0.);
    let arm = vec3f(dot(pin.xy, params.axis), dot(pin.xy, vec2f(-params.axis.y, params.axis.x)), p.z);
    s = part(s, block(arm - vec3f(1.39, 0., 0.), vec3f(1.63, .107, .235), .041), brass);
    // Inset iron armature beneath the brass strip, just clear of the core.
    s = part(s, block(arm - vec3f(1.4, -.062, 0.), vec3f(.91, .06, .25), .022), steel);
    s = part(s, shaft(arm - vec3f(2.8, -.132, 0.), .15, .048), steel);
    s = part(s, block(vec3f(pin.x, pin.y + .123, q.z - .29), vec3f(.204, .292, .061), .05), brass);
    s = part(s, shaft(pin.xzy, .156, .412), steel);
    let slot = vec3f(.8*pin.x + .6*pin.y, .8*pin.y - .6*pin.x, pin.z - .465);
    s = part(s, max(shaft((pin - vec3f(0., 0., .416)).xzy, .129, .052),
                    -block(slot, vec3f(.15, .022, .024), .004)), brass);

    // Output pilot lamp, socket and bezel.
    let lamp = p - vec3f(1.97, -.61, .28);
    s = part(s, shaft(lamp + vec3f(0., .236, 0.), .203, .176), enamel);
    s = part(s, shaft(lamp + vec3f(0., .09, 0.), .22, .055), brass);
    return part(s, length(lamp) - .191, bulb);
}

fn surface(p: vec3f) -> vec3f {
    let e = vec2f(.002, 0.);
    let sample = relay(p).x;
    return normalize(vec3f(relay(p+e.xyy).x, relay(p+e.yxy).x, relay(p+e.yyx).x) - sample);
}

fn visibility(p: vec3f, light: vec3f) -> f32 {
    var k = 1.;
    var t = .035;
    for (var i = 0; i < 13; i++) {
        let d = relay(p + light * t).x;
        k = min(k, 5. * d / t);
        t += max(d, .035);
        if (k < .01 || t > 2.6) { break; }
    }
    return clamp(k, 0., 1.);
}

fn shade(p: vec3f, view: vec3f, id: f32) -> vec3f {
    let n = surface(p);
    let l = normalize(vec3f(-.54, .87, .6));
    let bounce = normalize(vec3f(.91, .36, -.62));
    let key = max(0., dot(n, l)) * visibility(p + n * .009, l);
    let ao = clamp(.48 + relay(p + .14*n).x * 1.7 + relay(p + .36*n).x * .78, .31, 1.);
    let r = reflect(-view, n);
    let grain = fract(52.982 * fract(dot(floor(p.xy * 460.), vec2f(.06711, .005837)))) - .5;
    let varnish = .85 + .1 * sin(91.*p.y + 52.*p.z + sin(5.*p.x + p.y * 18.) + grain);
    var base = vec3f(.89, .59, .248);
    if (id == steel) { base = vec3f(.64, .69, .73); }
    if (id == enamel) { base = vec3f(.095, .15, .143); }
    if (id == porcelain) { base = vec3f(.93,.85,.68); }
    if (id == copper) { base = vec3f(.89, .381, .144); }
    if (id == wood) { base = vec3f(.52, .264, .129) * varnish; }
    if (id == bulb) { base = vec3f(.39,.16,.055); }
    let satin = select(1., .33, id == wood || id == porcelain);
    let softbox = smoothstep(.78, .97, r.y) + pow(max(dot(r, l), 0.), 34.);
    let edge = pow(1. - max(0., dot(n, view)), 3.);
    let spec = .54 * softbox + .48 * pow(max(dot(r, bounce), 0.), 14.) + .28 * edge;
    var color = base * (.33 + .72 * key + .24 * max(dot(n, bounce), 0.));
    color += spec * satin * (.61 + .46 * base);
    let d = length(p - vec3f(1.97, -.61, .28));
    color += vec3f(1.,.54,.10) * params.live * (.26 / (.12 + 3.*d*d));
    if (id == bulb) { color += params.live * vec3f(1.,.71,.34); }
    if (id == copper) { color += params.coil * vec3f(.37,.18,.032); }
    return color * ao + grain * .042;
}

fn trace(coord: vec2f) -> vec4f {
    let eye = normalize(vec3f(params.yaw, params.pitch, 1.));
    let right = normalize(cross(vec3f(0.,1.,0.), eye));
    let up = cross(eye, right);
    let uv = (coord - .5) * vec2f(5.9, -4.4) / params.zoom;
    let dir = normalize(uv.x * right + uv.y * up - 9.*eye);
    let origin = 9.*eye + vec3f(params.focus, 0.);
    var t = 6.;
    for (var i = 0; i < 80; i++) {
        let p = origin + dir * t;
        let hit = relay(p);
        if (hit.x < .002) { return vec4f(shade(p, -dir, hit.y), 1.); }
        t += hit.x;
        if (t > 12.) { break; }
    }
    return vec4f(0.);
}

// Two subpixel samples keep the copper windings stable during the dolly.
fn effect(input: EffectInput) -> vec4f {
    let offset = vec2f(.22, .27) / (celesta.content.zw - celesta.content.xy);
    return .5 * (trace(input.uv - offset) + trace(input.uv + offset));
}
