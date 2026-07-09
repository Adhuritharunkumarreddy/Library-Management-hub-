import React from "react";
import { ShieldCheck, GraduationCap } from "lucide-react";

export default function RolePill({ role }) {
  const isAdmin = role === "admin";
  return (
    <span className={`role-pill ${isAdmin ? "role-admin" : "role-student"}`}>
      {isAdmin ? <ShieldCheck size={13} /> : <GraduationCap size={13} />}
      {isAdmin ? "Admin" : "Student"}
    </span>
  );
}
