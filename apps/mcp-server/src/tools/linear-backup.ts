import { z } from 'zod';

const linearSchema = z.object({
  accessToken: z.string().optional(),
  teamId: z.string().optional(),
  projectId: z.string().optional(),
  issueId: z.string().optional(),
});

export class LinearIntegration {
  private accessToken: string;
  private apiEndpoint: string = 'https://api.linear.app/graphql';

  constructor() {
    this.accessToken = process.env.LINEAR_ACCESS_TOKEN || '';
  }

  private async makeRequest(query: string, variables: any = {}) {
    const response = await fetch(this.apiEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      throw new Error(`Linear API error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    if (result.errors) {
      throw new Error(`Linear GraphQL error: ${result.errors.map((e: any) => e.message).join(', ')}`);
    }

    return result.data;
  }

  async getIssues(args: any) {
    first?: number;
    after?: string;
    filter?: {
      state?: { type: { name: { eq?: string; ne?: string } } };
      assignee?: { id?: { eq?: string; ne?: string } };
      priority?: { eq?: number; lt?: number; gt?: number };
      dueDate?: { lt?: string; gt?: string; gte?: string; lte?: string };
      labels?: { some?: { name?: { eq?: string; ne?: string } } };
    };
    orderBy?: string;
  }) {
    const { teamId, first = 50, after, filter, orderBy = 'createdAt' } = args;

    let queryFilter = '';
    if (filter) {
      const filters = [];
      if (filter.state) filters.push(`state: { type: { name: { ${Object.entries(filter.state).map(([k, v]) => `${k}: "${v}"`).join(', ')} } }`);
      if (filter.assignee) filters.push(`assignee: { ${Object.entries(filter.assignee).map(([k, v]) => `${k}: "${v}"`).join(', ')} }`);
      if (filter.priority) filters.push(`priority: { ${Object.entries(filter.priority).map(([k, v]) => `${k}: ${v}`).join(', ')} }`);
      if (filter.dueDate) filters.push(`dueDate: { ${Object.entries(filter.dueDate).map(([k, v]) => `${k}: "${v}"`).join(', ')} }`);
      if (filter.labels?.some) filters.push(`labels: { some: { name: { ${Object.entries(filter.labels.some).map(([k, v]) => `${k}: "${v}"`).join(', ')} } } }`);
      queryFilter = `filter: { ${filters.join(', ')} }`;
    }

    const query = `
      query GetIssues($teamId: String!, $first: Int!, $after: String, $orderBy: IssueOrderBy!) {
        issues(first: $first, after: $after, filter: { team: { id: { eq: $teamId } } ${queryFilter ? ', ' + queryFilter : ''} }, orderBy: $orderBy) {
          nodes {
            id
            title
            description
            priority
            state {
              id
              name
              color
              type
            }
            assignee {
              id
              name
              email
              avatarUrl
            }
            createdAt
            updatedAt
            dueDate
            labels {
              nodes {
                id
                name
                color
              }
            }
            project {
              id
              name
            }
            url
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    const variables = { teamId, first, after, orderBy };
    return await this.makeRequest(query, variables);
  }

  async createIssue(args: z.infer<typeof linearSchema> & {
    title: string;
    description?: string;
    projectId?: string;
    stateId?: string;
    assigneeId?: string;
    priority?: number;
    labelIds?: string[];
    dueDate?: string;
  }) {
    const { teamId, title, description, projectId, stateId, assigneeId, priority, labelIds, dueDate } = args;

    const query = `
      mutation CreateIssue($input: IssueCreateInput!) {
        issueCreate(input: $input) {
          success
          issue {
            id
            title
            description
            priority
            state {
              id
              name
              color
            }
            assignee {
              id
              name
              email
              avatarUrl
            }
            createdAt
            updatedAt
            dueDate
            labels {
              nodes {
                id
                name
                color
              }
            }
            project {
              id
              name
            }
            url
          }
        }
      }
    `;

    const input: any = {
      title,
      description,
      teamId,
    };

    if (projectId) input.projectId = projectId;
    if (stateId) input.stateId = stateId;
    if (assigneeId) input.assigneeId = assigneeId;
    if (priority) input.priority = priority;
    if (labelIds) input.labelIds = labelIds;
    if (dueDate) input.dueDate = dueDate;

    return await this.makeRequest(query, { input });
  }

  async updateIssue(args: z.infer<typeof linearSchema> & {
    issueId: string;
    title?: string;
    description?: string;
    stateId?: string;
    assigneeId?: string;
    priority?: number;
    labelIds?: string[];
    dueDate?: string;
  }) {
    const { issueId, title, description, stateId, assigneeId, priority, labelIds, dueDate } = args;

    const query = `
      mutation UpdateIssue($id: String!, $input: IssueUpdateInput!) {
        issueUpdate(id: $id, input: $input) {
          success
          issue {
            id
            title
            description
            priority
            state {
              id
              name
              color
            }
            assignee {
              id
              name
              email
              avatarUrl
            }
            createdAt
            updatedAt
            dueDate
            labels {
              nodes {
                id
                name
                color
              }
            }
            project {
              id
              name
            }
            url
          }
        }
      }
    `;

    const input: any = {};
    if (title !== undefined) input.title = title;
    if (description !== undefined) input.description = description;
    if (stateId !== undefined) input.stateId = stateId;
    if (assigneeId !== undefined) input.assigneeId = assigneeId;
    if (priority !== undefined) input.priority = priority;
    if (labelIds !== undefined) input.labelIds = labelIds;
    if (dueDate !== undefined) input.dueDate = dueDate;

    return await this.makeRequest(query, { id: issueId, input });
  }

  async getIssue(args: z.infer<typeof linearSchema>) {
    const { issueId } = args;

    const query = `
      query GetIssue($id: String!) {
        issue(id: $id) {
          id
          title
          description
          priority
          state {
            id
            name
            color
            type
          }
          assignee {
            id
            name
            email
            avatarUrl
          }
          createdAt
          updatedAt
          dueDate
          labels {
            nodes {
              id
              name
              color
            }
          }
          project {
            id
            name
          }
          comments {
            nodes {
              id
              body
              user {
                id
                name
                email
                avatarUrl
              }
              createdAt
              updatedAt
            }
          }
          url
        }
      }
    `;

    return await this.makeRequest(query, { id: issueId });
  }

  async getProjects(args: z.infer<typeof linearSchema> & {
    first?: number;
    after?: string;
  }) {
    const { teamId, first = 50, after } = args;

    const query = `
      query GetProjects($teamId: String!, $first: Int!, $after: String) {
        projects(first: $first, after: $after, filter: { team: { id: { eq: $teamId } } }) {
          nodes {
            id
            name
            description
            color
            icon
            state
            url
            createdAt
            updatedAt
            completedAt
            targetDate
            lead {
              id
              name
              email
              avatarUrl
            }
            members {
              nodes {
                id
                name
                email
                avatarUrl
              }
            }
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    return await this.makeRequest(query, { teamId, first, after });
  }

  async getTeams(args: {
    first?: number;
    after?: string;
  }) {
    const { first = 50, after } = args;

    const query = `
      query GetTeams($first: Int!, $after: String) {
        teams(first: $first, after: $after) {
          nodes {
            id
            name
            description
            icon
            url
            createdAt
            updatedAt
            members {
              nodes {
                id
                name
                email
                avatarUrl
                role
              }
            }
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    return await this.makeRequest(query, { first, after });
  }

  async getStates(args: z.infer<typeof linearSchema>) {
    const { teamId } = args;

    const query = `
      query GetStates($teamId: String!) {
        team(id: $teamId) {
          states {
            nodes {
              id
              name
              color
              type
              position
              description
            }
          }
        }
      }
    `;

    return await this.makeRequest(query, { teamId });
  }

  async getLabels(args: z.infer<typeof linearSchema>) {
    const { teamId } = args;

    const query = `
      query GetLabels($teamId: String!) {
        team(id: $teamId) {
          labels {
            nodes {
              id
              name
              color
              description
            }
          }
        }
      }
    `;

    return await this.makeRequest(query, { teamId });
  }

  async createComment(args: z.infer<typeof linearSchema> & {
    issueId: string;
    body: string;
  }) {
    const { issueId, body } = args;

    const query = `
      mutation CreateComment($input: CommentCreateInput!) {
        commentCreate(input: $input) {
          success
          comment {
            id
            body
            user {
              id
              name
              email
              avatarUrl
            }
            createdAt
            updatedAt
          }
        }
      }
    `;

    return await this.makeRequest(query, {
      input: {
        issueId,
        body,
      },
    });
  }

  async getUsers(args: {
    first?: number;
    after?: string;
    filter?: {
      displayName?: { contains?: string };
      email?: { eq?: string; contains?: string };
    };
  }) {
    const { first = 50, after, filter } = args;

    let queryFilter = '';
    if (filter) {
      const filters = [];
      if (filter.displayName) filters.push(`displayName: { ${Object.entries(filter.displayName).map(([k, v]) => `${k}: "${v}"`).join(', ')} }`);
      if (filter.email) filters.push(`email: { ${Object.entries(filter.email).map(([k, v]) => `${k}: "${v}"`).join(', ')} }`);
      queryFilter = `filter: { ${filters.join(', ')} }`;
    }

    const query = `
      query GetUsers($first: Int!, $after: String) {
        users(first: $first, after: $after${queryFilter ? ', ' + queryFilter : ''}) {
          nodes {
            id
            name
            displayName
            email
            avatarUrl
            active
            isAdmin
            createdAt
            updatedAt
          }
          pageInfo {
            hasNextPage
            endCursor
          }
        }
      }
    `;

    return await this.makeRequest(query, { first, after });
  }
}
