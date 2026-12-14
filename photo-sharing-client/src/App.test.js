import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import App from "./App";

const res = (data, status = 200) =>
  Promise.resolve(
    status >= 400
      ? { ok: false, status, headers: { get: () => "text/plain" }, text: () => Promise.resolve(data) }
      : { ok: true, status, headers: { get: () => "application/json" }, json: () => Promise.resolve(data) }
  );

const mockUser = {
  _id: "user1", first_name: "Rey", last_name: "Kenobi", login_name: "kenobi",
  location: "D'Qar", description: "Excited to be here!", occupation: "Rebel",
};

const setupFetch = (routes = {}) => {
  global.fetch = jest.fn((url, opts) => {
    const match = Object.entries(routes).find(([k]) => url.includes(k));
    if (match) return typeof match[1] === "function" ? match[1](opts) : match[1];
    return url.includes("/admin/session") ? res("Unauthorized", 401) : res({});
  });
};

beforeEach(() => {
  window.history.pushState({}, "", "/users/123");
  setupFetch();
});

afterEach(() => jest.restoreAllMocks());

test("redirects unauthenticated user to Login with Create New Account button", async () => {
  render(<App />);
  expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Create New Account" })).toBeInTheDocument();
  expect(screen.getByText("Please Login")).toBeInTheDocument();
  expect(screen.getByText("Please login to view users.")).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("navigates to Register page and shows error if passwords do not match", async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole("link", { name: "Create New Account" }));
  expect(window.location.pathname).toBe("/register");

  const registerBtn = await screen.findByRole("button", { name: "Register Me" });
  fireEvent.change(screen.getByLabelText(/Login Name/i), { target: { value: "tester" } });
  fireEvent.change(screen.getByLabelText(/First Name/i), { target: { value: "Test" } });
  fireEvent.change(screen.getByLabelText(/Last Name/i), { target: { value: "User" } });
  fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: "secret1" } });
  fireEvent.change(screen.getByLabelText(/Verify Password/i), { target: { value: "secret2" } });
  fireEvent.click(registerBtn);
  expect(await screen.findByText("Passwords do not match. Please verify both password fields.")).toBeInTheDocument();
});

test("logs user in and shows Hi firstname, Add Photo, and Logout in TopBar", async () => {
  setupFetch({
    "/admin/login": () => res(mockUser),
    "/user/list": () => res([mockUser]),
    "/user/counts": () => res({ user1: { photoCount: 0, commentCount: 0 } }),
    "/user/user1": () => res(mockUser),
    "/test/info": () => res({ version: "1.0" }),
  });

  render(<App />);
  const loginBtn = await screen.findByRole("button", { name: "Login" });
  fireEvent.change(screen.getByLabelText(/Login Name/i), { target: { value: "kenobi" } });
  fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: "weak" } });
  fireEvent.click(loginBtn);

  await waitFor(() => expect(screen.getByText("Hi Rey")).toBeInTheDocument());
  expect(screen.getByRole("button", { name: "Add Photo" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
});

test("allows adding a comment on UserPhotos and logging out", async () => {
  window.history.pushState({}, "", "/photos/user1");
  setupFetch({
    "/admin/session": () => res(mockUser),
    "/admin/logout": () => res({ message: "Logged out" }),
    "/photosOfUser/user1": () => res([{ _id: "photo1", user_id: "user1", file_name: "kenobi1.jpg", date_time: "2026-01-01T00:00:00Z", comments: [] }]),
    "/commentsOfPhoto/photo1": (opts) => res({
      _id: "comment1",
      comment: JSON.parse(opts.body).comment,
      date_time: "2026-01-02T00:00:00Z",
      user: { _id: "user1", first_name: "Rey", last_name: "Kenobi" },
    }),
    "/user/list": () => res([mockUser]),
    "/user/counts": () => res({ user1: { photoCount: 1, commentCount: 0 } }),
    "/user/user1": () => res(mockUser),
    "/test/info": () => res({ version: "1.0" }),
  });

  render(<App />);
  fireEvent.change(await screen.findByLabelText(/Add a comment/i), { target: { value: "Awesome shot!" } });
  fireEvent.click(screen.getByRole("button", { name: "Post" }));

  expect(await screen.findByText("Awesome shot!")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Logout" }));
  expect(await screen.findByText("Please Login")).toBeInTheDocument();
});
