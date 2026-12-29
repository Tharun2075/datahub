import i18next from 'i18next';
import mapValues from 'lodash/mapValues';

import { EntityTabPath } from '@app/entityV2/shared/constants';
import { EntitySidebarTab, EntityTab } from '@app/entityV2/shared/types';

import { DataHubPageModuleType, EntityPrivileges, EntityType } from '@types';

interface VersionLabelSource {
    isHead?: boolean | null;
    version?: { versionTag?: string | null } | null;
}

/** The label shown for a version. The live entity of a snapshot set stores the tag "HEAD" and reads "Live". */
export function getVersionLabel(versionProperties?: VersionLabelSource | null): string | undefined {
    if (versionProperties?.isHead) return i18next.t('entity.shared.versioning:live');
    return versionProperties?.version?.versionTag ?? undefined;
}

/** A snapshot can't be changed by anyone, so only the rights to view it are kept. */
export function toReadOnlyPrivileges(privileges?: EntityPrivileges | null): EntityPrivileges {
    return mapValues(privileges, (value, key) =>
        typeof value === 'boolean' ? value && key.startsWith('canView') : value,
    ) as EntityPrivileges;
}

/** Applies `toReadOnlyPrivileges` to a profile query result (`{ dataset: {...} }`) that holds a snapshot. */
export function makeSnapshotReadOnly<T>(data: T): T {
    if (!data) return data;
    return mapValues(data as Record<string, any>, (entity) =>
        entity?.versionProperties?.isSnapshot
            ? { ...entity, privileges: toReadOnlyPrivileges(entity.privileges) }
            : entity,
    ) as T;
}

// These are found through the graph or by search, which don't cover snapshots, so they would look empty.
const LIVE_ONLY_TABS = new Set<string>([
    EntityTabPath.LINEAGE,
    EntityTabPath.RELATED_TERMS,
    EntityTabPath.RELATED_ASSETS,
    EntityTabPath.FEATURES,
    EntityTabPath.QUERIES,
    EntityTabPath.QUALITY,
    EntityTabPath.INCIDENTS,
]);

/** Works on profile tabs, identified by path, and on sidebar tabs, identified by key. */
export function replaceLiveOnlyTabs<T extends EntityTab | EntitySidebarTab>(tabs: T[], component: T['component']): T[] {
    return tabs.map((tab) =>
        LIVE_ONLY_TABS.has('path' in tab ? tab.path : tab.key) ? { ...tab, component, properties: undefined } : tab,
    );
}

/** The same for summary modules. A data product stores its assets itself, so a snapshot keeps them. */
export function isLiveOnlyModule(moduleType: DataHubPageModuleType, entityType: EntityType): boolean {
    if (moduleType === DataHubPageModuleType.Assets) return entityType === EntityType.GlossaryTerm;
    return moduleType === DataHubPageModuleType.Lineage || moduleType === DataHubPageModuleType.RelatedTerms;
}
