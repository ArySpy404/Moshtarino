import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNumber } from "../../utils/format";

function getPageItems(page, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  const items = [];
  sorted.forEach((value, index) => {
    if (index > 0 && value - sorted[index - 1] > 1) {
      items.push(`ellipsis-${value}`);
    }
    items.push(value);
  });

  return items;
}

export default function Pagination({
  page,
  pageCount,
  onPageChange,
  total,
  pageSize,
  itemLabel = "مورد",
}) {
  if (total <= 0) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const items = getPageItems(page, pageCount);

  return (
    <nav className="crm-pagination" aria-label="صفحه‌بندی">
      <span className="crm-pagination-info">
        نمایش {formatNumber(from)} تا {formatNumber(to)} از{" "}
        {formatNumber(total)} {itemLabel}
      </span>

      {pageCount > 1 && (
        <div className="crm-pagination-controls">
          <button
            type="button"
            className="crm-page-btn"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="صفحه قبلی"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>

          {items.map((item) =>
            typeof item === "number" ? (
              <button
                key={item}
                type="button"
                className={`crm-page-btn ${item === page ? "active" : ""}`.trim()}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`صفحه ${formatNumber(item)}`}
              >
                {formatNumber(item)}
              </button>
            ) : (
              <span key={item} className="crm-page-ellipsis" aria-hidden="true">
                …
              </span>
            ),
          )}

          <button
            type="button"
            className="crm-page-btn"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
            aria-label="صفحه بعدی"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  );
}
