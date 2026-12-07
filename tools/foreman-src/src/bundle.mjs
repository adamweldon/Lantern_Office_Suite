// Compiled standalone bundles (<script type="__bundler/template"> plus a packed asset
// manifest). The Studio's engine unwraps them; this puts a source back inside the same
// wrapper, so a job on a bundle hands back a bundle that still carries its assets.
//
// The bundler stores the source as a JSON string with every "</" written "</" so the
// page's own </script> tags cannot close the template early. encodeTemplate is that exact
// encoding: rebundle(b, unwrap(b)) === b byte for byte, and init refuses a bundle for which
// that does not hold.

const TEMPLATE = /(<script[^>]*type=["']__bundler\/template["'][^>]*>\s*)([\s\S]*?)(\s*<\/script>)/i;

export const encodeTemplate = (src) => JSON.stringify(src).replace(/<\//g, '<\\u002F');

export function rebundle(bundleText, src) {
  const m = TEMPLATE.exec(bundleText);
  if (!m) throw new Error('not a bundle: no __bundler/template script');
  return bundleText.slice(0, m.index) + m[1] + encodeTemplate(src) + m[3] + bundleText.slice(m.index + m[0].length);
}
