import { COMPONENTS, INCIDENTS, STATUS_LABELS } from "@/lib/status";

export default function Page() {
  return (
    <>
      <header>
        <p>SpeechRelay Status</p>
      </header>
      <main>
        <h1>SpeechRelay Status</h1>
        <p role="note">
          This page shows placeholder data. There is no monitoring backend
          behind it yet, so nothing below is a live reading of the SpeechRelay
          service.
        </p>
        <section aria-labelledby="components">
          <h2 id="components">Components</h2>
          <ul>
            {COMPONENTS.map((component) => (
              <li key={component.name}>
                <span>{component.name}</span>
                <span>{STATUS_LABELS[component.status]}</span>
                <p>{component.description}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="incidents">
          <h2 id="incidents">Incidents</h2>
          {INCIDENTS.length === 0 ? (
            <p>No incidents are listed.</p>
          ) : (
            <ul>
              {INCIDENTS.map((incident) => (
                <li key={incident.title}>
                  <h3>{incident.title}</h3>
                  <span>{incident.status}</span>
                  <p>{incident.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <footer>
        <p>
          This page is a placeholder while SpeechRelay status monitoring is
          built.
        </p>
      </footer>
    </>
  );
}
