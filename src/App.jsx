
import React, { useState } from 'react';

export default function App() {
  const [medicines, setMedicines] = useState([]);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('08:00');

  const addMedicine = (e) => {
    e.preventDefault();

    if (!name.trim() || !dosage.trim()) return;

    setMedicines([
      ...medicines,
      {
        id: Date.now(),
        name,
        dosage,
        time,
        taken: false
      }
    ]);

    setName('');
    setDosage('');
    setTime('08:00');
  };

  const toggleTaken = (id) => {
    setMedicines(medicines.map(medicine =>
      medicine.id === id
        ? { ...medicine, taken: !medicine.taken }
        : medicine
    ));
  };

  const deleteMedicine = (id) => {
    setMedicines(medicines.filter(m => m.id !== id));
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>💊 Medicine Reminder</h1>
          <p>Your personal health companion</p>
        </div>
        <span className="status">● Dashboard</span>
      </header>

      <section className="welcome">
        <h2>Welcome Back!</h2>
        <p>Stay healthy. Never miss your medicines.</p>
      </section>

      <section className="stats">
        <div className="stat-card">
          <h3>{medicines.length}</h3>
          <p>Total Medicines</p>
        </div>

        <div className="stat-card">
          <h3>{medicines.filter(m => m.taken).length}</h3>
          <p>Medicines Taken</p>
        </div>

        <div className="stat-card">
          <h3>{medicines.filter(m => !m.taken).length}</h3>
          <p>Pending Medicines</p>
        </div>
      </section>

      <section className="card">
        <h2>➕ Add New Medicine</h2>

        <form onSubmit={addMedicine}>
          <label>Medicine Name</label>
          <input
            type="text"
            placeholder="Enter medicine name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <label>Dosage</label>
          <input
            type="text"
            placeholder="Example: 1 tablet"
            value={dosage}
            onChange={e => setDosage(e.target.value)}
            required
          />

          <label>Reminder Time</label>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            required
          />

          <button type="submit">Add Medicine</button>
        </form>
      </section>

      <section className="card">
        <h2>📅 My Medicine Schedule</h2>

        {medicines.length === 0 ? (
          <p className="empty">
            No medicines added yet. Add your first medicine!
          </p>
        ) : (
          medicines.map(medicine => (
            <div className="medicine" key={medicine.id}>
              <div>
                <h3>{medicine.name}</h3>
                <p>{medicine.dosage} · {medicine.time}</p>
                <span className={medicine.taken ? 'taken' : 'pending'}>
                  {medicine.taken ? 'Taken ✓' : 'Pending'}
                </span>
              </div>

              <div className="actions">
                <button onClick={() => toggleTaken(medicine.id)}>
                  {medicine.taken ? 'Undo' : 'Mark Taken'}
                </button>

                <button
                  className="delete"
                  onClick={() => deleteMedicine(medicine.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <footer>
        Medicine Reminder © 2026
      </footer>
    </div>
  );
}
