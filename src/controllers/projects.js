import {
    getProjectDetails,
    getUpcomingProjects,
    createProject as createProjectInDb,
    updateProject as updateProjectInDb,
    replaceProjectCategories
} from '../models/projects.js';
import { getCategoriesByProjectId, getAllCategories } from '../models/categories.js';
import { getAllOrganizations } from '../models/organizations.js';

const NUMBER_OF_UPCOMING_PROJECTS = 5;

const showProjectsPage = async (req, res) => {
    const serviceProjects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';

    res.render('projects', { title, serviceProjects });
};

const showProjectDetailsPage = async (req, res) => {
    const project = await getProjectDetails(req.params.id);
    const categories = project
        ? await getCategoriesByProjectId(project.project_id)
        : [];
    const title = 'Service Project Details';

    res.render('project', { title, project, categories });
};

const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const categories = await getAllCategories();
    res.render('new-project', { title: 'Add New Service Project', organizations, categories });
};

const processNewProjectForm = async (req, res) => {
    const title = req.body.title?.trim();
    const projectDate = req.body.projectDate?.trim();
    const organizationId = req.body.organizationId;
    const categoryIds = req.body.categoryIds
        ? (Array.isArray(req.body.categoryIds) ? req.body.categoryIds : [req.body.categoryIds])
        : [];
    let error;
    if (!title || !projectDate || !organizationId) {
        error = 'Title, date, and organization are required.';
    } else if (title.length < 3 || title.length > 200) {
        error = 'Project title must be between 3 and 200 characters.';
    }
    if (error) {
        const organizations = await getAllOrganizations();
        const categories = await getAllCategories();
        return res.status(400).render('new-project', {
            title: 'Add New Service Project',
            organizations,
            categories,
            project: { title, projectDate, organizationId, categoryIds },
            error
        });
    }
    const projectId = await createProjectInDb(title, projectDate, organizationId);
    await replaceProjectCategories(projectId, categoryIds);
    req.flash('success', 'Service project added successfully!');
    res.redirect(`/project/${projectId}`);
};

const showEditProjectForm = async (req, res) => {
    const project = await getProjectDetails(req.params.id);
    if (!project) {
        return res.status(404).render('errors/404', {
            title: 'Service Project Not Found',
            error: 'The service project you are looking for does not exist.'
        });
    }
    const organizations = await getAllOrganizations();
    const categories = await getAllCategories();
    const selectedCategories = await getCategoriesByProjectId(project.project_id);
    res.render('edit-project', {
        title: 'Edit Service Project',
        project,
        organizations,
        categories,
        selectedCategoryIds: selectedCategories.map(category => String(category.category_id))
    });
};

const processEditProjectForm = async (req, res) => {
    const title = req.body.title?.trim();
    const projectDate = req.body.projectDate?.trim();
    const organizationId = req.body.organizationId;
    const categoryIds = req.body.categoryIds
        ? (Array.isArray(req.body.categoryIds) ? req.body.categoryIds : [req.body.categoryIds])
        : [];
    let error;
    if (!title || !projectDate || !organizationId) {
        error = 'Title, date, and organization are required.';
    } else if (title.length < 3 || title.length > 200) {
        error = 'Project title must be between 3 and 200 characters.';
    }
    if (error) {
        const organizations = await getAllOrganizations();
        const categories = await getAllCategories();
        return res.status(400).render('edit-project', {
            title: 'Edit Service Project',
            project: {
                project_id: req.params.id,
                title,
                date: projectDate,
                organization_id: organizationId
            },
            organizations,
            categories,
            selectedCategoryIds: categoryIds.map(String),
            error
        });
    }
    const projectId = await updateProjectInDb(req.params.id, title, projectDate, organizationId);
    if (!projectId) {
        return res.status(404).render('errors/404', {
            title: 'Service Project Not Found',
            error: 'The service project you are looking for does not exist.'
        });
    }
    await replaceProjectCategories(projectId, categoryIds);
    req.flash('success', 'Service project updated successfully!');
    res.redirect(`/project/${projectId}`);
};

export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm
};
