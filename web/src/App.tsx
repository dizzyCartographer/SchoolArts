import { Navigate, Route, Routes } from "react-router";
import { Shell } from "./components/Shell";
import { SignIn } from "./pages/SignIn";
import { Today } from "./pages/Today";
import { Tasks } from "./pages/Tasks";
import { Bookings } from "./pages/Bookings";
import { BookingDetail } from "./pages/BookingDetail";
import { Artists } from "./pages/Artists";
import { People } from "./pages/People";
import { Season } from "./pages/Season";
import { Settings } from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/signin" element={<SignIn />} />
      <Route element={<Shell />}>
        <Route path="/" element={<Today />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/bookings/:id" element={<BookingDetail />} />
        <Route path="/artists" element={<Artists />} />
        <Route path="/people" element={<People />} />
        <Route path="/season" element={<Season />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
