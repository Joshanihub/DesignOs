import { SupabaseDB } from '@/lib/database/supabase-db';

type ProjectAsset = {
  id: string;
  storagePath: string;
  type: string;
  metadata: Record<string, unknown>;
};

let projectAssetsTableAvailable = true;

function isMissingTableError(error: unknown) {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'code' in error &&
      (error.code === 'PGRST205' || error.code === '42P01')
  );
}

function serializeAsset(asset: any): ProjectAsset {
  return {
    id: asset.id,
    storagePath: asset.storage_path,
    type: asset.asset_type,
    metadata: asset.metadata || {},
  };
}

export async function getAssetsByProject(projectIds: string[]) {
  const assetsByProject = new Map<string, ProjectAsset[]>();

  if (!projectAssetsTableAvailable || projectIds.length === 0) {
    return assetsByProject;
  }

  const { data, error } = await SupabaseDB.db
    .from('project_assets')
    .select('*')
    .in('project_id', projectIds);

  if (error) {
    if (isMissingTableError(error)) {
      projectAssetsTableAvailable = false;
    } else {
      console.warn('[Projects API] Project assets query failed:', error);
    }

    return assetsByProject;
  }

  return (data || []).reduce((map, asset) => {
    const projectAssets = map.get(asset.project_id) || [];
    projectAssets.push(serializeAsset(asset));
    map.set(asset.project_id, projectAssets);
    return map;
  }, assetsByProject);
}

export async function getProjectAssets(projectId: string) {
  const assetsByProject = await getAssetsByProject([projectId]);
  return assetsByProject.get(projectId) || [];
}
