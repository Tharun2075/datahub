import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router';

import { useEntityData } from '@app/entityV2/shared/EntityContext';
import useVersionSetHead from '@app/entityV2/shared/versioning/useVersionSetHead';
import { useEntityRegistry } from '@app/useEntityRegistry';

/** Button props that take a snapshot's page to its live entity; undefined until the live entity is found. */
export default function useLiveVersionAction() {
    const { t } = useTranslation('entity.shared.versioning');
    const history = useHistory();
    const entityRegistry = useEntityRegistry();
    const { entityData } = useEntityData();
    const { head } = useVersionSetHead(entityData?.versionProperties?.versionSet?.urn);

    if (!head) return undefined;
    return {
        label: t('viewLiveVersion'),
        onClick: () => history.push(entityRegistry.getEntityUrl(head.type, head.urn)),
        dataTestId: 'view-live-version',
    };
}
