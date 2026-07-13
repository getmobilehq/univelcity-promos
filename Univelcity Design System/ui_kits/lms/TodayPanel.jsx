// Today panel — schedule + tasks
function TodayPanel() {
  const events = [
    { time: '09:00', t: 'Studio · React Performance', tag: 'Live', tagType: 'green' },
    { time: '11:30', t: 'Code review with Tunde', tag: '1:1' },
    { time: '14:00', t: 'Capstone working session', tag: 'Studio' },
    { time: '16:30', t: 'Hiring partner Q&A · Flutterwave', tag: 'Optional', tagType: 'neutral' },
  ];
  const tasks = [
    { t: 'Submit week 9 reflection', done: true },
    { t: 'Push capstone milestone 2', done: true },
    { t: 'Complete React Profiler exercise', done: false },
    { t: 'Schedule mock interview', done: false },
  ];
  return (
    <div className="lms-today">
      <div className="lms-today__col">
        <div className="lms-card">
          <div className="lms-card__head">
            <h3 className="uv-h5">Today</h3>
            <span className="uv-caption">4 events</span>
          </div>
          <ul className="lms-events">
            {events.map((e,i)=>(
              <li className="lms-event" key={i}>
                <span className="lms-event__time">{e.time}</span>
                <span className="lms-event__title">{e.t}</span>
                <span className={"uv-pill" + (e.tagType === 'green' ? " uv-pill--green" : e.tagType === 'neutral' ? " uv-pill--neutral" : "")}>{e.tag}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="lms-today__col">
        <div className="lms-card">
          <div className="lms-card__head">
            <h3 className="uv-h5">This week</h3>
            <span className="uv-caption">2 of 4 done</span>
          </div>
          <ul className="lms-tasks">
            {tasks.map((tk,i)=>(
              <li className={"lms-task" + (tk.done ? " is-done" : "")} key={i}>
                <span className="lms-task__check">
                  {tk.done && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>}
                </span>
                <span>{tk.t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
window.LmsTodayPanel = TodayPanel;
