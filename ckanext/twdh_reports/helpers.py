import ckan.model as model

from ckan.lib.search import query_for

import ckanext.twdh_schema.helpers as twdh_schema_helpers

def reset_totp_from_template(username):
    try:
        from ckanext.security.authenticator import reset_totp

        reset_totp(username)
        return f"TOTP reset successful for {username}"
    except Exception as e:
        return f"TOTP reset failed: {str(e)}"


def get_search_index_issues():
    """Return missing and incorrectly indexed packages."""

    package_query = query_for(model.Package)

    pkgs_q = model.Session.query(model.Package).filter_by(
        state=model.State.ACTIVE
    )

    packages = pkgs_q.all()

    inactive_organizations = (
        twdh_schema_helpers.get_inactive_organizations()
    )

    inactive_org_ids = {
        org.id for org in inactive_organizations
    }

    inactive_pkgs = {
        pkg.id for pkg in packages
        if pkg.owner_org in inactive_org_ids
    }

    expected_pkgs = {
        pkg.id for pkg in packages
        if pkg.owner_org not in inactive_org_ids
    }

    # Determine the number of indexed records so stale documents
    # do not cause the results to be truncated.
    indexed_count = package_query.run(
        {
            "q": "*:*",
            "rows": 0,
            "fl": "id"
        },
        permission_labels=None
    )["count"]

    indexed_pkgs = set(
        package_query.get_all_entity_ids(
            max_results=max(indexed_count, 1)
        )
    )

    pkgs_not_indexed = expected_pkgs - indexed_pkgs

    inactive_pkgs_indexed = inactive_pkgs & indexed_pkgs

    issues = []

    for pkg in packages:

        if pkg.id in pkgs_not_indexed:
            issue = "Missing from Solr"

        elif pkg.id in inactive_pkgs_indexed:
            issue = "Inactive organization: unexpectedly indexed"

        else:
            continue

        issues.append({
            "modified": pkg.metadata_modified.strftime("%Y-%m-%d"),
            "name": pkg.name,
            "title": pkg.title,
            "type": pkg.type,
            "issue": issue,
        })

    return issues