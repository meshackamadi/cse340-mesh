import db from './db.js';

const getAllProjects = async () => {
    const query = `
        SELECT
            service_project.project_id,
            service_project.project_title,
            TO_CHAR(service_project.project_date, 'FMMonth DD, YYYY') AS project_date,
            organization.name AS organization_name
        FROM public.service_project
        JOIN public.organization
          ON organization.organization_id = service_project.organization_id
        ORDER BY service_project.project_date, service_project.project_id;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT
            project_id,
            organization_id,
            project_title,
            TO_CHAR(project_date, 'FMMonth DD, YYYY') AS project_date
        FROM public.service_project
        WHERE organization_id = $1
        ORDER BY project_date;
    `;

    const queryParams = [organizationId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const getUpcomingProjects = async (numberOfProjects) => {
    const query = `
        SELECT
            service_project.project_id,
            service_project.project_title AS title,
            NULL::text AS description,
            TO_CHAR(service_project.project_date, 'FMMonth DD, YYYY') AS date,
            TO_CHAR(service_project.project_date, 'YYYY-MM-DD') AS date_raw,
            NULL::text AS location,
            service_project.organization_id,
            organization.name AS organization_name
        FROM public.service_project
        JOIN public.organization
          ON organization.organization_id = service_project.organization_id
        WHERE service_project.project_date >= CURRENT_DATE
        ORDER BY service_project.project_date, service_project.project_id
        LIMIT $1;
    `;

    const result = await db.query(query, [numberOfProjects]);

    return result.rows;
};

const getProjectDetails = async (id) => {
    const query = `
        SELECT
            service_project.project_id,
            service_project.project_title AS title,
            NULL::text AS description,
            TO_CHAR(service_project.project_date, 'FMMonth DD, YYYY') AS date,
            TO_CHAR(service_project.project_date, 'YYYY-MM-DD') AS date_raw,
            NULL::text AS location,
            service_project.organization_id,
            organization.name AS organization_name
        FROM public.service_project
        JOIN public.organization
          ON organization.organization_id = service_project.organization_id
        WHERE service_project.project_id = $1;
    `;

    const result = await db.query(query, [id]);

    return result.rows.length > 0 ? result.rows[0] : null;
};

const createProject = async (title, projectDate, organizationId) => {
    const query = `
        INSERT INTO public.service_project (project_title, project_date, organization_id)
        VALUES ($1, $2, $3)
        RETURNING project_id;
    `;
    const result = await db.query(query, [title, projectDate, organizationId]);
    if (result.rows.length === 0) throw new Error('Failed to create service project');
    return result.rows[0].project_id;
};

const updateProject = async (projectId, title, projectDate, organizationId) => {
    const query = `
        UPDATE public.service_project
        SET project_title = $1, project_date = $2, organization_id = $3
        WHERE project_id = $4
        RETURNING project_id;
    `;
    const result = await db.query(query, [title, projectDate, organizationId, projectId]);
    return result.rows.length > 0 ? result.rows[0].project_id : null;
};

const replaceProjectCategories = async (projectId, categoryIds) => {
    await db.query(
        'DELETE FROM public.service_project_category WHERE project_id = $1;',
        [projectId]
    );
    for (const categoryId of categoryIds) {
        await db.query(
            `INSERT INTO public.service_project_category (project_id, category_id)
             VALUES ($1, $2);`,
            [projectId, categoryId]
        );
    }
};

export {
    getAllProjects,
    getProjectsByOrganizationId,
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject,
    replaceProjectCategories
};
