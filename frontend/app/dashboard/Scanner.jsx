import { useEffect, useState } from "react";
import { api } from "../../components/Session";
import foods from "../../data/foods.json";

function ScanOverlay() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep(value => (value + 1) % 100), 24);
    return () => clearInterval(timer);
  }, []);

  // Sweep back and forth while waiting, without implying a completion percentage.
  const position = 100 - Math.abs(50 - step) * 2;
  return (
    <div className="scanOverlay" aria-hidden="true">
      <div className="frame">
        <i /><i /><i /><i />
        <span className="scanBeam" style={{ top: position + "%" }} />
      </div>
    </div>
  );
}

export default function Scanner({ onAdd, busy }) {
  const [image, setImage] = useState("");
  const [dish, setDish] = useState("");
  const [grams, setGrams] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const food = foods.find(item => item.name === dish);
  const calories = food ? Math.round(food.kcal * grams / 100) : 0;

  useEffect(() => {
    if (!image) return;
    let cancelled = false;
    const started = Date.now();
    let revealTimer;

    async function predict() {
      try {
        // Read the sample and local photo previews the same way.
        const photo = await fetch(image);
        if (!photo.ok) throw new Error("Could not load this photo.");
        const form = new FormData();
        form.append("file", await photo.blob(), "meal");
        const data = await api("/predict", "POST", form);
        if (cancelled) return;
        // Count prediction time toward the two-second minimum.
        const remaining = Math.max(0, 2000 - (Date.now() - started));
        revealTimer = setTimeout(() => {
          setResult(data);
          if (!data.uncertain) choose(data.matches[0].name);
          setScanning(false);
        }, remaining);
      } catch (error) {
        if (cancelled) return;
        setNotice(error.message + " You can select a dish manually.");
        setScanning(false);
      }
    }

    predict();
    return () => {
      cancelled = true;
      clearTimeout(revealTimer);
      if (image.startsWith("blob:")) URL.revokeObjectURL(image);
    };
  }, [image]);

  function choose(name) {
    setDish(name);
    setGrams(foods.find(item => item.name === name)?.grams || "");
  }

  function scan(url) {
    setImage(url);
    setScanning(true);
    setResult(null);
    choose("");
    setNotice("");
  }

  function openPhoto(file) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10000000) {
      setNotice("Choose a JPG, PNG or WebP up to 10 MB.");
      return;
    }
    scan(URL.createObjectURL(file));
  }

  async function save(event) {
    event.preventDefault();
    if (!await onAdd({ name: dish, grams: Number(grams), calories })) {
      setNotice("Could not confirm the save. Check your diary before trying again.");
      return;
    }
    setImage("");
    setNotice(dish + " added to today’s meals.");
  }

  return (
    <section className="panel scanner" id="scanner">
      <div className="between"><h2>Food scanner</h2><small>Food-101</small></div>
      {!image ? <>
        <p>Choose a close-up of one dish. Your photo is processed on this computer.</p>
        <div className="scanCover">
          <div className="frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <label className="pill lime">
            Choose photo
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
              openPhoto(event.target.files[0]);
              event.target.value = "";
            }} />
          </label>
        </div>
        <button className="sample" onClick={() => scan("/salmon.png")}>Try a sample photo →</button>
      </> : <form onSubmit={save}>
        <div className="scanPreview" aria-busy={scanning}>
          <img src={image} alt="Meal preview" onError={() => {
            setImage("");
            setNotice("Could not display this image.");
          }} />
          {scanning && <ScanOverlay />}
        </div>
        {scanning && <p className="scanStatus" role="status">Scanning your meal…</p>}
        {result && <>
          <p role="status">{result.uncertain ? "Low confidence. Choose a match or correct it below." : "Check the suggested dish and portion before logging."}</p>
          <div className="matches">
            {result.matches.map(match => (
              <button key={match.name} type="button" aria-pressed={dish === match.name}
                onClick={() => choose(match.name)}>
                {match.name} <strong>{(match.confidence * 100).toFixed(1)}%</strong>
              </button>
            ))}
          </div>
        </>}
        {!scanning && <>
        <label htmlFor="dish">Food</label>
        <select id="dish" required value={dish} onChange={event => choose(event.target.value)}>
          <option value="">Choose a dish</option>
          {foods.map(item => <option key={item.name}>{item.name}</option>)}
        </select>
        <label htmlFor="portion">Portion in grams (adjust the default)</label>
        <input id="portion" required type="number" min="1" max="10000" value={grams}
          onChange={event => setGrams(event.target.value)} />
        {food && <p>{food.kcal} kcal per 100 g · Estimated from your portion, not measured from the photo.</p>}
        </>}
        <div className="between">
          {!scanning && <button disabled={busy} className="pill dark">Add meal{food && grams > 0 && grams <= 10000 ? " · " + calories + " kcal" : ""}</button>}
          <button type="button" onClick={() => { setImage(""); setNotice(""); }}>Cancel</button>
        </div>
      </form>}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}
