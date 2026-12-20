import { Fragment } from "react";
import { Home } from "lucide-react";
import { Link } from "react-router-dom";

export default function PageHeader({
  title,
  description,
  actions,
  breadcrumb = [],
}) {
  const trail = [
    { label: "داشبورد", to: "/dashboard", icon: Home },
    ...breadcrumb,
  ];

  return (
    <>
      <nav className="crm-breadcrumb" aria-label="مسیر صفحه">
        {trail.map((item, index) => {
          const isLast = index === trail.length - 1;
          const Icon = item.icon;

          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 && (
                <span className="crm-breadcrumb-sep" aria-hidden="true">
                  /
                </span>
              )}

              {isLast || !item.to ? (
                <span
                  className={isLast ? "crm-breadcrumb-current" : undefined}
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link to={item.to}>
                  {Icon && <Icon size={15} aria-hidden="true" />}
                  {item.label}
                </Link>
              )}
            </Fragment>
          );
        })}
      </nav>

      <header className="crm-page-header">
        <div className="crm-page-header-title">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>

        {actions && <div className="crm-page-header-actions">{actions}</div>}
      </header>
    </>
  );
}
