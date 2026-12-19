import React, { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000";

const games = [
  "Cricket",
  "Volleyball",
  "Kabaddi",
  "Chess",
  "Carrom Board",
  "Table Tennis"
];

function App() {
  const [page, setPage] = useState("register");
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [gameFilter, setGameFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    name: "",
    rollNo: "",
    department: "",
    year: "",
    phone: "",
    game: "",
    type: ""
  };

  const [form, setForm] = useState(emptyForm);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Student Registration
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(
        "Registration Successful! Your game registration is confirmed."
      );

      setForm(emptyForm);

    } catch (error) {
      setMessage(error.message || "Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Students
  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API}/registrations`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setStudents(data);

    } catch (error) {
      alert(error.message || "Unable to load registrations");
    }
  };

  useEffect(() => {
    if (page === "admin") {
      fetchStudents();
    }
  }, [page]);

  // Search and Filter
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(search.toLowerCase());

    const matchesGame =
      gameFilter === "All" || student.game === gameFilter;

    return matchesSearch && matchesGame;
  });

  const individualCount = students.filter(
    s => s.type === "Individual"
  ).length;

  const teamCount = students.filter(
    s => s.type === "Team"
  ).length;

  return (
    <div className="app">

      <header className="header">
        <h1>🎉 College Annual Day 2026</h1>
        <p>Game Registration & Management System</p>
      </header>

      <nav className="navbar">
        <button onClick={() => {
          setPage("register");
          setMessage("");
        }}>
          Student Registration
        </button>

        <button onClick={() => setPage("admin")}>
          Admin Dashboard
        </button>
      </nav>

      {page === "register" ? (

        <section className="card">

          <h2>Student Game Registration</h2>

          <form onSubmit={handleSubmit}>

            <label>Student Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              maxLength="80"
              required
            />

            <label>Roll Number</label>
            <input
              type="text"
              name="rollNo"
              placeholder="Enter roll number"
              value={form.rollNo}
              onChange={handleChange}
              maxLength="30"
              required
            />

            <label>Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="AIML">AIML</option>
              <option value="CSM">CSM</option>
            </select>

            <label>Academic Year</label>
            <select
              name="year"
              value={form.year}
              onChange={handleChange}
              required
            >
              <option value="">Select Year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>

            <label>Mobile Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter 10-digit mobile number"
              value={form.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <label>Select Game</label>
            <select
              name="game"
              value={form.game}
              onChange={handleChange}
              required
            >
              <option value="">Choose Game</option>

              {games.map((game) => (
                <option key={game} value={game}>
                  {game}
                </option>
              ))}
            </select>

            <label>Participation Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              required
            >
              <option value="">Select Participation</option>
              <option value="Individual">Individual</option>
              <option value="Team">Team</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="register-btn"
            >
              {loading ? "Registering..." : "Register Now"}
            </button>

          </form>

          {message && (
            <div className="message">
              {message}
            </div>
          )}

        </section>

      ) : (

        <section className="dashboard">

          <h2>Admin Dashboard</h2>

          <div className="stats">

            <div className="stat">
              <h3>{students.length}</h3>
              <p>Total Registrations</p>
            </div>

            <div className="stat">
              <h3>{individualCount}</h3>
              <p>Individual</p>
            </div>

            <div className="stat">
              <h3>{teamCount}</h3>
              <p>Team</p>
            </div>

          </div>

          <div className="filters">

            <input
              type="text"
              placeholder="Search name or roll number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={gameFilter}
              onChange={(e) => setGameFilter(e.target.value)}
            >
              <option value="All">All Games</option>

              {games.map((game) => (
                <option key={game} value={game}>
                  {game}
                </option>
              ))}
            </select>

            <button onClick={fetchStudents}>
              Refresh
            </button>

          </div>

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Name</th>
                  <th>Roll Number</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Mobile</th>
                  <th>Game</th>
                  <th>Type</th>
                </tr>
              </thead>

              <tbody>

                {filteredStudents.map((student, index) => (

                  <tr key={student._id}>
                    <td>{index + 1}</td>
                    <td>{student.name}</td>
                    <td>{student.rollNo}</td>
                    <td>{student.department}</td>
                    <td>{student.year}</td>
                    <td>{student.phone}</td>
                    <td>{student.game}</td>
                    <td>{student.type}</td>
                  </tr>

                ))}

              </tbody>

            </table>

            {filteredStudents.length === 0 && (
              <p className="no-data">
                No registrations found.
              </p>
            )}

          </div>

        </section>

      )}

      <footer>
        <p>
          © 2026 College Annual Day |
          All Rights Reserved
        </p>
      </footer>

    </div>
  );
}

export default App;