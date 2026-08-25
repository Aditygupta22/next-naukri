'use client';

import { useMemo } from 'react';
import { useTable, useSortBy, usePagination } from 'react-table';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, ChevronsUpDown, Inbox } from 'lucide-react';
import styles from './DataTable.module.scss';

/**
 * Shared backend-paginated data table used across admin, employer and seeker
 * dashboards. Mirrors the Qollabb `DatatableBackendPagination` contract:
 * the parent owns `limit`/`offset` (0-based page index) + `totalCount` and is
 * responsible for fetching the current page of `data` from the API.
 *
 * Props:
 * - columns, data: react-table v7 shape ({ Header, accessor, Cell, width, align })
 * - limit, setLimit: page size state
 * - offset, setOffset: 0-based page index state
 * - totalCount: total row count across all pages
 * - loading: shows a spinner instead of rows
 * - emptyMessage: shown when data is empty and not loading
 * - isBackendSort, sortBy, setSortBy, orderBy, setOrderBy: optional server-side sort
 */
export default function DataTable({
  columns,
  data,
  limit = 10,
  setLimit,
  offset = 0,
  setOffset,
  totalCount = 0,
  loading = false,
  emptyMessage = 'No records found.',
  isBackendSort = false,
  sortBy,
  setSortBy,
  orderBy,
  setOrderBy,
  pageSizeOptions = [10, 20, 50],
}) {
  const tableColumns = useMemo(() => columns, [columns]);
  const tableData = useMemo(() => data || [], [data]);
  const pageCount = Math.max(1, Math.ceil((totalCount || 0) / (limit || 10)));

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } = useTable(
    {
      columns: tableColumns,
      data: tableData,
      manualPagination: true,
      manualSortBy: isBackendSort,
      pageCount,
    },
    useSortBy,
    usePagination
  );

  const handleHeaderClick = (column) => {
    if (!isBackendSort || column.disableSortBy || !column.id) return;
    if (sortBy !== column.id) {
      setSortBy?.(column.id);
      setOrderBy?.('asc');
    } else if (orderBy === 'asc') {
      setOrderBy?.('desc');
    } else if (orderBy === 'desc') {
      setSortBy?.('');
      setOrderBy?.('');
    } else {
      setOrderBy?.('asc');
    }
  };

  const renderSortIcon = (column) => {
    if (!isBackendSort || column.disableSortBy) return null;
    if (sortBy !== column.id) return <ChevronsUpDown size={13} className={styles.sortIcon} />;
    if (orderBy === 'asc') return <ChevronUp size={13} className={styles.sortIconActive} />;
    if (orderBy === 'desc') return <ChevronDown size={13} className={styles.sortIconActive} />;
    return <ChevronsUpDown size={13} className={styles.sortIcon} />;
  };

  const goToPage = (page) => {
    if (page < 0 || page > pageCount - 1) return;
    setOffset?.(page);
  };

  const pageNumbers = useMemo(() => {
    const total = pageCount;
    const current = offset;
    const window = 1;
    const nums = new Set([0, total - 1, current]);
    for (let i = 1; i <= window; i += 1) {
      nums.add(current - i);
      nums.add(current + i);
    }
    return [...nums].filter((n) => n >= 0 && n < total).sort((a, b) => a - b);
  }, [pageCount, offset]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableContainer}>
        <table {...getTableProps()} className={styles.table}>
          <thead>
            {headerGroups.map((headerGroup) => {
              const { key: headerGroupKey, ...headerGroupProps } = headerGroup.getHeaderGroupProps();
              return (
                <tr key={headerGroupKey} {...headerGroupProps}>
                  {headerGroup.headers.map((column) => {
                    const { key: colKey, ...colProps } = column.getHeaderProps();
                    return (
                      <th
                        key={colKey}
                        {...colProps}
                        style={{ width: column.width, textAlign: column.align || 'left' }}
                        className={isBackendSort && !column.disableSortBy ? styles.sortableHeader : undefined}
                        onClick={() => handleHeaderClick(column)}
                      >
                        <span className={styles.headerContent}>
                          {column.render('Header')}
                          {renderSortIcon(column)}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              );
            })}
          </thead>
          <tbody {...getTableBodyProps()}>
            {!loading &&
              rows.map((row) => {
                prepareRow(row);
                const { key: rowKey, ...rowProps } = row.getRowProps();
                return (
                  <tr key={rowKey} {...rowProps} className={styles.row}>
                    {row.cells.map((cell) => {
                      const { key: cellKey, ...cellProps } = cell.getCellProps();
                      return (
                        <td
                          key={cellKey}
                          {...cellProps}
                          style={{ textAlign: cell.column.align || 'left' }}
                        >
                          {cell.render('Cell')}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
          </tbody>
        </table>

        {loading && (
          <div className={styles.stateBlock}>
            <span className={styles.spinner} />
            <p>Loading…</p>
          </div>
        )}

        {!loading && rows.length === 0 && (
          <div className={styles.stateBlock}>
            <Inbox size={32} strokeWidth={1.5} />
            <p>{emptyMessage}</p>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.pageSize}>
          <span>Rows per page</span>
          <select
            value={limit}
            onChange={(e) => {
              setLimit?.(Number(e.target.value));
              setOffset?.(0);
            }}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.summary}>
          {totalCount > 0
            ? `Showing ${offset * limit + 1}-${Math.min(totalCount, (offset + 1) * limit)} of ${totalCount}`
            : 'No records'}
        </div>

        <div className={styles.pager}>
          <button
            type="button"
            className={styles.pageBtn}
            disabled={offset <= 0}
            onClick={() => goToPage(offset - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          {pageNumbers.map((num, idx) => {
            const prev = pageNumbers[idx - 1];
            const showEllipsis = prev !== undefined && num - prev > 1;
            return (
              <span key={num} className={styles.pageNumGroup}>
                {showEllipsis && <span className={styles.ellipsis}>…</span>}
                <button
                  type="button"
                  className={`${styles.pageBtn} ${num === offset ? styles.pageBtnActive : ''}`}
                  onClick={() => goToPage(num)}
                >
                  {num + 1}
                </button>
              </span>
            );
          })}
          <button
            type="button"
            className={styles.pageBtn}
            disabled={offset >= pageCount - 1}
            onClick={() => goToPage(offset + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
