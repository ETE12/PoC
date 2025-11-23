function ProgressBar({ value, step, steps }) {
  return (
    <>
      <div className="progress-header">
        <span style={{ fontSize: "0.8rem" }}>
          Paso {step + 1} de {steps.length}: {steps[step]}
        </span>
        <span style={{ fontSize: "0.78rem" }}>{value}%</span>
      </div>
      <div className="progress-steps">
        {steps.map((label, idx) => (
          <span
            key={label}
            className={
              "progress-step" + (idx === step ? " active" : idx < step ? " active" : "")
            }
          >
            {idx + 1}. {label}
          </span>
        ))}
      </div>
      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${value}%` }} />
      </div>
    </>
  );
}

export default ProgressBar;
