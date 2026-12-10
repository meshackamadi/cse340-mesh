import {
    getAllOrganizations,
    getOrganizationDetails,
    createOrganization as createOrganizationInDb,
    updateOrganization as updateOrganizationInDb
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
    const trimmedName = name?.trim();
    const trimmedDescription = description?.trim();
    const trimmedEmail = contactEmail?.trim();

    if (!trimmedName || !trimmedDescription || !trimmedEmail) {
        return res.status(400).render('new-organization', {
            title: 'Add New Organization',
            error: 'Name, description, and contact email are required.'
        });
    }
    if (trimmedName.length < 3 || trimmedName.length > 150) {
        return res.status(400).render('new-organization', {
            title: 'Add New Organization',
            error: 'Organization name must be between 3 and 150 characters.'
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

const showEditOrganizationForm = async (req, res) => {
    const organization = await getOrganizationDetails(req.params.id);
    if (!organization) {
        return res.status(404).render('errors/404', {
            title: 'Organization Not Found',
            error: 'The organization you are looking for does not exist.'
        });
    }
    res.render('edit-organization', { title: 'Edit Organization', organization });
};

const processEditOrganizationForm = async (req, res) => {
    const { name, description, contactEmail } = req.body;
    const trimmed = {
        name: name?.trim(),
        description: description?.trim(),
        contactEmail: contactEmail?.trim()
    };
    let error;
    if (!trimmed.name || !trimmed.description || !trimmed.contactEmail) {
        error = 'Name, description, and contact email are required.';
    } else if (trimmed.name.length > 150) {
        error = 'Organization name must be 150 characters or fewer.';
    }
    if (error) {
        return res.status(400).render('edit-organization', {
            title: 'Edit Organization',
            organization: {
                organization_id: req.params.id,
                name: trimmed.name || '',
                description: trimmed.description || '',
                contact_email: trimmed.contactEmail || '',
                logo_filename: 'placeholder-logo.png'
            },
            error
        });
    }
    const organizationId = await updateOrganizationInDb(
        req.params.id,
        trimmed.name,
        trimmed.description,
        trimmed.contactEmail
    );
    if (!organizationId) {
        return res.status(404).render('errors/404', {
            title: 'Organization Not Found',
            error: 'The organization you are looking for does not exist.'
        });
    }
    req.flash('success', 'Organization updated successfully!');
    res.redirect(`/organization/${organizationId}`);
};

export {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm
};
