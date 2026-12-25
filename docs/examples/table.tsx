import { Status } from "@/components/opensal/clinical/status"
import { Table } from "@/components/opensal/ui/table"

export default function Example() {
  return (
    <Table className="w-full max-w-md">
      <thead><tr><th scope="col">Date</th><th scope="col">mmHg</th><th scope="col">Status</th></tr></thead>
      <tbody>
        {[["24 Dec", "136/82"], ["26 Nov", "142/88"], ["22 Oct", "138/84"]].map(([date, value]) => <tr key={date}><th scope="row">{date}</th><td>{value}</td><td><Status kind="high" /></td></tr>)}
      </tbody>
    </Table>
  )
}
