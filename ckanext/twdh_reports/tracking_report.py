from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from datetime import datetime
from ckan.plugins import toolkit



def get_tracking_report():
    """
    Retrieve dataset tracking information 
    """

    datasets = []
    start = 0
    page_size = 500

    # -----------------------------------------
    # Fetch datasets with tracking information
    # -----------------------------------------

    while True:
        result = toolkit.get_action("package_search")(
            {"ignore_auth": True},
            {
                "q": "*:*",
                "fl": "id,name,title",
                "rows": page_size,
                "start": start,
            },
        )

        packages = result.get("results", [])

        for package in packages:

            tracking = package.get("tracking_summary") or {}

            total = int(tracking.get("total") or 0)
            recent = int(tracking.get("recent") or 0)

            if recent >= 5:
                status = "Popular"
            elif recent > 0:
                status = "Active"
            elif total > 0:
                status = "No Recent Views"
            else:
                status = "Never Viewed"

            datasets.append({
                "id": package["id"],
                "name": package["name"],
                "title": package.get("title") or package["name"],
                "total": total,
                "recent": recent,
                "status": status,
            })

        start += len(packages)

        if not packages or start >= result.get("count", 0):
            break

    # -----------------------------------------
    # Sort datasets
    # -----------------------------------------

    datasets.sort(
        key=lambda d: (
            d["recent"],
            d["total"],
        ),
        reverse=True,
    )

    # -----------------------------------------
    #  summary 
    # -----------------------------------------

    summary = {
        "total_datasets": len(datasets),

        "total_views": sum(
            d["total"] for d in datasets
        ),

        "recent_views": sum(
            d["recent"] for d in datasets
        ),

        "viewed": sum(
            d["total"] > 0 for d in datasets
        ),

        "never_viewed": sum(
            d["total"] == 0 for d in datasets
        ),

        "no_recent": sum(
            d["recent"] == 0 and d["total"] > 0
            for d in datasets
        ),

        "popular": sum(
            d["recent"] >= 5 for d in datasets
        ),
    }

    return {
        "summary": summary,
        "datasets": datasets,
        "generated_at": datetime.now(ZoneInfo("America/Chicago")),
    }