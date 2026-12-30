'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import { Eye, Search } from 'lucide-react';
import type { Contribution } from '@/types/database';

const columnHelper = createColumnHelper<Contribution>();

export function ContributionsTable({ data }: { data: Contribution[] }) {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [globalFilter, setGlobalFilter] = useState('');

  const filteredData = useMemo(() => {
    if (statusFilter === 'ALL') return data;
    return data.filter((item) => item.status === statusFilter);
  }, [data, statusFilter]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('reference_id', {
        header: 'Reference ID',
        cell: (info) => (
          <code className="font-heading font-bold text-xs">
            {info.getValue()}
          </code>
        ),
      }),
      columnHelper.accessor((row) => row.contributor_name || 'Anonymous', {
        id: 'contributor',
        header: 'Contributor',
      }),
      columnHelper.accessor((row) => row.branches?.code || '—', {
        id: 'branch',
        header: 'Branch',
      }),
      columnHelper.accessor((row) => row.semesters?.name || '—', {
        id: 'semester',
        header: 'Semester',
      }),
      columnHelper.accessor(
        (row) =>
          row.subjects
            ? `${row.subjects.subject_code} ${row.subjects.name}`
            : '—',
        {
          id: 'subject',
          header: 'Subject',
        }
      ),
      columnHelper.accessor((row) => row.examination_types?.name || '—', {
        id: 'examType',
        header: 'Exam Type',
      }),
      columnHelper.accessor('created_at', {
        header: 'Submitted',
        cell: (info) =>
          new Date(info.getValue()).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const val = info.getValue();
          const cls =
            val === 'APPROVED'
              ? 'bg-[#A7E8BD]'
              : val === 'REJECTED'
                ? 'bg-[#FF9B9B]'
                : 'bg-[#FFD43B]';
          return <span className={`nb-badge ${cls}`}>{val}</span>;
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => (
          <Link
            href={`/admin/contributions/${info.row.original.id}`}
            className="nb-btn bg-white px-2.5 py-1 text-xs"
          >
            <Eye className="w-3.5 h-3.5" /> Review
          </Link>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`nb-btn px-3 py-1.5 text-xs ${
                statusFilter === st ? 'bg-[#FFD43B]' : 'bg-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#525252]" />
          <input
            type="text"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Filter reference, subject..."
            className="nb-input pl-9 py-1.5 text-sm"
          />
        </div>
      </div>

      <div className="nb-card bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="bg-[#F7F6F2] border-b-2 border-[#171717]">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 font-heading font-bold text-xs uppercase tracking-wider whitespace-nowrap"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y-2 divide-[#171717]">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-[#525252]"
                >
                  No contributions match the current filter.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-[#F7F6F2]/60">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
