import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("customer@swiftparcel.test");
  const [password, setPassword] = useState("Customer123!");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "register") {
        await api.post("/auth/register", { name, email, password });
      }
      const customer = await login(email, password);
      navigate(customer.role === "agent" ? "/agent" : "/book", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in. Please check your details.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel authPanel">
    <p className="eyebrow">COURIER BOOKING & TRACKING</p>
    <h1>{mode === "login" ? "Welcome to SwiftParcel" : "Create your customer account"}</h1>
    <p className="muted">Book a delivery, track its progress, and manage your parcels.</p>
    <form onSubmit={submit}>
      {mode === "register" && <label>Name<input value={name} onChange={event => setName(event.target.value)} required /></label>}
      <label>Email<input type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
      <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} required /></label>
      <button type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Register"}</button>
    </form>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="textButton" onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}>
      {mode === "login" ? "New here? Register as a customer" : "Already registered? Sign in"}
    </button>
    <div className="demoBox">
      <strong>Demo accounts</strong>
      <span>Customer: customer@swiftparcel.test / Customer123!</span>
      <span>Agent: agent@swiftparcel.test / Agent123!</span>
    </div>
  </section>;
}
