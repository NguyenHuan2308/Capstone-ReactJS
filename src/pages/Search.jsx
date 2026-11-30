import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header";
import Footer from "../components/Footer";

const Search = () => {
    const navigate = useNavigate();

    // 1. Các state điều khiển tìm kiếm, lọc và phân trang
    const [keyword, setKeyword] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("ALL");
    const [sortOrder, setSortOrder] = useState("default"); // "default" | "desc" | "asc"
    const [currentPage, setCurrentPage] = useState(1);

    // 2. Các state lưu dữ liệu từ API
    const [categories, setCategories] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const itemsPerPage = 9; // 9 sản phẩm/trang (3 hàng x 3 cột đều đẹp)

    // 3. Tải danh sách sản phẩm mặc định và toàn bộ danh mục khi mở trang
    useEffect(() => {
        const fetchInitialData = async () => {
            setIsLoading(true);
            try {
                const [prodRes, cateRes] = await Promise.all([
                    axios.get("https://apistore.cybersoft.edu.vn/api/Product"),
                    axios.get("https://apistore.cybersoft.edu.vn/api/Product/getAllCategory"),
                ]);
                setSearchResults(prodRes.data.content || []);
                setCategories(cateRes.data.content || []);
            } catch (err) {
                console.error("Lỗi tải dữ liệu Search:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // 4. Tìm kiếm sản phẩm theo từ khóa (GET /api/Product?keyword=...)
    const handleSearch = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setSelectedCategory("ALL");
        setCurrentPage(1);

        try {
            const url = keyword.trim()
                ? `https://apistore.cybersoft.edu.vn/api/Product?keyword=${encodeURIComponent(keyword.trim())}`
                : "https://apistore.cybersoft.edu.vn/api/Product";

            const res = await axios.get(url);
            setSearchResults(res.data.content || []);
        } catch (err) {
            console.error("Lỗi tìm kiếm sản phẩm:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // 5. Lọc sản phẩm theo Category (GET /api/Product/getProductByCategory?categoryId=...)
    const handleCategoryChange = async (e) => {
        const categoryId = e.target.value;
        setSelectedCategory(categoryId);
        setKeyword("");
        setCurrentPage(1);
        setIsLoading(true);

        try {
            const url =
                categoryId === "ALL"
                    ? "https://apistore.cybersoft.edu.vn/api/Product"
                    : `https://apistore.cybersoft.edu.vn/api/Product/getProductByCategory?categoryId=${categoryId}`;

            const res = await axios.get(url);
            setSearchResults(res.data.content || []);
        } catch (err) {
            console.error("Lỗi lọc theo danh mục:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // 6. Sắp xếp giá tăng dần / giảm dần
    const sortedProducts = [...searchResults].sort((a, b) => {
        if (sortOrder === "asc") return Number(a.price) - Number(b.price);
        if (sortOrder === "desc") return Number(b.price) - Number(a.price);
        return 0;
    });

    // 7. Cắt mảng dữ liệu theo trang hiện tại
    const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentProducts = sortedProducts.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        window.scrollTo({ top: 220, behavior: "smooth" });
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <Header />

            <div className="container-fluid px-0 flex-grow-1">
                {/* KHU VỰC NHẬP TỪ KHÓA SEARCH */}
                <div className="container pt-5 pb-4">
                    <form onSubmit={handleSearch}>
                        <label className="form-label text-secondary fw-medium">Search</label>
                        <div className="d-flex flex-wrap align-items-center gap-3">
                            <input
                                type="text"
                                className="form-control border-0 py-2 px-3"
                                style={{ maxWidth: "420px", backgroundColor: "#e9ecef" }}
                                placeholder="product name ...."
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="btn text-white text-uppercase fw-semibold rounded-pill px-5 py-2 shadow-sm"
                                style={{ backgroundColor: "#6200ee" }}
                            >
                                SEARCH
                            </button>
                        </div>
                    </form>
                </div>

                {/* BANNER GRADIENT "Search result" */}
                <div
                    className="py-2 px-4 text-white fw-normal fs-2"
                    style={{
                        background: "linear-gradient(90deg, #F21299 0%, #1B02B5 100%)",
                    }}
                >
                    <div className="container">Search result</div>
                </div>

                {/* BỘ LỌC GIÁ & DANH MỤC */}
                <div className="container py-4">
                    <div className="row g-3 mb-4">
                        {/* Dropdown sắp xếp giá */}
                        <div className="col-12 col-sm-6 col-md-4 col-lg-3">
                            <label className="form-label text-secondary fw-medium">Price</label>
                            <select
                                className="form-select border-0 py-2 px-3"
                                style={{ backgroundColor: "#e9ecef", cursor: "pointer" }}
                                value={sortOrder}
                                onChange={(e) => {
                                    setSortOrder(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="default">Default</option>
                                <option value="desc">decrease</option>
                                <option value="asc">ascending</option>
                            </select>
                        </div>

                        {/* Dropdown lọc theo Category */}
                        <div className="col-12 col-sm-6 col-md-4 col-lg-3">
                            <label className="form-label text-secondary fw-medium">Category</label>
                            <select
                                className="form-select border-0 py-2 px-3"
                                style={{ backgroundColor: "#e9ecef", cursor: "pointer" }}
                                value={selectedCategory}
                                onChange={handleCategoryChange}
                            >
                                <option value="ALL">All Categories</option>
                                {categories.map((cate) => (
                                    <option key={cate.id} value={cate.id}>
                                        {cate.category}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* HIỂN THỊ KẾT QUẢ & PHÂN TRANG */}
                    {isLoading ? (
                        <div className="text-center py-5 fs-5 text-secondary">Đang tìm kiếm...</div>
                    ) : currentProducts.length === 0 ? (
                        <div className="text-center py-5 fs-5 text-muted">
                            Không tìm thấy sản phẩm nào phù hợp.
                        </div>
                    ) : (
                        <>
                            <div className="row g-4 g-md-5 mb-4">
                                {currentProducts.map((item) => (
                                    <div
                                        key={item.id}
                                        className="col-12 col-md-4"
                                        style={{ cursor: "pointer" }}
                                        onClick={() => navigate(`/detail/${item.id}`)}
                                    >
                                        <div className="card bg-light border-0 shadow-sm h-100">
                                            <div className="position-relative">
                                                <img
                                                    src={item.image}
                                                    className="card-img-top w-100 p-3"
                                                    alt={item.name}
                                                />
                                                <span
                                                    className="position-absolute top-0 end-0 m-3 text-danger fs-4"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    ♥
                                                </span>
                                            </div>

                                            <div className="card-body d-flex flex-column justify-content-between pt-0">
                                                <div>
                                                    <h5 className="card-title">{item.name}</h5>
                                                    <p className="card-text text-muted small">
                                                        {item.shortDescription}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="d-flex justify-content-center align-items-center">
                                                <button
                                                    type="button"
                                                    className="py-2 w-50 fs-5 fw-medium border-0"
                                                    style={{ backgroundColor: "#E1B067" }}
                                                >
                                                    Buy now
                                                </button>
                                                <div
                                                    className="w-50 py-2 text-center fs-5 fw-bold"
                                                    style={{ backgroundColor: "#DEDDDC" }}
                                                >
                                                    {item.price}$
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* THANH PHÂN TRANG */}
                            {totalPages > 1 && (
                                <nav aria-label="Search pagination" className="d-flex justify-content-center my-5">
                                    <ul className="pagination">
                                        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                            <button
                                                type="button"
                                                className="page-link"
                                                onClick={() => handlePageChange(currentPage - 1)}
                                            >
                                                &laquo;
                                            </button>
                                        </li>

                                        {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                                            <li
                                                key={page}
                                                className={`page-item ${currentPage === page ? "active" : ""}`}
                                            >
                                                <button
                                                    type="button"
                                                    className="page-link"
                                                    style={
                                                        currentPage === page
                                                            ? { backgroundColor: "#6200ee", borderColor: "#6200ee" }
                                                            : { color: "#6200ee" }
                                                    }
                                                    onClick={() => handlePageChange(page)}
                                                >
                                                    {page}
                                                </button>
                                            </li>
                                        ))}

                                        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                            <button
                                                type="button"
                                                className="page-link"
                                                onClick={() => handlePageChange(currentPage + 1)}
                                            >
                                                &raquo;
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            )}
                        </>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Search;