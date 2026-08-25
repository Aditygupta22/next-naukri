'use client';

import { useState } from 'react';
import { MASTER_DATA_ENTITIES } from '@/services/masterDataService';
import MasterDataTable from './MasterDataTable';
import styles from '../AdminTable.module.scss';

export default function MasterDataManager() {
  const [active, setActive] = useState(MASTER_DATA_ENTITIES[0].id);
  const activeEntity = MASTER_DATA_ENTITIES.find((e) => e.id === active);

  return (
    <div>
      <div className={styles.tabs}>
        {MASTER_DATA_ENTITIES.map((entity) => (
          <button
            key={entity.id}
            type="button"
            className={`${styles.tabBtn} ${active === entity.id ? styles.tabBtnActive : ''}`}
            onClick={() => setActive(entity.id)}
          >
            {entity.label}
          </button>
        ))}
      </div>

      <MasterDataTable
        key={activeEntity.id}
        entity={activeEntity.id}
        label={activeEntity.label}
        hasState={!!activeEntity.hasState}
      />
    </div>
  );
}
