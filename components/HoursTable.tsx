import type { Hours } from "@/lib/hours";
import { DAY_LABEL, hoursLine, type DayKey } from "@/lib/hours";

const ORDER: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun", "holiday"];

export default function HoursTable({ hours, name }: { hours: Hours; name: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-100">
      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">{name} 요일별 영업시간</caption>
        <tbody>
          {ORDER.map((key) => {
            const e = hours[key];
            const line = hoursLine(e);
            const closed = line === "휴진";
            const weeks = key === "sun" && e?.weeks && e.weeks.length > 0 && e.weeks.length < 5 ? e.weeks : null;
            return (
              <tr key={key} className={key === "holiday" ? "bg-mint-50" : ""}>
                <th scope="row" className="w-[92px] border-b border-ink-100 px-4 py-3 text-left font-semibold text-deep-900">
                  {DAY_LABEL[key]}
                </th>
                <td className={`border-b border-ink-100 px-4 py-3 ${closed ? "text-ink-500" : "font-semibold text-ink-900"}`}>
                  {line}
                  {weeks && <span className="ml-1 text-[12px] font-normal text-ink-500">({weeks.join(", ")}째 주)</span>}
                  {closed && <span className="ml-1 text-[12px] font-normal">· 영업시간 미등록</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
