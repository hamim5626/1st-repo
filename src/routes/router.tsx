import { createBrowserRouter } from "react-router-dom";
import Home from "../Pages/Home/Home/Home";
import Error from "../Pages/Error/Error";
import Login from "../Pages/Login/Login";
import Register from "../Pages/Register/Register";

import PrivateRoute from "../utils/PrivateRoute";
import Profile from "../Pages/Profile/Profile";

import FullDashboard from "../components/layout/FullDashboard";


export const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <Error />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },

      {
        path: "/profile",
        element: <PrivateRoute><Profile /></PrivateRoute>,
      },
     
    ],
  },
  {
    path: "/dashboard",
    element: (
      <PrivateRoute>
        <FullDashboard />
      </PrivateRoute>
    ),
    
  },
]);

