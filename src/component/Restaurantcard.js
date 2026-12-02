
const Restaurantcard = (props) => {
    const { resData } = props;
    const { cloudinaryImageId, name, cuisines, avgRating, costForTwo } = resData?.info;
    const { deliveryTime } = resData?.info?.sla;

    return (
        <div
            data-testid="rescard"
            className="res-card group m-4 w-[270px] bg-white
                       rounded-2xl overflow-hidden
                       shadow-md hover:shadow-2xl
                       hover:-translate-y-2
                       transition-all duration-300
                       border border-gray-100 cursor-pointer"
        >

            {/* Restaurant Image */}
            <div className="relative overflow-hidden">
                <img
                    className="rounded-t-2xl w-full h-48 object-cover
                               group-hover:scale-110
                               transition-transform duration-500"
                    src={cloudinaryImageId}
                    alt={name}
                />

                {/* Rating Badge */}
                <div className="absolute bottom-3 left-3
                                bg-green-600 text-white
                                px-3 py-1 rounded-lg
                                text-sm font-semibold shadow-md">
                    ★ {avgRating}
                </div>
            </div>

            {/* Restaurant Details */}
            <div className="p-4">

                <h2 className="font-bold text-lg text-gray-800
                               truncate mb-2">
                    {name}
                </h2>

                <h4 className="text-sm text-gray-500
                               leading-5 h-10 overflow-hidden">
                    {cuisines.join(", ")}
                </h4>

                <div className="flex justify-between items-center
                                mt-4 pt-3 border-t border-gray-100">

                    <div className="flex items-center gap-1
                                    text-gray-600 text-sm">
                        <span>🕒</span>
                        <span>{deliveryTime} mins</span>
                    </div>

                    <div className="text-orange-600
                                    font-semibold text-sm">
                        {costForTwo}
                    </div>

                </div>
            </div>
        </div>
    );
};


// Higher Order Component


export const WithPromotedLabel = (Restaurantcard) => {
    return (props) => {
        return (
            <div className="relative">
                <label className="absolute top-2 left-7 z-50
                                  bg-orange-500 text-white
                                  text-xs font-bold
                                  px-3 py-2 rounded-lg
                                  shadow-lg">
                    PROMOTED
                </label>

                <Restaurantcard {...props} />
            </div>
        );
    };
};


export default Restaurantcard;
