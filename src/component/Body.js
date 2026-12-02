
import Restaurantcard, { WithPromotedLabel } from "./Restaurantcard";
import { useState, useEffect, useContext } from "react";
import Shimmer from "./Shimmer";
import useOnlineStatus from "../utils/useOnlineStatus";
import { Link } from "react-router";
import UserContext from "../utils/UserContext";
import { fetchRestaurants } from "../utils/restaurantApi";

const Body = () => {
    const [listOfRestaurant, setlistOfRestaurant] = useState([]);
    const [filteredRestaurant, setfilteredRestaurant] = useState([]);
    const [searchText, setsearchText] = useState("");
    const [error, setError] = useState(null);

    const RestaurantcardPromoted = WithPromotedLabel(Restaurantcard);

    const onlineStatus = useOnlineStatus();
    const { loggedInUser, setUserName } = useContext(UserContext);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const restaurants = await fetchRestaurants();
            setlistOfRestaurant(restaurants);
            setfilteredRestaurant(restaurants);
        } catch (err) {
            console.error("Error fetching restaurants:", err);
            setError("Could not load restaurants. Please try again later.");
        }
    };

    if (onlineStatus === false)
        return (
            <h1 className="text-center text-xl font-semibold text-red-500 p-10">
                Looks like your are offline!! please check your internet connection;
            </h1>
        );

    if (error) return <h1 className="m-4 p-6 font-bold text-red-500">{error}</h1>;

    return listOfRestaurant.length === 0 ? (
        <Shimmer />
    ) : (
        <div className="body bg-orange-50/40 min-h-screen">

            {/* Search and Filter Section */}
            <div className="max-w-7xl mx-auto px-6 py-10">

                <div className="flex flex-col md:flex-row items-center justify-between gap-5">

                    {/* Search */}
                    <div className="flex w-full md:w-auto gap-3">
                        <input
                            type="text"
                            data-testid="searchInput"
                            placeholder="Search restaurants..."
                            className="w-full md:w-80 border border-gray-200 bg-white rounded-xl px-4 py-3 outline-none shadow-sm focus:ring-2 focus:ring-orange-400 transition"
                            value={searchText}
                            onChange={(e) => setsearchText(e.target.value)}
                        />

                        <button
                            className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-xl hover:bg-orange-600 shadow-sm transition duration-200"
                            onClick={() => {
                                const filteredItem = listOfRestaurant.filter((res) =>
                                    res.info.name.toLowerCase().includes(searchText.toLowerCase())
                                );
                                setfilteredRestaurant(filteredItem);
                            }}
                        >
                            Search
                        </button>
                    </div>

                    {/* Top Rated Button */}
                    <button
                        className="px-5 py-3 bg-white border border-orange-300 text-orange-600 font-semibold rounded-xl hover:bg-orange-50 shadow-sm transition duration-200"
                        onClick={() => {
                            const filteredList = listOfRestaurant.filter(
                                (res) => res.info.avgRating > 4.6
                            );
                            setfilteredRestaurant(filteredList);
                        }}
                    >
                        ⭐ Top Rated Restaurant
                    </button>

                    {/* User Name */}
                    <div className="flex items-center gap-3">
                        <label className="font-medium text-gray-700 whitespace-nowrap">
                            User Name
                        </label>
                        <input
                            className="w-36 border border-gray-200 bg-white rounded-xl px-3 py-3 outline-none focus:ring-2 focus:ring-orange-400"
                            placeholder="User's Name..."
                            value={loggedInUser}
                            onChange={(e) => setUserName(e.target.value)}
                        />
                    </div>

                </div>
            </div>

            {/* Restaurant Cards */}
            <div className="res-container max-w-7xl mx-auto px-6 pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">

                {filteredRestaurant.map((restaurant) => (
                    <Link
                        key={restaurant.info.id}
                        to={"/restaurants/" + restaurant.info.id}
                        className="block"
                    >
                        {restaurant.info.avgRating >= 4.9 ? (
                            <RestaurantcardPromoted resData={restaurant} />
                        ) : (
                            <Restaurantcard resData={restaurant} />
                        )}
                    </Link>
                ))}

            </div>
        </div>
    );
};

export default Body;
