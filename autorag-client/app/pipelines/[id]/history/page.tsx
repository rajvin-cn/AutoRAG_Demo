import { AppShell } from "@/components/layout/AppShell";
import { PipelineHistoryPageClient } from "@/components/pipeline-history/PipelineHistoryPageClient";

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * /pipelines/[id]/history — Pipeline Version History (F-20).
 * Server component: awaits the route param and hands the pipeline id to the
 * client container. Chapter 34 of the Frontend Engineering Handbook.
 */
export default async function PipelineHistoryPage({ params }: Props) {
  const { id } = await params;
  return (
    <AppShell title="Pipeline History">
      <PipelineHistoryPageClient pipelineId={id} />
    </AppShell>
  );
}
