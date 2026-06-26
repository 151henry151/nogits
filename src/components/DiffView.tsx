export function DiffView({ patch }: { patch: string }) {
  const lines = patch.split("\n");
  return (
    <pre className="overflow-x-auto rounded bg-[var(--canvas-subtle)] p-3 text-xs leading-5">
      {lines.map((line, i) => (
        <div
          key={i}
          className={
            line.startsWith("+") && !line.startsWith("+++")
              ? "bg-green-100 text-green-800"
              : line.startsWith("-") && !line.startsWith("---")
                ? "bg-red-100 text-red-800"
                : line.startsWith("@@")
                  ? "text-purple-700"
                  : line.startsWith("diff ") || line.startsWith("index ")
                    ? "font-semibold text-gray-700"
                    : ""
          }
        >
          {line || " "}
        </div>
      ))}
    </pre>
  );
}
