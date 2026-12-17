import Link from "next/link";
import { site } from "./site-content";

export default function Home() {
  const [first, ...rest] = site.rows;
  return (
    <main className="landing">
      <section className="intro">
        <p className="category">{site.category}</p>
        <h1>{site.heading}</h1>
        <p className="description">{site.description}</p>
        <div className="actions">
          <Link className="button primary" href="/account">Open workspace</Link>
          <a className="button outline" href="#examples">View examples</a>
        </div>
      </section>
      <section id="examples" className="examples" aria-labelledby="examples-title">
        <div className="section-heading"><h2 id="examples-title">{site.section}</h2><p>Sample records</p></div>
        {site.view === "table" ? <div className="table-wrap">
          <table><thead><tr>{site.columns.map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{site.rows.map(([name, group, stage]) => (
              <tr key={name}><th scope="row">{name}</th><td>{group}</td><td>{stage}</td></tr>
            ))}</tbody></table>
          </div> : site.view === "workbench" ? <div className="workbench">
            <article><p className="category">{first[1]}</p><h3>{first[0]}</h3><p>{first[2]}</p></article>
            <ul>{rest.map(([name, group, stage]) => <li key={name}><strong>{name}</strong><span>{group} · {stage}</span></li>)}</ul>
          </div> : <div className="tiles">
            {site.rows.map(([name, group, stage]) => (
              <article key={name}><p className="category">{group}</p><h3>{name}</h3><p>{stage}</p></article>
            ))}
          </div>}
      </section>
      <section className="workspace">
        <div><h2>{site.record} workspace</h2><p>Save records for review and track their status in your account.</p></div>
        <Link className="button outline" href="/account">Sign in or create an account</Link>
      </section>
    </main>
  );
}
