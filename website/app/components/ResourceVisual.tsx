"use client";

import { useState } from "react";
import type { SelfPatchingResource } from "@/lib/resources";
import { useI18n } from "@/lib/i18n";

export function ResourceVisual({ resource, priority = false }: { resource: SelfPatchingResource; priority?: boolean }) {
  const { labelType } = useI18n();
  const [failed, setFailed] = useState(false);
  const useImage = resource.image && resource.image !== "/resource-placeholder.svg" && !failed;

  return (
    <div className={`resource-visual resource-visual-${resource.domains[0] ?? "cross"}`}>
      {useImage ? (
        // Source images are canonical KB metadata and may be hosted by their publishers.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resource.image}
          alt=""
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="resource-fallback" aria-hidden="true">
          <span>{labelType(resource.type)}</span>
          <i /><i /><i />
        </div>
      )}
      <span className="resource-visual-shade" />
    </div>
  );
}
