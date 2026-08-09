import FeatureCard from '@/Components/FeatureCard';
import Toast from '@/Components/Toast';
import useToast from '@/Hooks/useToast';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import posthog from 'posthog-js';

const FEATURES = [
    {
        key: 'export_report',
        title: 'Export Report',
        description: 'Download a snapshot of your data as a report.',
    },
    {
        key: 'advanced_search',
        title: 'Advanced Search',
        description: 'Search across every field with fine-grained filters.',
    },
    {
        key: 'invite_member',
        title: 'Invite Member',
        description: 'Bring a teammate into this workspace.',
    },
    {
        key: 'duplicate_project',
        title: 'Duplicate Project',
        description: 'Clone the current project, settings included.',
    },
    {
        key: 'archive_item',
        title: 'Archive Item',
        description: 'Move this item out of your active list.',
    },
];

export default function Features() {
    const { message, show, showToast, dismissToast } = useToast();

    const handleExportReport = () => {
        posthog.capture('cta_click', { cta_id: 'export_report' });
        showToast('Report exported');
    };

    const handleAdvancedSearch = () => {
        posthog.capture('cta_click', { cta_id: 'advanced_search' });
        showToast('Advanced search opened');
    };

    const handleInviteMember = () => {
        posthog.capture('cta_click', { cta_id: 'invite_member' });
        showToast('Invite sent');
    };

    const handleDuplicateProject = () => {
        posthog.capture('cta_click', { cta_id: 'duplicate_project' });
        showToast('Project duplicated');
    };

    const handleArchiveItem = () => {
        posthog.capture('cta_click', { cta_id: 'archive_item' });
        showToast('Item archived');
    };

    const HANDLERS = {
        export_report: handleExportReport,
        advanced_search: handleAdvancedSearch,
        invite_member: handleInviteMember,
        duplicate_project: handleDuplicateProject,
        archive_item: handleArchiveItem,
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Features
                </h2>
            }
        >
            <Head title="Features" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {FEATURES.map((feature) => (
                            <FeatureCard
                                key={feature.key}
                                title={feature.title}
                                description={feature.description}
                                onClick={HANDLERS[feature.key]}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <Toast message={message} show={show} onDismiss={dismissToast} />
        </AuthenticatedLayout>
    );
}
