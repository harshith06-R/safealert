import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [contacts, setContacts] = useState([]);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState("sos"); // sos | contacts | history
  const [sosStatus, setSosStatus] = useState(null); // null | loading | success | error
  const [newContact, setNewContact] = useState({ name: "", email: "", phone: "" });
  const [addingContact, setAddingContact] = useState(false);
  const [contactMsg, setContactMsg] = useState("");

  useEffect(() => {
    fetchContacts();
    fetchHistory();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await api.get("/contacts");
      setContacts(res.data);
    } catch {}
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get("/sos/history");
      setHistory(res.data);
    } catch {}
  };

  const triggerSOS = async () => {
    setSosStatus("loading");
    let latitude = null, longitude = null;

    try {
      const pos = await new Promise((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
      );
      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;
    } catch {}

    try {
      await api.post("/sos/trigger", {
        latitude,
        longitude,
        message: "SOS! I need immediate help! Please contact me or call emergency services.",
      });
      setSosStatus("success");
      fetchHistory();
      setTimeout(() => setSosStatus(null), 4000);
    } catch (err) {
      setSosStatus(err.response?.data?.error || "Failed to send SOS.");
      setTimeout(() => setSosStatus(null), 4000);
    }
  };

  const addContact = async () => {
    if (!newContact.name || !newContact.email) {
      setContactMsg("Name and email are required.");
      return;
    }
    setAddingContact(true);
    try {
      await api.post("/contacts", newContact);
      setNewContact({ name: "", email: "", phone: "" });
      setContactMsg("✅ Contact added!");
      fetchContacts();
    } catch (err) {
      setContactMsg(err.response?.data?.error || "Failed to add contact.");
    } finally {
      setAddingContact(false);
      setTimeout(() => setContactMsg(""), 3000);
    }
  };

  const deleteContact = async (id) => {
    await api.delete(`/contacts/${id}`);
    fetchContacts();
  };

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🚨</span>
          <span className="text-xl font-bold">SafeAlert</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm hidden sm:block">Hi, {user?.name}</span>
          <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-400 transition">
            Logout
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 bg-gray-900">
        {["sos", "contacts", "history"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-medium capitalize transition ${
              tab === t ? "text-red-400 border-b-2 border-red-500" : "text-gray-400 hover:text-white"
            }`}
          >
            {t === "sos" ? "🆘 SOS" : t === "contacts" ? "👥 Contacts" : "📋 History"}
          </button>
        ))}
      </div>

      <main className="max-w-lg mx-auto px-4 py-8">
        {/* SOS Tab */}
        {tab === "sos" && (
          <div className="flex flex-col items-center gap-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Emergency SOS</h2>
              <p className="text-gray-400 text-sm">
                Press the button below to instantly alert your trusted contacts with your location.
              </p>
            </div>

            {/* Big SOS Button */}
            <button
              onClick={triggerSOS}
              disabled={sosStatus === "loading"}
              className={`w-52 h-52 rounded-full text-white font-black text-4xl shadow-2xl transition-all duration-200 active:scale-95
                ${sosStatus === "loading"
                  ? "bg-orange-500 animate-pulse scale-105"
                  : "bg-red-600 hover:bg-red-500 shadow-red-900 hover:scale-105 hover:shadow-red-800"
                }`}
            >
              {sosStatus === "loading" ? "..." : "SOS"}
            </button>

            {sosStatus === "success" && (
              <div className="w-full bg-green-900/40 border border-green-700 text-green-300 rounded-xl px-4 py-3 text-center">
                ✅ Alert sent to {contacts.length} contact(s)!
              </div>
            )}
            {sosStatus && sosStatus !== "loading" && sosStatus !== "success" && (
              <div className="w-full bg-red-900/40 border border-red-700 text-red-300 rounded-xl px-4 py-3 text-center">
                ❌ {sosStatus}
              </div>
            )}

            <div className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4">
              <p className="text-gray-400 text-sm text-center">
                📍 Your live location will be attached automatically<br />
                📧 Email alerts will be sent to {contacts.length} contact(s)
              </p>
            </div>
          </div>
        )}

        {/* Contacts Tab */}
        {tab === "contacts" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">Trusted Contacts</h2>

            {/* Add Contact Form */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-semibold text-gray-300">Add New Contact</h3>
              <input
                placeholder="Name *"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition text-sm"
              />
              <input
                placeholder="Email *"
                type="email"
                value={newContact.email}
                onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition text-sm"
              />
              <input
                placeholder="Phone (optional)"
                value={newContact.phone}
                onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition text-sm"
              />
              {contactMsg && (
                <p className={`text-sm ${contactMsg.startsWith("✅") ? "text-green-400" : "text-red-400"}`}>
                  {contactMsg}
                </p>
              )}
              <button
                onClick={addContact}
                disabled={addingContact}
                className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-xl transition text-sm"
              >
                {addingContact ? "Adding..." : "Add Contact"}
              </button>
            </div>

            {/* Contact List */}
            <div className="space-y-3">
              {contacts.length === 0 ? (
                <p className="text-gray-500 text-center py-6">No contacts yet. Add up to 5 trusted contacts.</p>
              ) : (
                contacts.map((c) => (
                  <div key={c.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-gray-400 text-sm">{c.email}</p>
                      {c.phone && <p className="text-gray-500 text-xs">{c.phone}</p>}
                    </div>
                    <button
                      onClick={() => deleteContact(c.id)}
                      className="text-red-500 hover:text-red-400 text-sm transition"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* History Tab */}
        {tab === "history" && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Alert History</h2>
            {history.length === 0 ? (
              <p className="text-gray-500 text-center py-6">No SOS alerts sent yet.</p>
            ) : (
              history.map((alert) => (
                <div key={alert.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-red-400 font-semibold text-sm">🚨 SOS Alert</span>
                      <p className="text-gray-300 text-sm mt-1">{alert.message}</p>
                      {alert.latitude && (
                        <a
                          href={`https://maps.google.com/?q=${alert.latitude},${alert.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-400 text-xs hover:underline"
                        >
                          📍 View Location
                        </a>
                      )}
                    </div>
                    <span className="text-gray-500 text-xs whitespace-nowrap ml-4">
                      {new Date(alert.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
