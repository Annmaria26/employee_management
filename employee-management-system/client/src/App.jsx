import { useEffect, useMemo, useState } from "react";
import { Search, Plus, Users, Building2, BriefcaseBusiness, Pencil, Trash2, X, LoaderCircle } from "lucide-react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const blank = { name: "", email: "", department: "", position: "", phone: "", startDate: "" };

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function initials(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadEmployees(query = search) {
    setLoading(true);
    try {
      const data = await request(`/employees${query ? `?search=${encodeURIComponent(query)}` : ""}`);
      setEmployees(data);
      setError("");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadEmployees(""); }, []);
  useEffect(() => {
    const timer = setTimeout(() => loadEmployees(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const departments = useMemo(() => new Set(employees.map((e) => e.department)).size, [employees]);

  function openAdd() { setEditing(null); setForm(blank); setError(""); setModal(true); }
  function openEdit(employee) {
    setEditing(employee._id);
    setForm({ name: employee.name, email: employee.email, department: employee.department,
      position: employee.position, phone: employee.phone || "",
      startDate: employee.startDate ? employee.startDate.slice(0, 10) : "" });
    setError(""); setModal(true);
  }

  async function saveEmployee(event) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      await request(editing ? `/employees/${editing}` : "/employees", {
        method: editing ? "PUT" : "POST", body: JSON.stringify(form)
      });
      setModal(false);
      setNotice(editing ? "Employee updated successfully" : "Employee added successfully");
      await loadEmployees(search);
      setTimeout(() => setNotice(""), 2800);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function deleteEmployee(employee) {
    if (!window.confirm(`Delete ${employee.name} from the employee list?`)) return;
    try {
      await request(`/employees/${employee._id}`, { method: "DELETE" });
      setNotice("Employee deleted");
      await loadEmployees(search);
      setTimeout(() => setNotice(""), 2800);
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><Users size={19}/></span> people<span>desk</span></a>
        <div className="topbar-note">PEOPLE OPERATIONS</div>
      </header>

      <section className="page">
        <div className="page-heading">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>Employees</h1>
            <p className="subheading">Manage your team and keep employee information organized.</p>
          </div>
          <button className="primary-btn" onClick={openAdd}><Plus size={17}/> Add employee</button>
        </div>

        <div className="stats-grid">
          <article className="stat-card"><div className="stat-icon purple"><Users size={19}/></div><div><p>Total employees</p><strong>{employees.length}</strong></div></article>
          <article className="stat-card"><div className="stat-icon blue"><Building2 size={19}/></div><div><p>Departments</p><strong>{departments}</strong></div></article>
          <article className="stat-card"><div className="stat-icon green"><BriefcaseBusiness size={19}/></div><div><p>Showing</p><strong>{employees.length}</strong></div></article>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <div><h2>Team directory</h2><p>A list of everyone in your organization</p></div>
            <label className="search-box"><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employees..." /></label>
          </div>

          {notice && <div className="notice">{notice}</div>}
          {error && !modal && <div className="error-banner">{error}</div>}

          <div className="table-wrap">
            <table>
              <thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>POSITION</th><th>START DATE</th><th></th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan="5" className="state-cell"><LoaderCircle className="spin" size={20}/> Loading employees...</td></tr>
                : employees.length === 0 ? <tr><td colSpan="5" className="state-cell"><div className="empty-icon"><Users size={22}/></div><strong>No employees found</strong><span>{search ? "Try another search term." : "Add your first employee to get started."}</span></td></tr>
                : employees.map((employee) => <tr key={employee._id}>
                  <td><div className="person-cell"><span className="avatar">{initials(employee.name)}</span><span><strong>{employee.name}</strong><small>{employee.email}</small></span></div></td>
                  <td><span className="department-pill">{employee.department}</span></td>
                  <td className="position-cell">{employee.position}</td>
                  <td className="date-cell">{employee.startDate ? new Date(employee.startDate).toLocaleDateString() : "—"}</td>
                  <td><div className="row-actions"><button aria-label={`Edit ${employee.name}`} onClick={() => openEdit(employee)}><Pencil size={16}/></button><button aria-label={`Delete ${employee.name}`} onClick={() => deleteEmployee(employee)}><Trash2 size={16}/></button></div></td>
                </tr>)}
              </tbody>
            </table>
          </div>
          <div className="panel-footer">Showing {employees.length} {employees.length === 1 ? "employee" : "employees"}</div>
        </section>
        <footer>PeopleDesk <span>·</span> Employee management made simple</footer>
      </section>

      {modal && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setModal(false)}>
        <section className="modal">
          <div className="modal-heading"><div><p className="eyebrow">{editing ? "UPDATE RECORD" : "NEW RECORD"}</p><h2>{editing ? "Edit employee" : "Add employee"}</h2></div><button className="close-btn" onClick={() => setModal(false)}><X size={19}/></button></div>
          <form onSubmit={saveEmployee}>
            <div className="form-grid">
              <label>Full name *<input required maxLength="100" value={form.name} onChange={(e) => setForm({...form, name:e.target.value})} placeholder="e.g. Alex Morgan"/></label>
              <label>Email address *<input required type="email" value={form.email} onChange={(e) => setForm({...form, email:e.target.value})} placeholder="alex@company.com"/></label>
              <label>Department *<input required value={form.department} onChange={(e) => setForm({...form, department:e.target.value})} placeholder="e.g. Engineering"/></label>
              <label>Job title *<input required value={form.position} onChange={(e) => setForm({...form, position:e.target.value})} placeholder="e.g. Product Designer"/></label>
              <label>Phone number<input value={form.phone} onChange={(e) => setForm({...form, phone:e.target.value})} placeholder="Optional"/></label>
              <label>Start date<input type="date" value={form.startDate} onChange={(e) => setForm({...form, startDate:e.target.value})}/></label>
            </div>
            {error && <div className="error-banner">{error}</div>}
            <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(false)}>Cancel</button><button className="primary-btn" disabled={saving}>{saving && <LoaderCircle className="spin" size={16}/>} {editing ? "Save changes" : "Add employee"}</button></div>
          </form>
        </section>
      </div>}
    </main>
  );
}
