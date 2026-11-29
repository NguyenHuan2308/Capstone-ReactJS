import Header from "../components/Header";
import Footer from "../components/Footer";
import { useEffect, useState } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

const Profile = () => {
    const getUserLocal = JSON.parse(localStorage.getItem("userLogin"));

    const [users, setUsers] = useState([]);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        phone: "",
        name: "",
        password: "",
        gender: true, // true: Male, false: Female
    });

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await axios.get("https://apistore.cybersoft.edu.vn/api/Users/getAll");
                setUsers(response.data.content || []);
            } catch (error) {
                console.log(error);
            }
        };
        fetchUsers();
    }, []);

    const user = users.find((item) => item.email === getUserLocal?.email);
    console.log(user);

    useEffect(() => {
        if (user) {
            setFormData({
                email: user.email || "",
                phone: user.phone || "",
                name: user.name || "",
                password: user.password || "",
                gender: Boolean(user.gender),
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: type === "radio" ? value === "true" : value,
        }));
    };

    const handleTogglePassword = () => {
        setShowPassword((prev) => !prev);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                "https://apistore.cybersoft.edu.vn/api/Users/updateProfile",
                {
                    email: formData.email,
                    phone: formData.phone,
                    name: formData.name,
                    password: formData.password,
                    gender: formData.gender,
                },
                {
                    headers: {
                        Authorization: `Bearer ${getUserLocal?.accessToken}`,
                    },
                },
            );
            console.log("Cập nhật thành công:", response.data);
        } catch (error) {
            console.log("Lỗi update:", error.response?.data || error);
        }
    };

    return (
        <div className="d-flex flex-column">
            <Header />

            <div className="container-fluid px-0 flex-grow-1 min-vh-100">
                {/* Banner tiêu đề Gradient tím-hồng */}
                <div
                    className="py-2 px-4 mt-4 text-white fw-normal fs-2"
                    style={{
                        maxWidth: "450px",
                        background: "linear-gradient(90deg, #F21299 0%, #1B02B5 100%)",
                    }}
                >
                    Profile
                </div>

                <div className="container py-5">
                    {/* PHẦN 1: AVATAR & FORM UPDATE PROFILE */}
                    <form onSubmit={handleSubmit}>
                        <div className="row align-items-start g-4">
                            {/* Avatar tròn bên trái */}
                            <div className="col-12 col-md-3 text-center">
                                <img
                                    src="/img/avatar.png"
                                    alt="Avatar"
                                    className="rounded-circle object-fit-cover shadow-sm"
                                    style={{ width: "170px", height: "170px", backgroundColor: "#95a5a6" }}
                                />
                            </div>

                            {/* 2 Cột Form bên phải */}
                            <div className="col-12 col-md-9">
                                <div className="row g-4">
                                    {/* Cột Email & Phone */}
                                    <div className="col-12 col-md-6">
                                        <div className="mb-3">
                                            <label className="form-label text-secondary fw-medium">Email</label>
                                            <input
                                                type="email"
                                                name="email"
                                                className="form-control border-0 py-2 px-3 text-muted"
                                                style={{ backgroundColor: "#e9ecef" }}
                                                value={formData.email}
                                                disabled
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label text-secondary fw-medium">Phone</label>
                                            <input
                                                type="text"
                                                name="phone"
                                                className="form-control border-0 py-2 px-3"
                                                style={{ backgroundColor: "#e9ecef" }}
                                                value={formData.phone}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>

                                    {/* Cột Name, Password & Gender */}
                                    <div className="col-12 col-md-6">
                                        <div className="mb-3">
                                            <label className="form-label text-secondary fw-medium">name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                className="form-control border-0 py-2 px-3"
                                                style={{ backgroundColor: "#e9ecef" }}
                                                value={formData.name}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="mb-3 position-relative">
                                            <label className="form-label text-secondary fw-medium">password</label>
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                className="form-control border-0 py-2 px-3"
                                                style={{ backgroundColor: "#e9ecef" }}
                                                value={formData.password}
                                                onChange={handleChange}
                                            />
                                            <FontAwesomeIcon
                                                icon={showPassword ? faEyeSlash : faEye}
                                                onClick={handleTogglePassword}
                                                className="position-absolute end-0 translate-middle-y me-3 text-secondary"
                                                style={{ cursor: "pointer", width: "15px", height: "15px", bottom: "6px" }}
                                            />
                                        </div>

                                        {/* Radio Gender + Nút Update */}
                                        <div className="d-flex justify-content-between align-items-center mt-3">
                                            <div className="d-flex align-items-center gap-4">
                                                <span className="text-secondary fw-medium">Gender</span>

                                                <div className="form-check d-flex flex-column align-items-center m-0">
                                                    <input
                                                        className="form-check-input m-0"
                                                        type="radio"
                                                        name="gender"
                                                        id="profileMale"
                                                        value="true"
                                                        checked={formData.gender === true}
                                                        onChange={handleChange}
                                                        style={{ width: "22px", height: "22px", accentColor: "#6200ee", cursor: "pointer" }}
                                                    />
                                                    <label className="form-check-label small text-muted mt-1" htmlFor="profileMale">
                                                        Male
                                                    </label>
                                                </div>

                                                <div className="form-check d-flex flex-column align-items-center m-0">
                                                    <input
                                                        className="form-check-input m-0"
                                                        type="radio"
                                                        name="gender"
                                                        id="profileFemale"
                                                        value="false"
                                                        checked={formData.gender === false}
                                                        onChange={handleChange}
                                                        style={{ width: "22px", height: "22px", accentColor: "#6200ee", cursor: "pointer" }}
                                                    />
                                                    <label className="form-check-label small text-muted mt-1" htmlFor="profileFemale">
                                                        Female
                                                    </label>
                                                </div>
                                            </div>

                                            <button
                                                type="submit"
                                                className="btn text-white fw-medium rounded-pill px-4 py-2 shadow-sm"
                                                style={{ backgroundColor: "#6200ee" }}
                                            >
                                                UPDATE
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>

                    <hr className="my-5" />

                    {/* PHẦN 2: TABS ORDER HISTORY & FAVOURITE */}
                    <div className="border-bottom mb-4">
                        <button type="button" className="btn rounded-0 border-end px-4 py-2 fs-4">
                            Order history
                        </button>
                        <div className="table-responsive rounded border shadow-sm mt-4">
                            <table className="table table-hover align-middle text-center mb-0">
                                <thead className="table-light">
                                    <tr className="text-nowrap">
                                        <th scope="col" style={{ width: "70px" }}>
                                            ID
                                        </th>
                                        <th scope="col" style={{ width: "120px" }}>
                                            Image
                                        </th>
                                        <th scope="col" style={{ width: "300px" }}>
                                            Name
                                        </th>
                                        <th scope="col" style={{ width: "100px" }}>
                                            Size
                                        </th>
                                        <th scope="col" style={{ width: "120px" }}>
                                            Price
                                        </th>
                                        <th scope="col" style={{ width: "220px" }}>
                                            Quantity
                                        </th>
                                        <th scope="col" style={{ width: "120px" }}>
                                            Total
                                        </th>
                                    </tr>
                                </thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Profile;
