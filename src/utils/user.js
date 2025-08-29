// utils/user.js
export function getUserId() {
  let id = localStorage.getItem("userId");
  if (!id) {
    id = Math.random().toString(36).substring(2, 8); // generate once
    localStorage.setItem("userId", id);
  }
  return id;
}
