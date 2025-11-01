import { useState } from "react";
import EventList from "./components/EventList";
import EventDetail from "./components/EventDetails";
import EventForm from "./components/EventForm";
import { HeroGeometric } from "@/components/ui/shadcn-io/shape-landing-hero";
import "./App.css";

function App() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [reload, setReload] = useState(false);

  return (
    <>
      <HeroGeometric
      />

      <div className="app-root" style={{ marginTop: '-90vh' }}>
        <main className="app-main">
          <section className="left-column">
            <EventForm onCreate={() => setReload(!reload)} />
            {selectedId ? (
              <EventDetail id={selectedId} onClose={() => setSelectedId(null)} />
            ) : (
              <div className="empty-panel">
                <div>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>👋</div>
                  <div>Select an event to see details</div>
                </div>
              </div>
            )}
            <EventList onSelect={setSelectedId} key={reload ? "a" : "b"} />
          </section>

          {/* <aside className="right-column"> */}
          {/* {selectedId ? (
              <EventDetail id={selectedId} onClose={() => setSelectedId(null)} />
            ) : (
              <div className="empty-panel">
                <div>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>👋</div>
                  <div>Select an event to see details</div>
                </div>
              </div>
            )} */}
          {/* </aside> */}
        </main>
      </div>
    </>
  );
}

export default App;
