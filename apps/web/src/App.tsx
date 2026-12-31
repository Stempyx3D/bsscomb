import { releaseLabel } from "./version";

function Search({
  id,
  label,
  filter,
}: {
  id: string;
  label: string;
  filter: string;
}) {
  const hint =
    id === "query"
      ? "Bees, combos, hive bonuses"
      : id === "cq"
        ? "Combos, bees, bonuses"
        : "Search " + label;
  return (
    <div className="row searchRow">
      <button
        className="searchOptions"
        title="More filters"
        aria-label={label + " filters"}
        popoverTarget={id + "Options"}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M15 15l6 6" />
        </svg>
      </button>
      <input
        type="search"
        id={id}
        placeholder={hint}
        title={hint}
        aria-label={"Search " + label}
      />
      <button
        className="onlyStars"
        data-favorites={filter}
        aria-label={"Favorite " + label + " only"}
        aria-pressed="false"
      >
        ☆
      </button>
    </div>
  );
}

// Static structure. The controller owns the contents of the dynamic regions.
export function App() {
  return (
    <>
      <a className="skip" href="#canvas">
        Skip to hive
      </a>
      <header>
        <strong className="brand">
          <img src="./mark.svg" alt="" />
          bss<span>comb</span>
        </strong>
        <small id="savePanel">
          <span className="saveVersion">{releaseLabel} · </span>
          <span id="saveState" role="status">
            Local
          </span>
          <span id="saveActions" hidden>
            <span id="draftPrompt" hidden />
            <button type="button" id="retrySave" hidden>
              Retry
            </button>
            <button type="button" id="keepBoth" hidden>
              Keep both
            </button>
            <button type="button" id="saveBackup" hidden>
              Save .bssc
            </button>
            <button type="button" id="toggleWarning" hidden>
              Minimize
            </button>
            <button type="button" id="restoreDraft" hidden>
              Restore draft
            </button>
            <button type="button" id="laterDraft" hidden>
              Later
            </button>
          </span>
        </small>
        <nav>
          <button id="undo">Undo</button>
          <button id="redo">Redo</button>
          <button id="reset">Reset</button>
        </nav>
      </header>
      <div id="tabs6">
        <button className="desk6" id="left6" title="Toggle Catalog">
          Catalog
        </button>
        <div id="tabList"></div>
        <button data-op="new" aria-label="New hive">
          +
        </button>
        <button data-op="manager" className="end6">
          Workspace ▾
        </button>
        <button data-op="history" className="desk6">
          History
        </button>
        <button data-op="compare" className="desk6">
          Compare
        </button>
        <button id="right6" className="desk6" title="Toggle Inventory">
          Inventory
        </button>
      </div>
      <div id="tip" hidden></div>
      <div id="marquee" hidden></div>
      <dialog id="dialog" aria-labelledby="dialogtitle"></dialog>
      <main>
        <button id="dismissPanel" aria-label="Close panel" />
        <aside id="bees" aria-label="Catalog">
          <div className="row panelTitle">
            <button className="sheetGrip" aria-label="Close Catalog" />
            <h2>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
              </svg>
              Catalog
            </h2>
            <button
              id="grid"
              className="viewSwitch"
              aria-controls="catalog"
              aria-pressed="true"
            >
              grid
            </button>
          </div>
          <div
            className="panelTabs"
            role="group"
            aria-label="Catalog categories"
          >
            <button data-category="beePane" aria-pressed="true">
              Bees
            </button>
            <button data-category="equipPane" aria-pressed="false">
              Beequips
            </button>
            <button data-category="comboPane" aria-pressed="false">
              Combos
            </button>
          </div>
          <div id="beePane" className="catalogPane">
            <Search id="query" label="bees" filter="bt" />
            <div className="row baseFilters">
              <select id="rar" aria-label="Rarity"></select>
              <select id="col" aria-label="Bee color"></select>
            </div>
            <div className="moreFilters" id="queryOptions" popover="auto">
              <label className="tabs filterline">
                <span>Filter</span>
                <select id="bt" aria-label="Filter bees">
                  <option value="All">All bees</option>
                  <option value="In hive">In hive</option>
                  <option value="Favorites">Favorites</option>
                  <option value="Recent">Recent</option>
                </select>
              </label>
              <div className="sorter">
                <select id="bs" aria-label="Sort bees">
                  <option value="rarity">By rarity</option>
                  <option value="name">By name</option>
                  <option value="count">Most in hive</option>
                  <option value="combos">Most combos</option>
                </select>
              </div>
              <div className="sub">
                <span id="bc" role="status"></span>
                <button className="plain" id="br">
                  Clear filters
                </button>
              </div>
            </div>
            <div className="results grid" id="catalog"></div>
          </div>
          <div id="equipPane" className="catalogPane" hidden>
            <Search id="gearQuery" label="beequips" filter="gearCategory" />
            <div className="moreFilters" id="gearQueryOptions" popover="auto">
              <div className="row">
                <select id="gearCategory" aria-label="Beequip category">
                  <option value="">All Beequips</option>
                  <option>Favorites</option>
                  <option>Standard</option>
                  <option>Beesmas</option>
                </select>
                <select id="gearColor" aria-label="Beequip color">
                  <option value="">All colors</option>
                  <option value="Any">Unrestricted</option>
                  <option>Red</option>
                  <option>Blue</option>
                </select>
              </div>
              <div className="sub">
                <span id="gearCount" role="status"></span>
                <button className="plain" id="gearReset">
                  Clear filters
                </button>
              </div>
            </div>
            <div className="results grid" id="equipList"></div>
          </div>
          <div className="catalogPane" id="comboPane" hidden>
            <Search id="cq" label="combos" filter="ct" />
            <div className="moreFilters" id="cqOptions" popover="auto">
              <div className="row comboTools">
                <button id="expand">Expand ↗</button>
              </div>
              <div id="controls">
                <label className="tabs filterline">
                  <span>Filter</span>
                  <select id="ct" aria-label="Filter combos">
                    <option value="All">All combos</option>
                    <option value="Matched">Active</option>
                    <option value="Needs gifting">Needs gifting</option>
                    <option value="Needs mutation">Needs mutation</option>
                    <option value="Needs both">Needs both</option>
                    <option value="Have bees">Have all bees</option>
                    <option value="Missing">Missing</option>
                    <option value="Favorites">Favorites</option>
                  </select>
                </label>
                <div className="row">
                  <select id="need" aria-label="Required bee"></select>
                  <button
                    id="multi"
                    title="Keep this bee and filter by another"
                    aria-label="Add required bee"
                  >
                    +
                  </button>
                  <select id="size" aria-label="Pattern size"></select>
                  <select id="kind" aria-label="Effect category"></select>
                </div>
                <div className="sorter">
                  <select id="cs" aria-label="Sort patterns within groups">
                    <option value="missing">Fewest missing first</option>
                    <option value="size">Smallest pattern first</option>
                    <option value="name">Alphabetical</option>
                  </select>
                </div>
                <div id="chips"></div>
              </div>
              <button id="prior" hidden>
                ← Restore previous filters
              </button>
              <div className="sub">
                <span id="cc" role="status"></span>
                <button className="plain" id="cr">
                  Clear filters
                </button>
              </div>
            </div>
            <div className="results grid" id="list"></div>
          </div>
        </aside>
        <section>
          <div className="boardHead">
            <div className="bar">
              <div id="hiveTitle">
                <button type="button" id="nameText">
                  Blue hive
                </button>
                <input
                  id="renameInput"
                  hidden
                  aria-label="Hive name"
                  autoComplete="off"
                />
                <button id="renameButton" aria-label="Rename hive"></button>
              </div>
              <button
                id="zoomMenu"
                popoverTarget="zoomControls"
                aria-label="Adjust zoom"
                title="Adjust zoom"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10" cy="10" r="7" />
                  <path d="M15 15l6 6M6 10h8M10 6v8" />
                </svg>
              </button>
              <div id="zoomControls">
                <button id="minus">Zoom out</button>
                <button id="scale" title="Reset zoom">
                  100%
                </button>
                <button id="plus">Zoom in</button>
              </div>
              <button id="fit" title="Fit hive (F)" aria-label="Fit hive">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M2 2l6 6M2 8h6V2M22 2l-6 6m6 0h-6V2M2 22l6-6m-6 0h6v6m14 0-6-6m6 0h-6v6" />
                </svg>
              </button>
              <button id="full">Expand hive</button>
              <button id="keys" aria-label="Settings" title="Settings">
                ?
              </button>
              <button
                id="viewMenu"
                title="View options"
                aria-label="View options"
                aria-controls="viewOptions"
              ></button>
              <button
                id="duplicateHive"
                data-op="copy"
                title="Duplicate hive"
                aria-label="Duplicate hive"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="8" y="8" width="13" height="13" rx="2" />
                  <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
                </svg>
              </button>
              <button
                id="openLocal"
                title="Open project or JSON"
                aria-label="Open project or JSON"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 19V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v3M3 19l2-8h17l-2 8z" />
                </svg>
              </button>
              <button
                id="shareImage"
                title="Export image"
                aria-label="Export image"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 15V3m-6 6 6-6 6 6M3 14v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4" />
                </svg>
              </button>
              <input
                id="localFile"
                type="file"
                hidden
                accept=".bssc,.json,application/json"
              />
            </div>
            <div className="slotLine">
              <div id="idleTitle"></div>
              <div id="selection" role="status" aria-live="polite" hidden></div>
            </div>
            <div id="slotActions" hidden>
              <button
                id="editStats"
                hidden
                title="Edit bee stats"
                aria-label="Edit bee stats"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
                </svg>
              </button>

              <button
                id="lockSlot"
                aria-label="Lock slot"
                aria-pressed="false"
                title="Lock slot"
              >
                <svg viewBox="0 0 24 24">
                  <rect x="5" y="10" width="14" height="11" rx="2" />
                  <path id="shackle" d="M8 10V7a4 4 0 0 1 8 0" />
                  <path d="M12 14v3" />
                </svg>
              </button>
              <button
                id="bin"
                title="Remove bee"
                aria-label="Remove selected bee"
              >
                <svg viewBox="0 0 24 24">
                  <path d="M3 6h18M9 6V3h6v3M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M10 10v7m4-7v7" />
                </svg>
              </button>
            </div>
          </div>
          <div id="stage">
            <div id="holdRing" aria-hidden="true" hidden></div>
            <div id="stashZone" hidden>
              <span>Store in Inventory</span>
            </div>
            <div id="brushStrip" hidden></div>
            <div id="delta" hidden role="status"></div>
            <div id="belt" role="toolbar" aria-label="Hive tools"></div>
            <div
              id="canvas"
              tabIndex={-1}
              aria-label="Hive. Arrow keys move, Enter selects, Shift adds bees, Alt removes them."
            >
              <svg
                id="board"
                role="group"
                viewBox="-64 -52 428 921"
                aria-label="Blue hive"
              ></svg>
            </div>
          </div>
          <footer>
            <div id="selectChips" hidden>
              <button data-select="multi">Multi</button>
              <button data-select="box">Box</button>
              <button id="clearSelection">Clear</button>
            </div>
            <span id="modeName"></span>
            <span role="status" id="status" aria-live="polite"></span>

            <button id="cancel" hidden>
              Cancel
            </button>
          </footer>
        </section>
        <aside id="links" aria-label="Inventory">
          <div className="row panelTitle">
            <button className="sheetGrip" aria-label="Close Inventory" />
            <h2>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M7 4.5l9 5M12 12v10" />
              </svg>
              Inventory
            </h2>
            <button
              id="selectStored"
              aria-pressed="false"
              aria-controls="stored"
            >
              Select
            </button>
          </div>
          <div
            id="nav6"
            className="panelTabs"
            role="group"
            aria-label="Inventory views"
          >
            <button id="c6" aria-pressed="true">
              Stored
            </button>
            <button id="a6" aria-pressed="false">
              Analytics
            </button>
          </div>
          <div id="stockActions">
            <button
              id="stockCount"
              popoverTarget="stockMore"
              aria-label="Inventory actions"
            ></button>
            <div id="stockMore" className="moreFilters" popover="auto">
              <button id="storeFrom">Store from hive</button>
              <button id="newGear">New Beequip</button>
            </div>
            <button
              id="inventoryGrid"
              className="viewSwitch"
              aria-controls="stored"
              aria-pressed="true"
            >
              grid
            </button>
            <button id="deleteStored" hidden>
              Delete
            </button>
          </div>
          <div id="stored" className="grid"></div>
          <div id="analysis6" hidden></div>
        </aside>
        <nav id="tools">
          <button id="pick">Catalog</button>
          <button id="hide">Hive</button>
          <button id="trace">Inventory</button>
        </nav>
      </main>
      <dialog id="inventoryDialog" aria-labelledby="inventoryTitle"></dialog>
      <div id="beeHint" role="tooltip" hidden></div>
      <div id="beeDetail" role="dialog" aria-labelledby="beeHeading" hidden>
        <button id="closeBee" aria-label="Close bee details">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5 5 19" />
          </svg>
        </button>
        <div id="beeProfile"></div>
      </div>
      <div id="gearReason" role="status" hidden></div>
      <div id="catalogDrag" aria-hidden="true" hidden></div>
      <div id="viewOptions" hidden>
        <button id="coords">Slot IDs</button>
        <button id="outlines">Combo outlines</button>
      </div>
      <div id="statPanel" role="dialog" aria-labelledby="statTitle" hidden>
        <div className="row">
          <span id="statTitle"></span>
          <button id="closeStat" aria-label="Close settings">
            <svg viewBox="0 0 24 24">
              <path d="M6 6l12 12M6 18 18 6" />
            </svg>
          </button>
        </div>
        <div id="statForm"></div>
      </div>
      <div id="picker" role="dialog" aria-labelledby="pickerTitle" hidden>
        <div className="row">
          <strong id="pickerTitle"></strong>
          <button id="closePicker" aria-label="Close">
            <svg viewBox="0 0 24 24">
              <path d="M6 6l12 12M6 18 18 6" />
            </svg>
          </button>
        </div>
        <input
          id="findBee"
          type="search"
          placeholder="Search bees"
          aria-label="Search replacement bees"
        />
        <div id="results"></div>
      </div>
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        id="defs"
      ></svg>
    </>
  );
}
