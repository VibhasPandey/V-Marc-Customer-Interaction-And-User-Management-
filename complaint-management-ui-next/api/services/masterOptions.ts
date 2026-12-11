import sql from 'mssql';
import { initializeDatabase } from '../db/initialize';

export type MasterOptionMap = Record<string, Record<string, string[]>>;

export async function getMasterOptionSets(): Promise<MasterOptionMap> {
  const pool = await initializeDatabase();
  const result = await pool.request().query<{ MasterKey: string; ParentOption: string; OptionsJson: string }>(
    'SELECT MasterKey, ParentOption, OptionsJson FROM dbo.MasterOptionSets',
  );
  return Object.fromEntries(result.recordset.reduce<Map<string, Record<string, string[]>>>((map, row) => {
    const scopes = map.get(row.MasterKey) ?? {};
    scopes[row.ParentOption] = JSON.parse(row.OptionsJson) as string[];
    map.set(row.MasterKey, scopes);
    return map;
  }, new Map()));
}

export async function saveMasterOptionSet(key: string, parent: string | undefined, options: string[]): Promise<void> {
  if (!key.trim() || !Array.isArray(options) || options.some((option) => typeof option !== 'string')) {
    throw new Error('A master key and string options are required.');
  }
  const pool = await initializeDatabase();
  await pool.request()
    .input('key', sql.NVarChar(200), key)
    .input('parent', sql.NVarChar(200), parent || '*')
    .input('options', sql.NVarChar(sql.MAX), JSON.stringify(options))
    .query(`MERGE dbo.MasterOptionSets AS target
      USING (SELECT @key AS MasterKey, @parent AS ParentOption) AS source
      ON target.MasterKey = source.MasterKey AND target.ParentOption = source.ParentOption
      WHEN MATCHED THEN UPDATE SET OptionsJson = @options, UpdatedAt = SYSUTCDATETIME()
      WHEN NOT MATCHED THEN INSERT (MasterKey, ParentOption, OptionsJson) VALUES (@key, @parent, @options);`);
}
