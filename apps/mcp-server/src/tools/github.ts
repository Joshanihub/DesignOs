import { z } from 'zod';

// GitHub API schemas
export const GitHubRepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable(),
  private: z.boolean(),
  html_url: z.string(),
  clone_url: z.string(),
  default_branch: z.string(),
  language: z.string().nullable(),
  stargazers_count: z.number(),
  forks_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const GitHubBranchSchema = z.object({
  name: z.string(),
  commit: z.object({
    sha: z.string(),
    url: z.string(),
  }),
  protected: z.boolean(),
});

export const GitHubPullRequestSchema = z.object({
  number: z.number(),
  title: z.string(),
  body: z.string().nullable(),
  state: z.enum(['open', 'closed', 'merged']),
  html_url: z.string(),
  user: z.object({
    login: z.string(),
    html_url: z.string(),
  }),
  base: z.object({
    ref: z.string(),
    sha: z.string(),
  }),
  head: z.object({
    ref: z.string(),
    sha: z.string(),
  }),
  created_at: z.string(),
  updated_at: z.string(),
  draft: z.boolean(),
});

export const GitHubFileSchema = z.object({
  name: z.string(),
  path: z.string(),
  sha: z.string(),
  size: z.number(),
  url: z.string(),
  html_url: z.string(),
  git_url: z.string(),
  type: z.string(),
  content: z.string().optional(),
  encoding: z.string().optional(),
});

// Types
export type GitHubRepo = z.infer<typeof GitHubRepoSchema>;
export type GitHubBranch = z.infer<typeof GitHubBranchSchema>;
export type GitHubPullRequest = z.infer<typeof GitHubPullRequestSchema>;
export type GitHubFile = z.infer<typeof GitHubFileSchema>;

export interface GitHubConfig {
  token?: string;
  apiUrl?: string;
}

export interface CreatePullRequestOptions {
  owner: string;
  repo: string;
  title: string;
  body: string;
  head: string;
  base?: string;
  draft?: boolean;
}

export interface CommitFilesOptions {
  owner: string;
  repo: string;
  branch: string;
  message: string;
  files: Array<{
    path: string;
    content: string;
    mode?: '100644' | '100755' | '040000' | '160000' | '120000';
  }>;
  author?: {
    name: string;
    email: string;
  };
}

export interface FileStructure {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  children?: FileStructure[];
}

export class GitHubIntegration {
  private config: GitHubConfig;
  private baseUrl: string;

  constructor(config: GitHubConfig = {}) {
    this.config = {
      ...config,
      apiUrl: config.apiUrl || 'https://api.github.com',
    };
    this.baseUrl = this.config.apiUrl!;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    };

