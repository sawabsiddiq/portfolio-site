/**
 * A full page load on purpose, instead of next/link. The home page's 3D scene runs once per
 * document (see SceneLoader), so moving between it and the reading pages starts a fresh one.
 */
export function PlainLink(props: React.ComponentProps<"a">) {
  return <a {...props} />;
}
