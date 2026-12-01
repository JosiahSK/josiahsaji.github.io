export interface PlaceholderAppProps {
  title: string;
}

export function PlaceholderApp({ title }: PlaceholderAppProps) {
  return (
    <div className="placeholder-app" style={{ padding: '16px' }}>
      <h2 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>{title}</h2>
      <p style={{ margin: 0 }}>Not built yet</p>
    </div>
  );
}
