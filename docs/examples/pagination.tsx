import * as React from "react"
import { Pagination } from "@/components/opensal/ui/pagination"

export default function Example() {
  const [page, setPage] = React.useState(2)
  return <Pagination page={page} count={9} onPageChange={setPage} />
}