    if (this.config.token) {
      headers['Authorization'] = `token ${this.config.token}`;
    }

    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`GitHub API error: ${response.status} ${error}`);
    }

    return response.json();
  }

  // Repository operations
  async getRepository(owner: string, repo: string): Promise<GitHubRepo> {
    const data = await this.request(`/repos/${owner}/${repo}`);
    return GitHubRepoSchema.parse(data);
  }

  async listRepositories(owner?: string): Promise<GitHubRepo[]> {
    const endpoint = owner ? `/users/${owner}/repos` : '/user/repos';
    const data = await this.request(endpoint);
    return z.array(GitHubRepoSchema).parse(data);
  }

  async createRepository(owner: string, repo: string, options: {
    description?: string;
    private?: boolean;
    auto_init?: boolean;
  } = {}): Promise<GitHubRepo> {
    const data = await this.request(`/user/repos`, {
      method: 'POST',
      body: JSON.stringify({
        name: repo,
        description: options.description,
        private: options.private || false,
        auto_init: options.auto_init || false,
      }),
    });
    return GitHubRepoSchema.parse(data);
  }

  // Branch operations
  async listBranches(owner: string, repo: string): Promise<GitHubBranch[]> {
    const data = await this.request(`/repos/${owner}/${repo}/branches`);
    return z.array(GitHubBranchSchema).parse(data);
  }

  async getBranch(owner: string, repo: string, branch: string): Promise<GitHubBranch> {
    const data = await this.request(`/repos/${owner}/${repo}/branches/${branch}`);
    return GitHubBranchSchema.parse(data);
  }

  async getBaseBranch(owner: string, repo: string): Promise<string> {
    const repoData = await this.getRepository(owner, repo);
    return repoData.default_branch;
  }

  // File operations
  async getFile(owner: string, repo: string, path: string, ref?: string): Promise<GitHubFile> {
    const endpoint = ref 
      ? `/repos/${owner}/${repo}/contents/${path}?ref=${ref}`
      : `/repos/${owner}/${repo}/contents/${path}`;
    
    const data = await this.request(endpoint);
    return GitHubFileSchema.parse(data);
  }

  async createOrUpdateFile(
    owner: string,
    repo: string,
    path: string,
    content: string,
    message: string,
    branch?: string,
    sha?: string
  ): Promise<GitHubFile> {
    const body: any = {
      message,
      content: Buffer.from(content).toString('base64'),
      branch: branch || (await this.getBaseBranch(owner, repo)),
    };

    if (sha) {
      body.sha = sha;
    }

    const data = await this.request(`/repos/${owner}/${repo}/contents/${path}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    return GitHubFileSchema.parse(data);
  }

  async deleteFile(
    owner: string,
    repo: string,
    path: string,
    message: string,
    sha: string,
    branch?: string
  ): Promise<void> {
    const body = {
      message,
      sha,
      branch: branch || (await this.getBaseBranch(owner, repo)),
    };

    await this.request(`/repos/${owner}/${repo}/contents/${path}`, {
      method: 'DELETE',
      body: JSON.stringify(body),
    });
  }

  async generateFileStructure(owner: string, repo: string, path?: string, ref?: string): Promise<FileStructure> {
    const endpoint = path 
      ? `/repos/${owner}/${repo}/contents/${path}${ref ? `?ref=${ref}` : ''}`
      : `/repos/${owner}/${repo}/contents${ref ? `?ref=${ref}` : ''}`;
    
    const data = await this.request(endpoint);

    if (Array.isArray(data)) {
      // Directory
      const structure: FileStructure = {
        name: path?.split('/').pop() || repo,
        path: path || '',
        type: 'directory',
        children: [],
      };

      for (const item of data) {
        if (item.type === 'dir') {
          const childStructure = await this.generateFileStructure(owner, repo, item.path, ref);
          structure.children!.push(childStructure);
        } else {
          structure.children!.push({
            name: (item as any).name,
            path: (item as any).path,
            type: 'file',
            size: (item as any).size,
          });
        }
      }

      return structure;
    } else {
      // Single file
      return {
        name: (data as any).name,
        path: (data as any).path,
        type: 'file',
        size: (data as any).size,
      };
    }
  }

  async loadDesign(owner: string, repo: string, path: string, ref?: string): Promise<string> {
    const file = await this.getFile(owner, repo, path, ref);
    
    if (file.content && file.encoding === 'base64') {
      return Buffer.from(file.content, 'base64').toString('utf-8');
    }
    
    throw new Error('File content not available or not base64 encoded');
  }

  async commitFiles(options: CommitFilesOptions): Promise<{ sha: string; html_url: string }> {
    const { owner, repo, branch, message, files, author } = options;
    
    // Get current branch info
    const branchInfo = await this.getBranch(owner, repo, branch);
    const baseTreeSha = branchInfo.commit.sha;

    // Create file blobs
    const fileBlobs = await Promise.all(
      files.map(async (file) => {
        const response = await this.request(`/repos/${owner}/${repo}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({
            content: file.content,
            encoding: 'base64',
          }),
        }) as { sha: string };
        return { path: file.path, sha: response.sha, mode: file.mode || '100644' };
      })
    );

    // Create tree
    const treeResponse = await this.request(`/repos/${owner}/${repo}/git/trees`, {
      method: 'POST',
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: fileBlobs.map(blob => ({
          path: blob.path,
          mode: blob.mode,
          type: 'blob',
          sha: blob.sha,
        })),
      }),
    }) as { sha: string };

    // Create commit
    const commitData: any = {
      message,
      tree: treeResponse.sha,
      parents: [baseTreeSha],
    };

    if (author) {
      commitData.author = {
        name: author.name,
        email: author.email,
      };
    }

    const commitResponse = await this.request(`/repos/${owner}/${repo}/git/commits`, {
      method: 'POST',
      body: JSON.stringify(commitData),
    }) as { sha: string };

    // Update branch reference
    await this.request(`/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
      method: 'PATCH',
      body: JSON.stringify({
        sha: commitResponse.sha,
      }),
    });

    return {
      sha: commitResponse.sha,
      html_url: `https://github.com/${owner}/${repo}/commit/${commitResponse.sha}`,
    };
  }

  // Pull request operations
  async createPullRequest(options: CreatePullRequestOptions): Promise<GitHubPullRequest> {
    const { owner, repo, title, body, head, base, draft } = options;
    
    const requestData: any = {
      title,
      body,
      head,
      base: base || (await this.getBaseBranch(owner, repo)),
      draft: draft || false,
    };

    const data = await this.request(`/repos/${owner}/${repo}/pulls`, {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
    
    return GitHubPullRequestSchema.parse(data);
  }

  async getPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open'): Promise<GitHubPullRequest[]> {
    const data = await this.request(`/repos/${owner}/${repo}/pulls?state=${state}`);
    return z.array(GitHubPullRequestSchema).parse(data);
  }

  async getPullRequest(owner: string, repo: string, number: number): Promise<GitHubPullRequest> {
    const data = await this.request(`/repos/${owner}/${repo}/pulls/${number}`);
    return GitHubPullRequestSchema.parse(data);
  }

  async updatePullRequest(
    owner: string,
    repo: string,
    number: number,
    updates: {
      title?: string;
      body?: string;
      state?: 'open' | 'closed';
    }
  ): Promise<GitHubPullRequest> {
    const data = await this.request(`/repos/${owner}/${repo}/pulls/${number}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    return GitHubPullRequestSchema.parse(data);
  }

  // Authentication helpers
  async exchangeCodeForToken(code: string, clientId: string, clientSecret: string): Promise<{ access_token: string }> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to exchange code for token');
    }

    return response.json();
  }

  async getUserInfo(): Promise<any> {
    return this.request('/user');
  }

  async validateToken(): Promise<boolean> {
    try {
      await this.getUserInfo();
      return true;
    } catch {
      return false;
    }
  }

  // DesignOS-specific methods
  async push(args: any): Promise<{ success: boolean; url?: string; error?: string }> {
    try {
      const { designId, repository, branch, fileStructure, prTitle, prDescription } = args;
      
      if (!designId || !repository) {
        throw new Error('designId and repository are required');
      }

      const [owner, repo] = repository.split('/');
      if (!owner || !repo) {
        throw new Error('Repository must be in format "owner/repo"');
      }

      // Load design (this would integrate with the design system)
      const designContent = await this.loadDesign(owner, repo, designId);
      
      // Generate file structure based on fileStructure parameter
      let files: Array<{ path: string; content: string; mode?: '100644' | '100755' | '040000' | '160000' | '120000' }> = [];
      
      switch (fileStructure) {
        case 'single-file':
          files = [{ path: 'index.html', content: designContent }];
          break;
        case 'component-folder':
          files = [
            { path: 'src/index.html', content: designContent },
            { path: 'src/styles.css', content: '/* Generated styles */' },
            { path: 'src/script.js', content: '// Generated script' }
          ];
          break;
        case 'full-project':
          files = [
            { path: 'index.html', content: designContent },
            { path: 'package.json', content: JSON.stringify({ name: repository, version: '1.0.0' }, null, 2) },
            { path: 'README.md', content: `# ${repository}\n\nGenerated by DesignOS` }
          ];
          break;
        default:
          files = [{ path: 'index.html', content: designContent }];
      }

      // Create branch if specified
      const branchName = branch || `designos-${Date.now()}`;
      const baseBranch = await this.getBaseBranch(owner, repo);
      
      if (branchName !== baseBranch) {
        // Create new branch from base
        const baseBranchInfo = await this.getBranch(owner, repo, baseBranch);
        await this.request(`/repos/${owner}/${repo}/git/refs`, {
          method: 'POST',
          body: JSON.stringify({
            ref: `refs/heads/${branchName}`,
            sha: baseBranchInfo.commit.sha,
          }),
        });
      }

      // Commit files
      const commitResult = await this.commitFiles({
        owner,
        repo,
        branch: branchName,
        message: `Add design from DesignOS - ${designId}`,
        files,
      });

      // Create pull request if branch was created
      if (branchName !== baseBranch) {
        const prResult = await this.createPullRequest({
          owner,
          repo,
          title: prTitle || `DesignOS Design: ${designId}`,
          body: prDescription || `Design generated by DesignOS\n\nDesign ID: ${designId}`,
          head: branchName,
          base: baseBranch,
        });

        return {
          success: true,
          url: prResult.html_url,
        };
      }

      return {
        success: true,
        url: commitResult.html_url,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
