import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE =
  (import.meta as any).env?.VITE_API_BASE_URL ?? "https://localhost:7189";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const msg = data?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

type Coach = {
  coachId: number;
  fullName: string;
  email: string;
  phone?: string | null;
  isActive?: number | null;
};

type TrainingPlan = {
  planId: number;
  coachId: number;
  title: string;
  category?: string | null;
  description?: string | null;
  priceHuf: number;
  isPublished?: number | null;
};

type Purchase = {
  clientId: number;
  planId: number;
  purchasedAt: string;
  pricePaidHuf: number;
  status: string;
};

export default function App() {
  const [error, setError] = useState<string>("");

  // Health
  const [health, setHealth] = useState<any>(null);

  // Coaches
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [coachName, setCoachName] = useState("");
  const [coachEmail, setCoachEmail] = useState("");
  const [coachPhone, setCoachPhone] = useState("");

  // Plans
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [category, setCategory] = useState("");
  const [coachIdFilter, setCoachIdFilter] = useState("");

  // Auth
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");

  const [logEmail, setLogEmail] = useState("");
  const [logPass, setLogPass] = useState("");

  const [authResponse, setAuthResponse] = useState<any>(null);

  // Purchases
  const [clientId, setClientId] = useState("");
  const [buyPlanId, setBuyPlanId] = useState("");
  const [purchases, setPurchases] = useState<Purchase[]>([]);

  const coachOptions = useMemo(
    () => [...coaches].sort((a, b) => a.fullName.localeCompare(b.fullName)),
    [coaches]
  );

  async function loadHealth() {
    setError("");
    try {
      const data = await api<any>("/api/health/db");
      setHealth(data);
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function loadCoaches() {
    setError("");
    try {
      const data = await api<{ result?: Coach[] }>("/api/coaches");
      setCoaches(data.result ?? []);
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function loadPlans() {
    setError("");
    try {
      const qs = new URLSearchParams();
      if (category) qs.set("category", category);
      if (coachIdFilter) qs.set("coachId", coachIdFilter);

      const path =
        qs.toString().length > 0
          ? `/api/trainingplans?${qs.toString()}`
          : "/api/trainingplans";

      const data = await api<{ result?: TrainingPlan[] }>(path);
      setPlans(data.result ?? []);
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function createCoach() {
    setError("");
    try {
      await api<any>("/api/coaches", {
        method: "POST",
        body: JSON.stringify({
          fullName: coachName,
          email: coachEmail,
          phone: coachPhone || undefined,
          isActive: 1,
        }),
      });
      setCoachName("");
      setCoachEmail("");
      setCoachPhone("");
      await loadCoaches();
      alert("Edző létrehozva.");
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function register() {
    setError("");
    try {
      const data = await api<any>("/api/clients/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: regName,
          email: regEmail,
          password: regPass,
        }),
      });
      setAuthResponse(data);
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function login() {
    setError("");
    try {
      const data = await api<any>("/api/clients/login", {
        method: "POST",
        body: JSON.stringify({
          email: logEmail,
          password: logPass,
        }),
      });
      setAuthResponse(data);
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function buy() {
    setError("");
    try {
      if (!clientId || !buyPlanId) {
        alert("Kell a clientId és a planId is.");
        return;
      }
      await api<any>("/api/purchases", {
        method: "POST",
        body: JSON.stringify({
          clientId: Number(clientId),
          planId: Number(buyPlanId),
        }),
      });
      alert("Vásárlás OK");
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  async function loadPurchases() {
    setError("");
    try {
      if (!clientId) {
        alert("Add meg a clientId-t.");
        return;
      }
      const data = await api<{ result?: Purchase[] }>(
        `/api/purchases/client/${Number(clientId)}`
      );
      setPurchases(data.result ?? []);
    } catch (e: any) {
      setError(e?.message ?? "Ismeretlen hiba");
    }
  }

  useEffect(() => {
    loadHealth();
    loadCoaches();
    loadPlans();
  }, []);

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>RMB Coaching – egyszerű API teszt oldal</h1>
          <p className="muted">
            API base: <code>{API_BASE}</code>
          </p>
        </div>
        <div className="row">
          <button onClick={loadHealth}>Health</button>
          <button onClick={loadCoaches}>Edzők frissítés</button>
          <button onClick={loadPlans}>Tervek frissítés</button>
        </div>
      </header>

      {error ? (
        <div className="error">
          <b>Hiba:</b> {error}
        </div>
      ) : null}

      <div className="grid">
        <section className="card">
          <h2>Health</h2>
          <pre className="pre">{JSON.stringify(health, null, 2)}</pre>
        </section>

        <section className="card">
          <h2>Edzők</h2>
          <div className="form">
            <input
              placeholder="Név"
              value={coachName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCoachName(e.target.value)
              }
            />
            <input
              placeholder="Email"
              value={coachEmail}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCoachEmail(e.target.value)
              }
            />
            <input
              placeholder="Telefon (opcionális)"
              value={coachPhone}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCoachPhone(e.target.value)
              }
            />
            <button onClick={createCoach} disabled={!coachName || !coachEmail}>
              Új edző létrehozása
            </button>
          </div>

          <div className="list">
            {coaches.map((c) => (
              <div key={c.coachId} className="item">
                <div>
                  <b>{c.fullName}</b>
                  <div className="muted">{c.email}</div>
                </div>
                <div className="pill">#{c.coachId}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Edzéstervek</h2>
          <div className="form">
            <input
              placeholder="Kategória (category)"
              value={category}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCategory(e.target.value)
              }
            />
            <select
              value={coachIdFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setCoachIdFilter(e.target.value)
              }
            >
              <option value="">(bármely edző)</option>
              {coachOptions.map((c) => (
                <option key={c.coachId} value={String(c.coachId)}>
                  {c.fullName}
                </option>
              ))}
            </select>
            <button onClick={loadPlans}>Szűrés</button>
          </div>

          <div className="list">
            {plans.map((p) => (
              <div key={p.planId} className="item">
                <div>
                  <b>{p.title}</b>
                  <div className="muted">
                    coachId: {p.coachId} • {p.category ?? "n/a"} •{" "}
                    {p.priceHuf} HUF
                  </div>
                </div>
                <div className="pill">#{p.planId}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Regisztráció / Login</h2>

          <div className="twoCols">
            <div>
              <h3>Register</h3>
              <div className="form">
                <input
                  placeholder="Teljes név"
                  value={regName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRegName(e.target.value)
                  }
                />
                <input
                  placeholder="Email"
                  value={regEmail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRegEmail(e.target.value)
                  }
                />
                <input
                  placeholder="Jelszó"
                  type="password"
                  value={regPass}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setRegPass(e.target.value)
                  }
                />
                <button onClick={register} disabled={!regName || !regEmail || !regPass}>
                  Regisztráció
                </button>
              </div>
            </div>

            <div>
              <h3>Login</h3>
              <div className="form">
                <input
                  placeholder="Email"
                  value={logEmail}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setLogEmail(e.target.value)
                  }
                />
                <input
                  placeholder="Jelszó"
                  type="password"
                  value={logPass}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setLogPass(e.target.value)
                  }
                />
                <button onClick={login} disabled={!logEmail || !logPass}>
                  Belépés
                </button>
              </div>
            </div>
          </div>

          <h3>Válasz</h3>
          <pre className="pre">{JSON.stringify(authResponse, null, 2)}</pre>
        </section>

        <section className="card">
          <h2>Vásárlások</h2>
          <div className="form">
            <input
              placeholder="clientId"
              value={clientId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setClientId(e.target.value)
              }
            />
            <input
              placeholder="planId (vásárláshoz)"
              value={buyPlanId}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setBuyPlanId(e.target.value)
              }
            />
            <div className="row">
              <button onClick={buy}>Vásárlás</button>
              <button onClick={loadPurchases}>Vásárlások lekérése</button>
            </div>
          </div>

          <pre className="pre">{JSON.stringify(purchases, null, 2)}</pre>
        </section>
      </div>
    </div>
  );
}
