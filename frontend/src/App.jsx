



import { useState, useEffect } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const emptyForm = {
  name: "",
  email: "",
  course: "",
};

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);

  // Display success or error message
  const notify = (text, error = false) => {
    setMessage(text);
    setIsError(error);
  };

  // Fetch students
  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_URL}/students`);

      if (!response.ok) {
        throw new Error("Unable to fetch students");
      }

      const data = await response.json();
      setStudents(data);

    } catch (error) {
      notify(error.message, true);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const isEditing = editingId !== null;

    const url = isEditing
      ? `${API_URL}/students/${editingId}`
      : `${API_URL}/students`;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Operation failed");
      }

      notify(
        isEditing
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);
      await fetchStudents();

    } catch (error) {
      notify(error.message, true);
    } finally {
      setSaving(false);
    }
  };

  // Edit student
  const editStudent = (student) => {
    setEditingId(student.id);

    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  };

  // Delete student
  const deleteStudent = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/students/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Delete failed");
      }

      if (editingId === id) {
        cancelEdit();
      }

      notify("Student deleted successfully!");
      await fetchStudents();

    } catch (error) {
      notify(error.message, true);
    }
  };

  // Search students
  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalCourses = new Set(
    students.map((student) => student.course)
  ).size;

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}
      <header className="bg-blue-950 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold">
            Student Management System
          </h1>
          <p className="text-blue-200 mt-2">
            Manage student records efficiently
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">

        {/* Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">Total Students</p>
            <h2 className="text-3xl font-bold text-blue-900">
              {students.length}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">Total Courses</p>
            <h2 className="text-3xl font-bold text-green-700">
              {totalCourses}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-gray-500">Search Results</p>
            <h2 className="text-3xl font-bold text-purple-700">
              {filteredStudents.length}
            </h2>
          </div>

        </div>

        {/* Registration Form */}
        <div className="bg-white rounded-xl shadow p-6 mb-8">

          <h2 className="text-xl font-bold mb-5">
            {editingId !== null
              ? "Update Student"
              : "Add New Student"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block mb-2 font-medium">
                Student Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter student name"
                className="w-full border border-gray-300 rounded-lg p-3"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
                className="w-full border border-gray-300 rounded-lg p-3"
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Course
              </label>
              <select
                name="course"
                value={form.course}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-3"
                required
              >
                <option value="">Select Course</option>
                <option value="MSc CS">MSc CS</option>
                <option value="BSc CS">BSc CS</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
                <option value="BCom">BCom</option>
              </select>
            </div>

            <div className="flex gap-3">

              <button
                type="submit"
                disabled={saving}
                className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Student"
                    : "Add Student"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="bg-gray-200 px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

          {message && (
            <div
              className={`mt-4 p-3 rounded-lg ${
                isError
                  ? "bg-red-100 text-red-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {message}
            </div>
          )}

        </div>

        {/* Student Records */}
        <div className="bg-white rounded-xl shadow p-6">

          <h2 className="text-xl font-bold mb-4">
            Student Records
          </h2>

          <input
            type="text"
            placeholder="Search by name, email or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-3 mb-5"
          />

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-blue-950 text-white">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="p-3">{student.id}</td>
                    <td className="p-3">{student.name}</td>
                    <td className="p-3">{student.email}</td>
                    <td className="p-3">{student.course}</td>

                    <td className="p-3">
                      <div className="flex gap-2">

                        <button
                          onClick={() => editStudent(student)}
                          className="bg-amber-500 text-white px-4 py-2 rounded-lg"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteStudent(student.id)}
                          className="bg-red-600 text-white px-4 py-2 rounded-lg"
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center text-gray-500 p-6"
                    >
                      No students found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </div>

      </main>

      <footer className="text-center text-gray-500 p-6">
        Student Management System | React + Node.js + PostgreSQL
      </footer>

    </div>
  );
}

export default App;


// import { useState, useEffect } from "react";

// function App() {
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [course, setCourse] = useState("");
//   const [students, setStudents] = useState([]);
//   const [message, setMessage] = useState("");

//   const API_URL =
//     import.meta.env.VITE_API_URL || "http://localhost:5000";

//   // Fetch students from database
//   const fetchStudents = async () => {
//     try {
//       const response = await fetch(`${API_URL}/students`);

//       if (!response.ok) {
//         throw new Error("Unable to fetch students");
//       }

//       const data = await response.json();
//       setStudents(data);
//     } catch (error) {
//       setMessage(error.message);
//     }
//   };

//   useEffect(() => {
//     fetchStudents();
//   }, []);

//   // Add student to database
//   const addStudent = async (e) => {
//     e.preventDefault();

//     try {
//       const response = await fetch(`${API_URL}/students`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           name,
//           email,
//           course,
//         }),
//       });

//       if (response.ok) {
//         setMessage("Student added successfully!");
//         setName("");
//         setEmail("");
//         setCourse("");
//         fetchStudents();
//       } else {
//         setMessage("Failed to add student.");
//       }
//     } catch (error) {
//       setMessage("Unable to connect to backend.");
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 p-8">
//       <div className="max-w-5xl mx-auto">

//         <h1 className="text-3xl font-bold text-blue-900 mb-8">
//           Student Management System
//         </h1>

//         <div className="bg-white p-6 rounded-xl shadow mb-8">
//           <h2 className="text-xl font-semibold mb-5">
//             Add New Student
//           </h2>

//           <form onSubmit={addStudent} className="space-y-4">

//             <input
//               type="text"
//               placeholder="Student Name"
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               className="w-full border rounded-lg p-3"
//               required
//             />

//             <input
//               type="email"
//               placeholder="Email Address"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full border rounded-lg p-3"
//               required
//             />

//             <select
//               value={course}
//               onChange={(e) => setCourse(e.target.value)}
//               className="w-full border rounded-lg p-3"
//               required
//             >
//               <option value="">Select Course</option>
//               <option value="MSc CS">MSc CS</option>
//               <option value="BSc CS">BSc CS</option>
//               <option value="BCA">BCA</option>
//               <option value="MCA">MCA</option>
//             </select>

//             <button
//               type="submit"
//               className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800"
//             >
//               Add Student
//             </button>

//           </form>

//           <p className="mt-4 text-blue-700">{message}</p>
//         </div>

//         <div className="bg-white p-6 rounded-xl shadow overflow-x-auto">
//           <h2 className="text-xl font-semibold mb-5">
//             Student Records
//           </h2>

//           <table className="w-full border-collapse">
//             <thead>
//               <tr className="bg-blue-900 text-white">
//                 <th className="p-3 text-left">ID</th>
//                 <th className="p-3 text-left">Name</th>
//                 <th className="p-3 text-left">Email</th>
//                 <th className="p-3 text-left">Course</th>
//               </tr>
//             </thead>

//             <tbody>
//               {students.map((student) => (
//                 <tr key={student.id} className="border-b">
//                   <td className="p-3">{student.id}</td>
//                   <td className="p-3">{student.name}</td>
//                   <td className="p-3">{student.email}</td>
//                   <td className="p-3">{student.course}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           {students.length === 0 && (
//             <p className="text-center text-gray-500 p-5">
//               No students found.
//             </p>
//           )}
//         </div>

//       </div>
//     </div>
//   );
// }

// export default App;
