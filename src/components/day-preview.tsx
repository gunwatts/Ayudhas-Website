"use client";

import { useState } from "react";

const paths = {
  Alarms:
    "M5 5 2 8M19 5l3 3M7 19l-2 3m12-3 2 3M12 8v5l3 1 M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  Tasks: "M20 12v8H4V4h11M9 10l3 3 9-10",
  Time: "M12 7v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  Finance: "M4 6h15V3L4 6v14h17V9H4m17 3h-6v5h6",
  Panchang: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10ZM18 3v6m-3-3h6",
  Lock: "M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 4v3",
  Notes: "M5 3h14v13l-5 5H5ZM9 8h6m-6 4h5",
  Water: "M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0c0-4-4-8-7-13Z",
  Backup: "M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l3 2",
  Sun: "M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v4M3 8l2 2m16-2-2 2",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}

const screens = [
  {
    name: "Alarms",
    label: "Sunrise · Hyderabad",
    value: "6:12",
    unit: "AM",
    rows: [
      ["Morning walk", "At sunrise"],
      ["Start work", "9:00 AM"],
      ["Read a book", "9:30 PM"],
    ],
  },
  {
    name: "Tasks",
    label: "Daily progress",
    value: "4 / 7",
    unit: "done",
    rows: [
      ["Morning walk", "Done"],
      ["Review budget", "12:00 PM"],
      ["Buy groceries", "5:30 PM"],
    ],
  },
  {
    name: "Time",
    label: "Today’s focus",
    value: "3:25",
    unit: "hrs",
    rows: [
      ["Design", "2h 15m"],
      ["Reading", "45m"],
      ["Planning", "25m"],
    ],
  },
  {
    name: "Finance",
    label: "This month",
    value: "₹8,450",
    unit: "left",
    rows: [
      ["Income", "₹15,000"],
      ["Expenses", "₹6,550"],
      ["Groceries", "₹1,200"],
    ],
  },
  {
    name: "Panchang",
    label: "Sunset · Hyderabad",
    value: "6:18",
    unit: "PM",
    rows: [
      ["Sunrise", "6:12 AM"],
      ["Moon phase", "Waxing"],
      ["Tithi", "Panchami"],
    ],
  },
] as const;

export function DayPreview() {
  const [index, setIndex] = useState(0);
  const screen = screens[index];
  return (
    <div
      className="demo"
      role="group"
      aria-label="Interactive Ayudhas Pro preview with sample data"
    >
      <div className="handset">
        <div className="topline">
          <strong>{screen.name}</strong>
          <span aria-hidden>•••</span>
        </div>
        <div key={index} className="face" aria-live="polite">
          <div className="dial">
            <Icon name={index === 0 ? "Sun" : screen.name} />
            <strong>
              {screen.value} <small>{screen.unit}</small>
            </strong>
            <span>{screen.label}</span>
          </div>
          {screen.rows.map(([title, time], i) => (
            <div className="readout" key={title}>
              <Icon name={screen.name} />
              <div>
                {title}
                <small>{time}</small>
              </div>
              {index === 0 && <i className={i === 2 ? "off" : ""} />}
            </div>
          ))}
        </div>
        <div className="dock">
          {screens.map(({ name }, i) => (
            <button
              type="button"
              key={name}
              aria-label={"Preview " + name}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              <Icon name={name} />
              {name}
            </button>
          ))}
        </div>
      </div>
      <span className="try">Tap a tab to explore</span>
    </div>
  );
}
