# DevFlow Test Plan

Record actual results and defects during local testing. Do not mark a test as passed until it has been run.

## Automated API tests

Run `npm test` from the repository root.

| ID | Scenario | Expected result | Result |
|---|---|---|---|
| API-01 | Health endpoint | HTTP 200 with status `ok` | Not run |
| API-02 | Register valid user | HTTP 201, token and public user fields | Not run |
| API-03 | Register with short password | HTTP 400 validation error | Not run |
| API-04 | Access protected route without token | HTTP 401 | Not run |
| API-05 | Create project when authenticated | HTTP 201 and owner membership | Not run |
| API-06 | Create issue in accessible project | HTTP 201 | Not run |
| API-07 | Update issue status | HTTP 200 and updated status | Not run |
| API-08 | Add comment | HTTP 201 and comment is persisted | Not run |
| API-09 | Dashboard after issue creation | Correct total and status counts | Not run |
| API-10 | Invalid issue status | HTTP 400 | Not run |

## Manual functional tests

| ID | Steps | Expected result | Result |
|---|---|---|---|
| UI-01 | Register a new account | User is signed in and dashboard loads | Not run |
| UI-02 | Log out and log in again | User returns to their workspace | Not run |
| UI-03 | Create a project with name/key/description | Project card appears in Projects | Not run |
| UI-04 | Open project and add a task | New card appears in To do | Not run |
| UI-05 | Create a bug with High/Urgent priority | Bug type and priority appear on card | Not run |
| UI-06 | Change card status using quick status selector | Card moves to the selected column after refresh | Not run |
| UI-07 | Edit title, assignee and due date | Changes persist after reload | Not run |
| UI-08 | Add a comment | Comment appears in issue discussion | Not run |
| UI-09 | Search for a partial title | Only matching issues remain visible | Not run |
| UI-10 | Filter by type and priority | Board shows matching issues only | Not run |
| UI-11 | Invite an existing registered user | Member appears in Members dialog | Not run |
| UI-12 | Open app at mobile viewport | Navigation and board remain usable | Not run |
| UI-13 | Delete an issue | Issue disappears and remains deleted after reload | Not run |
| UI-14 | Delete a project as owner | Project and its tasks are removed | Not run |

## Security and negative tests

1. Create two different user accounts and two projects. Sign in as user B and attempt to access user A's project and task endpoints. Expect 404 / inaccessible response.
2. Call `/api/projects/:id/members` as a non-owner member. Expect 404 and no membership change.
3. Send malformed IDs to task/project endpoints. Expect a controlled 400/404 response, not an unhandled crash.
4. Attempt duplicate registration with the same email. Expect HTTP 409.
5. Verify the API never returns a password hash in registration, login or `/me` responses.
6. Verify `.env` files are ignored by Git and not present in the public repository.

## Defect log

| Date | Test ID | Actual behavior | Root cause | Fix / commit | Retest |
|---|---|---|---|---|---|
| — | — | — | — | — | — |

## Known test limitations

The automated suite covers representative API workflows, not every route and UI interaction. Manual testing is still required. `mongodb-memory-server` may download a MongoDB binary on first test execution and may be affected by network or device restrictions.
