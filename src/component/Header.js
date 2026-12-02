
import useOnlineStatus from "../utils/useOnlineStatus";
import { useContext, useState } from "react";
import { Link } from "react-router";
import { LOGO_LINK } from "../utils/constants";
import UserContext from "../utils/UserContext";
import { useSelector } from "react-redux";

const Header = () => {

    const [btnNameReact, setbtnNameReact] = useState("login");

    const onlineStatus = useOnlineStatus();

    const { loggedInUser } = useContext(UserContext);

    // subscribing to the store using selector
    const cartItems = useSelector((store) => store.cart.items);

    return (
        <div className="sticky top-0 z-50 flex flex-col md:flex-row justify-between items-center bg-white shadow-md px-6 md:px-10 py-3">

            {/* Logo */}
            <div className="logo flex items-center">
                <Link to="/">
                    <img
                        className="w-28 h-20 object-contain"
                        src={LOGO_LINK}
                        alt="Food Logo"
                    />
                </Link>
            </div>

            {/* Navigation */}
            <div className="flex items-center w-full md:w-auto justify-center">

                <ul className="flex flex-wrap justify-center items-center gap-2 md:gap-5 py-3">

                    <li className="px-3 py-2 text-gray-700 font-medium rounded-lg hover:bg-orange-50 hover:text-orange-600 transition">
                        <Link to="/grocery">Grocery</Link>
                    </li>

                    <li className="px-3 py-2 text-sm text-gray-600">
                        <span className="font-medium">Online:</span>{" "}
                        {onlineStatus ? (
                            <span className="text-green-600">● Online</span>
                        ) : (
                            <span className="text-red-500">● Offline</span>
                        )}
                    </li>

                    <li className="px-3 py-2 text-gray-700 font-medium rounded-lg hover:bg-orange-50 hover:text-orange-600 transition">
                        <Link to="/">Home</Link>
                    </li>

                    <li className="px-3 py-2 text-gray-700 font-medium rounded-lg hover:bg-orange-50 hover:text-orange-600 transition">
                        <Link to="/contact">Contact</Link>
                    </li>

                    <li className="px-3 py-2 text-gray-700 font-medium rounded-lg hover:bg-orange-50 hover:text-orange-600 transition">
                        <Link to="/About">About Us</Link>
                    </li>

                    {/* Cart */}
                    <li className="px-4 py-2 bg-orange-50 text-orange-600 font-semibold rounded-xl hover:bg-orange-100 transition">
                        <Link to="/cart">
                            🛒 Cart ({cartItems.length})
                        </Link>
                    </li>

                    {/* Login / Logout */}
                    <li>
                        <button
                            className="px-5 py-2 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 shadow-sm transition duration-200"
                            onClick={() => {
                                btnNameReact === "login"
                                    ? setbtnNameReact("logout")
                                    : setbtnNameReact("login");
                            }}
                        >
                            {btnNameReact}
                        </button>
                    </li>

                    {/* Username */}
                    <li className="px-3 py-2 font-semibold text-gray-800">
                        👤 {loggedInUser}
                    </li>

                </ul>
            </div>
        </div>
    );
};

export default Header;
