"use client";
import { EntityManager } from "@/components/admin/entity-manager";
export default function OrganizationsPage() {
  return <EntityManager collection="organizations" title="organizations" />;
}
