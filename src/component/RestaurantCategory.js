import ItemList from "./ItemList";

const RestaurantCategory = ({ data, showItems, setshowIndex }) => {
    const items = data.itemCards || [];

    return (
        <div>
            <div className="w-6/12 mx-auto my-4 bg-gray-50 shadow-lg p-4">
                <div className="flex justify-between cursor-pointer" onClick={() => setshowIndex()}>
                    <span className="font-bold text-lg">
                        {data.title} ({items.length})
                    </span>
                    <span>⬇️</span>
                </div>
                {showItems && <ItemList items={items} />}
            </div>
        </div>
    );
};

export default RestaurantCategory;