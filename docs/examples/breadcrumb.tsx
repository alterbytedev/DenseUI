"use client";

import { Breadcrumb, BreadcrumbItem } from "../../registry/alterbyte/breadcrumb";

export default function Example() {
  return (
    <Breadcrumb>
      <BreadcrumbItem href="#/breadcrumb">Sites</BreadcrumbItem>
      <BreadcrumbItem onClick={() => {}}>Jakarta</BreadcrumbItem>
      <BreadcrumbItem>Cluster A</BreadcrumbItem>
    </Breadcrumb>
  );
}
