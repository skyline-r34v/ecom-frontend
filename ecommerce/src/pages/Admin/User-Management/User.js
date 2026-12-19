import React, { useEffect, useState } from "react";
import api from "../../../api";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .post("/users/list", { page: 1, size: 10 })
      .then((res) => setUsers(res.data?.data || []))
      .catch((err) =>
        setError(err.response?.data?.message || err.message || "Failed to load users")
      );
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <div>
      {users.map((u) => (
        <div key={u._id || u.id}>{u.name}</div>
      ))}
    </div>
  );
};

export default Users;
