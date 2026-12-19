export type Chart = {
  t: "chart";
  title: string;
  kind: "pair" | "compare" | "routine" | "grades";
  columns: string[];
  rows: string[][];
};

function Cell({ value }: { value: string }) {
  const lines = value.split("\n");
  if (lines.length > 1) {
    return <ul>{lines.map((line, i) => <li key={i}>{line.replace(/^- /, "")}</li>)}</ul>;
  }
  return value;
}

export function ArticleChart({ chart }: { chart: Chart }) {
  const { title, kind, columns, rows } = chart;
  const showCaption = kind === "routine" || title === "Return to Play Timeline by Severity";
  return (
    <table className={`mu-chart mu-${kind} mu-cols-${columns.length}`} role="table">
      <caption className={showCaption ? undefined : "mu-sr"}>{title}</caption>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map(column => <th key={column} scope="col" role="columnheader">{column}</th>)}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map(([name, ...cells], i) => {
          const group = kind === "routine" && (name === "Circuit A" || name === "Mobility");
          const [code, exercise] = name.split("  ");
          return (
            <tr role="row" key={i} className={group ? "mu-phase" : undefined}>
              <th scope="row" role="rowheader">
                {exercise ? <><span className="mu-code">{code}</span> {exercise}</> : name}
              </th>
              {cells.map((value, j) => (
                <td key={j} role="cell" data-label={columns[j+1]}><Cell value={value} /></td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
