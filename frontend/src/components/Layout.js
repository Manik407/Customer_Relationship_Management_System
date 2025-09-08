// frontend/src/components/Layout.js
import Link from 'next/link';

export default function Layout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow">
                <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href="/" className="font-bold text-xl">CRM</Link>
                    <nav>
                        <Link href="/leads" className="mr-4">Leads</Link>
                        <Link href="/customers" className="mr-4">Customers</Link>
                        <Link href="/tasks">Tasks</Link>
                    </nav>
                </div>
            </header>
            <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
        </div>
    );
}
