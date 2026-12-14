import { useCallback, useEffect, useState } from "react";
import {
    createCategory,
    deleteCategory,
    getCategories,
    updateCategory,
} from "../api/categoryApi";
import {
    createSubCategory,
    deleteSubCategory,
    getSubCategories,
    updateSubCategory,
} from "../api/subCategoryApi";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";
import Input from "../components/common/Input";
import Loader from "../components/common/Loader";

const EMPTY_CATEGORY = { categoryName: "", description: "" };
const EMPTY_SUBCATEGORY = { subCategoryName: "", categoryId: "" };

const normalizeList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.categories)) return data.categories;
    if (Array.isArray(data?.subCategories)) return data.subCategories;
    if (Array.isArray(data?.content)) return data.content;
    return [];
};

const CategoriesPage = () => {
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);
    const [subCategoryForm, setSubCategoryForm] =
        useState(EMPTY_SUBCATEGORY);
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [editingSubCategoryId, setEditingSubCategoryId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [categoryData, subCategoryData] = await Promise.all([
                getCategories(),
                getSubCategories(),
            ]);
            setCategories(normalizeList(categoryData));
            setSubCategories(normalizeList(subCategoryData));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Failed to load categories and subcategories."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        queueMicrotask(fetchData);
    }, [fetchData]);

    const submitCategory = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            categoryName: categoryForm.categoryName.trim(),
            description: categoryForm.description.trim(),
        };

        try {
            if (editingCategoryId) {
                await updateCategory(editingCategoryId, payload);
            } else {
                await createCategory(payload);
            }
            setCategoryForm(EMPTY_CATEGORY);
            setEditingCategoryId(null);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to save category."
            );
        } finally {
            setSaving(false);
        }
    };

    const submitSubCategory = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            subCategoryName: subCategoryForm.subCategoryName.trim(),
            categoryId: Number(subCategoryForm.categoryId),
        };

        try {
            if (editingSubCategoryId) {
                await updateSubCategory(editingSubCategoryId, payload);
            } else {
                await createSubCategory(payload);
            }
            setSubCategoryForm(EMPTY_SUBCATEGORY);
            setEditingSubCategoryId(null);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to save subcategory."
            );
        } finally {
            setSaving(false);
        }
    };

    const removeCategory = async (categoryId) => {
        if (!window.confirm("Delete this category?")) return;
        setError("");
        try {
            await deleteCategory(categoryId);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to delete category."
            );
        }
    };

    const removeSubCategory = async (subCategoryId) => {
        if (!window.confirm("Delete this subcategory?")) return;
        setError("");
        try {
            await deleteSubCategory(subCategoryId);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to delete subcategory."
            );
        }
    };

    const editCategory = (category) => {
        setEditingCategoryId(category.categoryId ?? category.id);
        setCategoryForm({
            categoryName: category.categoryName ?? category.name ?? "",
            description: category.description ?? "",
        });
    };

    const editSubCategory = (subCategory) => {
        setEditingSubCategoryId(
            subCategory.subCategoryID ?? subCategory.id
        );
        setSubCategoryForm({
            subCategoryName:
                subCategory.subCategoryName ?? subCategory.name ?? "",
            categoryId: String(
                subCategory.category?.categoryId ??
                    subCategory.categoryId ??
                    ""
            ),
        });
    };

    return (
        <div>
            <div className="page-header">
                <p className="page-subtitle">
                    Manage spending categories and subcategories
                </p>
            </div>

            <ErrorMessage message={error} onRetry={fetchData} />

            {loading ? (
                <Loader fullPage text="Loading categories..." />
            ) : (
                <div className="two-col-layout">
                    <div className="card">
                        <div className="card-title">
                            {editingCategoryId
                                ? "Edit Category"
                                : "Create Category"}
                        </div>
                        <form onSubmit={submitCategory}>
                            <Input
                                label="Category Name"
                                name="categoryName"
                                value={categoryForm.categoryName}
                                onChange={(event) =>
                                    setCategoryForm((prev) => ({
                                        ...prev,
                                        categoryName: event.target.value,
                                    }))
                                }
                                required
                            />
                            <Input
                                label="Description"
                                name="description"
                                value={categoryForm.description}
                                onChange={(event) =>
                                    setCategoryForm((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))
                                }
                            />
                            <Button type="submit" loading={saving}>
                                {editingCategoryId
                                    ? "Update Category"
                                    : "Create Category"}
                            </Button>
                        </form>
                    </div>

                    <div className="card">
                        <div className="card-title">Categories</div>
                        {categories.length === 0 ? (
                            <div className="empty-state">
                                No categories have been created.
                            </div>
                        ) : (
                            <div className="item-card-list">
                                {categories.map((category, index) => (
                                    <div
                                        key={
                                            category.categoryId ??
                                            category.id ??
                                            index
                                        }
                                        className="item-card-row"
                                    >
                                        <div>
                                            <div className="item-card-title">
                                                {category.categoryName ??
                                                    category.name}
                                            </div>
                                            {category.description && (
                                                <div className="item-card-meta">
                                                    {category.description}
                                                </div>
                                            )}
                                        </div>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "0.5rem",
                                            }}
                                        >
                                            <Button
                                                variant="secondary"
                                                onClick={() =>
                                                    editCategory(category)
                                                }
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                variant="danger"
                                                onClick={() =>
                                                    removeCategory(
                                                        category.categoryId ??
                                                            category.id
                                                    )
                                                }
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="card">
                        <div className="card-title">
                            {editingSubCategoryId
                                ? "Edit Subcategory"
                                : "Create Subcategory"}
                        </div>
                        <form onSubmit={submitSubCategory}>
                            <Input
                                label="Subcategory Name"
                                name="subCategoryName"
                                value={subCategoryForm.subCategoryName}
                                onChange={(event) =>
                                    setSubCategoryForm((prev) => ({
                                        ...prev,
                                        subCategoryName: event.target.value,
                                    }))
                                }
                                required
                            />
                            <div className="form-field">
                                <label
                                    htmlFor="subcategory-category"
                                    className="form-label"
                                >
                                    Category
                                </label>
                                <select
                                    id="subcategory-category"
                                    className="form-input"
                                    value={subCategoryForm.categoryId}
                                    onChange={(event) =>
                                        setSubCategoryForm((prev) => ({
                                            ...prev,
                                            categoryId: event.target.value,
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select category</option>
                                    {categories.map((category) => (
                                        <option
                                            key={
                                                category.categoryId ??
                                                category.id
                                            }
                                            value={
                                                category.categoryId ??
                                                category.id
                                            }
                                        >
                                            {category.categoryName ??
                                                category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <Button type="submit" loading={saving}>
                                {editingSubCategoryId
                                    ? "Update Subcategory"
                                    : "Create Subcategory"}
                            </Button>
                        </form>
                    </div>

                    <div className="card">
                        <div className="card-title">Subcategories</div>
                        {subCategories.length === 0 ? (
                            <div className="empty-state">
                                No subcategories have been created.
                            </div>
                        ) : (
                            <div className="item-card-list">
                                {subCategories.map((subCategory, index) => (
                                    <div
                                        key={
                                            subCategory.subCategoryID ??
                                            subCategory.id ??
                                            index
                                        }
                                        className="item-card-row"
                                    >
                                        <div>
                                            <div className="item-card-title">
                                                {subCategory.subCategoryName ??
                                                    subCategory.name}
                                            </div>
                                            <div className="item-card-meta">
                                                {subCategory.category
                                                    ?.categoryName ||
                                                    subCategory.categoryName ||
                                                    "Unassigned"}
                                            </div>
                                        </div>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "0.5rem",
                                            }}
                                        >
                                            <Button
                                                variant="secondary"
                                                onClick={() =>
                                                    editSubCategory(subCategory)
                                                }
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                variant="danger"
                                                onClick={() =>
                                                    removeSubCategory(
                                                        subCategory.subCategoryID ??
                                                            subCategory.id
                                                    )
                                                }
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CategoriesPage;
