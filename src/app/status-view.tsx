import {
  NOT_MONITORED_LABEL,
  NOT_MONITORED_MARK,
  STATUS_LABELS,
  STATUS_MARKS,
  STATUS_SOURCE,
  componentReadings,
  overallStatus,
  type ComponentReading,
  type StatusSource,
} from "@/lib/status";
import styles from "./page.module.css";

function stateOf(reading: ComponentReading) {
  return reading.status
    ? {
        state: reading.status,
        mark: STATUS_MARKS[reading.status],
        label: STATUS_LABELS[reading.status],
      }
    : {
        state: "unmonitored",
        mark: NOT_MONITORED_MARK,
        label: NOT_MONITORED_LABEL,
      };
}

/**
 * The page's markup. It is a separate module because a route file may only
 * export well-known members, and because the source is an argument: the
 * states rendered are only ever the ones the caller states (#182).
 */
export function StatusView({
  source = STATUS_SOURCE,
}: {
  source?: StatusSource;
} = {}) {
  const readings = componentReadings(source);
  const overall = overallStatus(readings);
  const groups = [...new Set(readings.map((reading) => reading.group))];
  const incidents = source.kind === "live" ? source.incidents : [];

  return (
    <div className={styles.page}>
      <h1>SpeechRelay Status</h1>
      <p role="note">
        This page shows placeholder data. There is no monitoring backend behind
        it yet, so nothing below is a live reading of the SpeechRelay service.
      </p>
      <section aria-labelledby="overall">
        <h2 id="overall">Overall state</h2>
        <p className={styles.overall}>
          <span className={styles.mark} aria-hidden="true">
            {overall ? STATUS_MARKS[overall] : NOT_MONITORED_MARK}
          </span>
          <span className={styles.state} data-state={overall ?? "unmonitored"}>
            {overall ? STATUS_LABELS[overall] : NOT_MONITORED_LABEL}
          </span>
        </p>
        {overall ? null : source.kind === "none" ? (
          <p className={styles.note}>
            No monitoring feed is connected, so no component state is being
            observed.
          </p>
        ) : (
          <p className={styles.note}>
            Some components are not monitored, so no overall state is claimed.
          </p>
        )}
      </section>
      <section aria-labelledby="components">
        <h2 id="components">Components</h2>
        {groups.map((group, index) => (
          <section
            key={group}
            className={styles.group}
            aria-labelledby={`component-group-${index}`}
          >
            <h3 id={`component-group-${index}`}>{group}</h3>
            <ul className={styles.rows}>
              {readings
                .filter((reading) => reading.group === group)
                .map((reading) => {
                  const shown = stateOf(reading);
                  return (
                    <li key={reading.name}>
                      <p className={styles.rowHead}>
                        <span className={styles.mark} aria-hidden="true">
                          {shown.mark}
                        </span>
                        <span className={styles.name}>{reading.name}</span>
                        <span className={styles.state} data-state={shown.state}>
                          {shown.label}
                        </span>
                      </p>
                      <p className={styles.description}>
                        {reading.description}
                      </p>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </section>
      <section aria-labelledby="incidents">
        <h2 id="incidents">Incidents</h2>
        {source.kind === "none" ? (
          <p className={styles.note}>
            Incident data is not configured. Nothing here records incidents yet.
          </p>
        ) : incidents.length === 0 ? (
          <p className={styles.note}>No incidents are recorded.</p>
        ) : (
          <ul className={styles.rows}>
            {incidents.map((incident) => (
              <li key={incident.title}>
                <h3>{incident.title}</h3>
                <p className={styles.description}>
                  {incident.status} {incident.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
