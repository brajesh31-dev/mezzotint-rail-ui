# Release verification

Check the exact main revision in the gallery and all standalone demos. Contract, offline packs, browser, Pages, CodeQL, dependency, secrets and malware checks must pass, the Pages revision marker must match, and open issues or PRs must be genuinely resolved.

Use the verified GitHub Release for the exact SHA. Confirm the tag and the component, umbrella, and source archive checksums. Run GitHub Packages installation verification against that existing release and check the GitHub-backed CDN separately. Public npm stays owner-managed.
