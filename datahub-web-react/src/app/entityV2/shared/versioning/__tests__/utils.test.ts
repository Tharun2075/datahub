import { EntitySidebarTab, EntityTab } from '@app/entityV2/shared/types';
import {
    getVersionLabel,
    isLiveOnlyModule,
    makeSnapshotReadOnly,
    replaceLiveOnlyTabs,
    toReadOnlyPrivileges,
} from '@app/entityV2/shared/versioning/utils';

import { DataHubPageModuleType, EntityPrivileges, EntityType } from '@types';

vi.mock('i18next', () => ({ default: { t: () => 'Live' } }));

describe('getVersionLabel', () => {
    it('reads "Live" for the live entity of a snapshot set', () => {
        expect(getVersionLabel({ isHead: true, version: { versionTag: 'HEAD' } })).toBe('Live');
    });

    it('keeps the tag of every other version, even one that is itself called HEAD', () => {
        expect(getVersionLabel({ isHead: false, version: { versionTag: '3' } })).toBe('3');
        expect(getVersionLabel({ isHead: false, version: { versionTag: 'HEAD' } })).toBe('HEAD');
    });

    it('is empty without a version', () => {
        expect(getVersionLabel(undefined)).toBeUndefined();
    });
});

describe('toReadOnlyPrivileges', () => {
    it('keeps the rights to view and drops the rights to change', () => {
        const privileges = {
            canEditTags: true,
            canManageEntity: true,
            canViewDatasetUsage: true,
            canViewDatasetProfile: false,
        } as EntityPrivileges;

        expect(toReadOnlyPrivileges(privileges)).toEqual({
            canEditTags: false,
            canManageEntity: false,
            canViewDatasetUsage: true,
            canViewDatasetProfile: false,
        });
    });
});

describe('makeSnapshotReadOnly', () => {
    const privileges = { canEditTags: true };

    it('drops the edit rights of a snapshot', () => {
        const data = makeSnapshotReadOnly({ dataset: { privileges, versionProperties: { isSnapshot: true } } });

        expect(data.dataset.privileges.canEditTags).toBe(false);
    });

    it('leaves every other entity alone', () => {
        const data = { dataset: { privileges, versionProperties: { isSnapshot: false } } };

        expect(makeSnapshotReadOnly(data)).toEqual(data);
        expect(makeSnapshotReadOnly(undefined)).toBeUndefined();
    });
});

describe('isLiveOnlyModule', () => {
    it('covers the assets of a term, which are found by search, but not those a data product stores', () => {
        expect(isLiveOnlyModule(DataHubPageModuleType.Assets, EntityType.GlossaryTerm)).toBe(true);
        expect(isLiveOnlyModule(DataHubPageModuleType.Assets, EntityType.DataProduct)).toBe(false);
        expect(isLiveOnlyModule(DataHubPageModuleType.Lineage, EntityType.DataProduct)).toBe(true);
    });
});

describe('replaceLiveOnlyTabs', () => {
    it('replaces the lineage tab, matched by path as names are translated, and keeps the rest', () => {
        const Original = () => null;
        const Notice = () => null;
        const tabs: EntityTab[] = [
            { name: 'Colonnes', path: 'Columns', component: Original },
            { name: 'Lignage', path: 'Lineage', component: Original },
        ];

        expect(replaceLiveOnlyTabs(tabs, Notice).map((tab) => tab.component)).toEqual([Original, Notice]);
    });

    it('matches sidebar tabs by key', () => {
        const Original = () => null;
        const Notice = () => null;
        const tabs = [
            { name: 'Résumé', key: 'Summary', component: Original },
            { name: 'Lignage', key: 'Lineage', component: Original },
        ] as unknown as EntitySidebarTab[];

        expect(replaceLiveOnlyTabs(tabs, Notice).map((tab) => tab.component)).toEqual([Original, Notice]);
    });

    it('keeps the groups of a model, which the snapshot stores itself', () => {
        const Original = () => null;
        const tabs: EntityTab[] = [{ name: 'Group', path: 'Group', component: Original }];

        expect(replaceLiveOnlyTabs(tabs, () => null)[0].component).toBe(Original);
    });
});
