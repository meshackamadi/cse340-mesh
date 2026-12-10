import {
    getAllCategories,
    getCategoryDetails,
    getProjectsByCategoryId,
    createCategory as createCategoryInDb,
    updateCategory as updateCategoryInDb
} from '../models/categories.js';

const showCategoriesPage = async (req, res) => {
    const categories = await getAllCategories();
    const title = 'Service Categories';

    res.render('categories', { title, categories });
};

const showCategoryDetailsPage = async (req, res) => {
    const categoryId = req.params.id;
    const category = await getCategoryDetails(categoryId);
    const projects = await getProjectsByCategoryId(categoryId);
    const title = 'Category Details';

    res.render('category', { title, category, projects });
};

const showNewCategoryForm = (req, res) => {
    res.render('new-category', { title: 'Add New Category' });
};

const processNewCategoryForm = async (req, res) => {
    const name = req.body.name?.trim();
    let error;

    if (!name) {
        error = 'Category name is required.';
    } else if (name.length < 3) {
        error = 'Category name must be at least 3 characters long.';
    } else if (name.length > 100) {
        error = 'Category name must be 100 characters or fewer.';
    }

    if (error) {
        return res.status(400).render('new-category', {
            title: 'Add New Category',
            category: { name: name || '' },
            error
        });
    }

    try {
        const categoryId = await createCategoryInDb(name);
        req.flash('success', 'Category added successfully!');
        res.redirect(`/category/${categoryId}`);
    } catch (databaseError) {
        if (databaseError.code === '23505') {
            return res.status(400).render('new-category', {
                title: 'Add New Category',
                category: { name },
                error: 'A category with that name already exists.'
            });
        }
        throw databaseError;
    }
};

const showEditCategoryForm = async (req, res) => {
    const category = await getCategoryDetails(req.params.id);

    if (!category) {
        return res.status(404).render('errors/404', {
            title: 'Category Not Found',
            error: 'The category you are looking for does not exist.'
        });
    }

    res.render('edit-category', { title: 'Edit Category', category });
};

const processEditCategoryForm = async (req, res) => {
    const categoryId = req.params.id;
    const name = req.body.name?.trim();
    let error;

    if (!name) {
        error = 'Category name is required.';
    } else if (name.length < 3) {
        error = 'Category name must be at least 3 characters long.';
    } else if (name.length > 100) {
        error = 'Category name must be 100 characters or fewer.';
    }

    if (error) {
        return res.status(400).render('edit-category', {
            title: 'Edit Category',
            category: { category_id: categoryId, name: name || '' },
            error
        });
    }

    try {
        const updatedId = await updateCategoryInDb(categoryId, name);
        if (!updatedId) {
            return res.status(404).render('errors/404', {
                title: 'Category Not Found',
                error: 'The category you are looking for does not exist.'
            });
        }
        req.flash('success', 'Category updated successfully!');
        res.redirect(`/category/${updatedId}`);
    } catch (databaseError) {
        if (databaseError.code === '23505') {
            return res.status(400).render('edit-category', {
                title: 'Edit Category',
                category: { category_id: categoryId, name },
                error: 'A category with that name already exists.'
            });
        }
        throw databaseError;
    }
};

export {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm
};
