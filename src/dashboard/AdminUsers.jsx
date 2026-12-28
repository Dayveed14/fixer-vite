import UserAvatar from "../components/account/UserAvatar";
import { useEffect, useState } from "react";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import "./AdminTechnicians.css";


const AdminUsers = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {

      const { data } = await api.get(`/api/users/`);

      setUsers(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    const confirmDelete = window.confirm("Delete this user?");

    if (!confirmDelete) return;

    try {

      await api.delete(`/api/users/${id}`);

      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error(err);
      alert(err.message || "Unable to delete user.");
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h2>Users</h2>
          <p>Manage all registered users.</p>
        </div>

        <button
          className="add-btn"
          onClick={() => navigate("/admin/users/new")}>
          <FaPlus />
          Add User
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Date Joined</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  Loading...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                      <UserAvatar user={user} size={32} />
                      <span>
                        {user.first_name} {user.last_name}
                      </span>
                    </span>
                  </td>

                  <td>{user.email}</td>

                  <td>{user.phone}</td>

                  <td>
                    <span className="role-badge">{user.role}</span>
                  </td>

                  <td>{new Date(user.created_at).toLocaleDateString()}</td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => navigate(`/admin/users/edit/${user.id}`)}>
                      <FaEdit />
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteUser(user.id)}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
