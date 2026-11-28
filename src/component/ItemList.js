import { useDispatch } from "react-redux";
import {addItems} from "../utils/cartSlice";
import { CDN_LINK } from "../utils/constants";


const ItemList = ({ items }) => {

    const dispatch = useDispatch();


    const handleAddItem = (item)=>{
        //Dispatch an action
        dispatch(addItems(item));
    };

    return (
        <div>
            {items.map((item) => (
                <div key={item.card.info.id}
                    className="p-2 m-2  border-gray-200  border-b-2 text-left flex justify-between"
                >
                    <div className="w-9/12">
                        <div className="py-2">
                            <span>{item.card.info.name}</span>
                            <span> -₹ {item.card.info.price / 100}</span>
                        </div>
                        <p className="text-xs">{item.card.info.description}</p>
                    </div>
                    <div className="w-3/12 p-4">
                        <div className="absolute">
                            <button className="absolute left-1/2 -translate-x-1/2 bottom-2 px-4 py-1 rounded-lg bg-black text-white shadow-lg hover:bg-gray-800"
                            onClick = { ()=>handleAddItem(item) }>
                                Add+
                            </button>
                        </div>
                        <img src={item.card.info.imageId} alt={item.card.info.name} className="w-full h-24 object-cover rounded-lg" />
                    </div>
                </div>

            ))}
        </div>
    );
};

export default ItemList;