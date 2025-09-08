// frontend/src/components/Table.js
import React from "react";

export default function Table({ columns = [], data = [] }) {
    return (
        <div className="overflow-x-auto bg-white rounded shadow">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        {columns.map((c) => (
                            <th
                                key={c.key}
                                className="px-4 py-3 text-left text-sm font-medium text-gray-600"
                            >
                                {c.title}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                    {data.map((row, i) => (
                        <tr key={row._id || i} className="hover:bg-gray-50">
                            {columns.map((c) => (
                                <td key={c.key} className="px-4 py-3 text-sm text-gray-700">
                                    {c.render ? c.render(row[c.key], row) : row[c.key] ?? ""}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
