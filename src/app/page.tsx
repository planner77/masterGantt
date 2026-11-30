import { LocalizedText } from "../components/localized-text";
import Link from "next/link";

import { ProjectList } from "@/components/project-list";
import { WorkspaceNotifications } from "@/components/workspace-notifications";
import { getProjectService } from "@/server/projects/project-service";
import { buildProjectShareUrl } from "@/server/projects/project-share-url-core";
import projectListStyles from "@/components/project-list.module.css";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const projects = getProjectService().listProjects().data.projects;
  const projectUrls = Object.fromEntries(projects.map(({ publicId }) => [publicId,
    buildProjectShareUrl(process.env.APP_BASE_URL, process.env.NODE_ENV, publicId, process.env.ALLOW_INSECURE_HTTP)]));
  return (
    <WorkspaceNotifications scope="프로젝트 목록">
      <section className={`page-section project-list-page ${projectListStyles.pageSection}`} aria-labelledby="projects-heading">
        <div className="project-list-heading">
          <div className="page-heading">
            <h1 id="projects-heading"><LocalizedText text={"프로젝트"} /></h1>
          </div>
          <Link className="primary-button project-list-create" href="/projects/new"><LocalizedText text={"프로젝트 만들기"} /></Link>
        </div>
        <ProjectList projects={projects} projectUrls={projectUrls} />
      </section>
    </WorkspaceNotifications>
  );
}
