export function Heading({ line, title }: { line: string; title: string }) {
  return (
    <>
      <p className="over">{line}</p>
      <h2>{title}</h2>
    </>
  );
}
