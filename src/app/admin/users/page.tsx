"use client";
import { EntityManager } from "@/components/admin/entity-manager";
export default function UsersPage() {
  return <EntityManager collection="users" title="users" />;
}
