import { useEffect, useState } from "react";
import { api } from "../components/Session";

export default function useMeals() {
  const [meals, setMeals] = useState([]);
  const [status, setStatus] = useState("Loading diary…");
  const [busy, setBusy] = useState(true);
  const [loaded, setLoaded] = useState(false);

  async function loadMeals() {
    setBusy(true);
    setStatus("Loading diary…");
    try {
      setMeals(await api("/meals"));
      setLoaded(true);
      setStatus("");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { loadMeals(); }, []);

  async function saveMeal(method, meal, id = null) {
    if (busy || !loaded) return false;
    setBusy(true);
    try {
      const path = id === null ? "/meals" : "/meals/" + id;
      setMeals(await api(path, method, meal));
      setStatus("");
      return true;
    } catch (error) {
      setStatus(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { meals, saveMeal, status, busy, loaded, loadMeals };
}
