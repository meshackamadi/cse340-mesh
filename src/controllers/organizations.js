import {
    getAllOrganizations,
    getOrganizationDetails,
    createOrganization as createOrganizationInDb
} from '../models/organizations.js';
import { getProjectsByOrganizationId } from '../models/projects.js';

// Function to show the list of all organizations
const showOrganizationsPage = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Our Partner Organizations';

    res.render('organizations', { title, organizations });
};

// Function to show the details of a specific organization
const showOrganizationDetailsPage = async (req, res) => {
    const organizationId = req.params.id;
    const organizationDetails = await getOrganizationDetails(organizationId);
    const projects = await getProjectsByOrganizationId(organizationId);
    const title = 'Organization Details';

    res.render('organization', { title, organizationDetails, projects });
};

// New function to show the form for adding a new organization
const showNewOrganizationForm = async (req, res) => {
    const title = 'Add New Organization';

    res.render('new-organization', { title });
}

const processNewOrganizationForm = async (req, res) => {
    const { name, description, contactEmail } = req.body;

    if (!name?.trim() || !description?.trim() || !contactEmail?.trim()) {
        return res.status(400).render('new-organization', {
            title: 'Add New Organization',
            error: 'Name, description, and contact email are required.'
        });
    }

    const logoFilename = 'placeholder-logo.png';
    const organizationId = await createOrganizationInDb(
        name.trim(),
        description.trim(),
        contactEmail.trim(),
        logoFilename
    );

    // Set a success flash message
    req.flash('success', 'Organization added successfully!');

    res.redirect(`/organization/${organizationId}`);
};

export {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm
};
