export default function Text({ value }: { value: string }) {
  return <pre className="h-full overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-frost-200">{value}</pre>;
}
