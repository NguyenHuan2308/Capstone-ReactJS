import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { removeFromCart, removeOrderedItems, updateQuantity } from "../redux/slices/cartSlice";

const Cart = () => {
    const dispatch = useDispatch();
    const { cartItems } = useSelector((state) => state.cart);

    // State lưu danh sách các key ("id-selectedSize") đang được tick checkbox
    const [selectedKeys, setSelectedKeys] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const getItemKey = (item) => `${item.id}-${item.selectedSize}`;

    // Kiểm tra trạng thái checkbox tổng ở thead
    const isAllChecked = cartItems.length > 0 && selectedKeys.length === cartItems.length;

    // Tick / bỏ tick tất cả
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedKeys(cartItems.map((item) => getItemKey(item)));
        } else {
            setSelectedKeys([]);
        }
    };

    // Tick / bỏ tick từng sản phẩm
    const handleSelectItem = (key) => {
        setSelectedKeys((prev) =>
            prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
        );
    };

    const handleUpdateQuantity = (id, selectedSize, amount) => {
        dispatch(
            updateQuantity({
                id,
                selectedSize,
                amount,
            })
        );
    };

    const handleRemoveItem = (id, selectedSize) => {
        const key = `${id}-${selectedSize}`;
        dispatch(removeFromCart({ id, selectedSize }));
        setSelectedKeys((prev) => prev.filter((k) => k !== key));
    };

    // Hàm xử lý SUBMIT ORDER
    const handleSubmitOrder = async () => {
        const userLogin = JSON.parse(localStorage.getItem("userLogin"));
        const selectedItems = cartItems.filter((item) =>
            selectedKeys.includes(getItemKey(item))
        );

        if (selectedItems.length === 0) {
            alert("Vui lòng tick chọn ít nhất 1 sản phẩm để đặt hàng!");
            return;
        }

        const orderPayload = {
            orderDetail: selectedItems.map((item) => ({
                productId: String(item.id),
                quantity: Number(item.quantity),
            })),
            email: userLogin.email,
        };

        setIsSubmitting(true);
        try {
            const res = await axios.post(
                "https://apistore.cybersoft.edu.vn/api/Users/order",
                orderPayload
            );

            alert(res.data.message || "Đặt hàng thành công!");
            dispatch(removeOrderedItems(selectedKeys));
            setSelectedKeys([]);
        } catch (err) {
            console.error(err);
            const errorMsg =
                err.response?.data?.message || "Đặt hàng thất bại. Vui lòng thử lại!";
            alert(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <Header />
            <div className="container flex-grow-1 min-vh-100">
                <h1 className="my-5">Cart</h1>
                <div className="mb-5" style={{ borderBottom: "2px solid #DEDDDC" }}></div>
                <div className="table-responsive rounded border shadow-sm">
                    <table className="table table-hover align-middle text-center mb-0">
                        <thead className="table-light">
                            <tr className="text-nowrap">
                                <th scope="col" className="text-center" style={{ width: "44px" }}>
                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={isAllChecked}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                                <th scope="col" style={{ width: "70px" }}>ID</th>
                                <th scope="col" style={{ width: "120px" }}>Image</th>
                                <th scope="col" style={{ width: "300px" }}>Name</th>
                                <th scope="col" style={{ width: "100px" }}>Size</th>
                                <th scope="col" style={{ width: "120px" }}>Price</th>
                                <th scope="col" style={{ width: "220px" }}>Quantity</th>
                                <th scope="col" style={{ width: "120px" }}>Total</th>
                                <th scope="col">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cartItems.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center py-5 text-muted">
                                        Giỏ hàng của bạn đang trống.
                                    </td>
                                </tr>
                            ) : (
                                cartItems.map((item) => {
                                    const itemKey = getItemKey(item);
                                    const isChecked = selectedKeys.includes(itemKey);

                                    return (
                                        <tr key={itemKey} className="align-middle">
                                            <th scope="row" className="text-center">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={isChecked}
                                                    onChange={() => handleSelectItem(itemKey)}
                                                />
                                            </th>
                                            <td>{item.id}</td>
                                            <td>
                                                <img
                                                    className="w-100 rounded object-fit-cover border"
                                                    src={item.image}
                                                    alt={item.name}
                                                />
                                            </td>
                                            <td className="fw-semibold">{item.name}</td>
                                            <td className="fw-semibold">
                                                <span
                                                    className="badge bg-light text-dark border"
                                                    style={{ fontSize: "16px" }}
                                                >
                                                    {item.selectedSize}
                                                </span>
                                            </td>
                                            <td className="fw-semibold text-nowrap">{item.price}$</td>
                                            <td className="text-nowrap">
                                                <div className="d-inline-flex align-items-center gap-2">
                                                    <button
                                                        type="button"
                                                        className="btn btn-light border px-2 py-0 bg-primary fw-bold text-white"
                                                        disabled={item.quantity <= 1}
                                                        onClick={() =>
                                                            handleUpdateQuantity(item.id, item.selectedSize, -1)
                                                        }
                                                    >
                                                        -
                                                    </button>
                                                    <div className="px-3" style={{ backgroundColor: "#ccc" }}>
                                                        {item.quantity}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="btn btn-light border px-2 py-0 bg-primary fw-bold text-white"
                                                        disabled={item.quantity >= 99}
                                                        onClick={() =>
                                                            handleUpdateQuantity(item.id, item.selectedSize, 1)
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="fw-bold text-primary text-nowrap">
                                                {(item.price * item.quantity).toLocaleString()}$
                                            </td>
                                            <td>
                                                <div className="d-inline-flex gap-2">
                                                    <button type="button" className="btn btn-sm btn-secondary">
                                                        EDIT
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleRemoveItem(item.id, item.selectedSize)}
                                                    >
                                                        DELETE
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {cartItems.length > 0 && (
                    <div className="text-end my-3">
                        <button
                            type="button"
                            className="btn btn-warning fw-semibold px-4"
                            disabled={isSubmitting}
                            onClick={handleSubmitOrder}
                        >
                            {isSubmitting ? "SUBMITTING..." : "SUBMIT ORDER"}
                        </button>
                    </div>
                )}
            </div>
            <Footer />
        </div>
    );
};

export default Cart;