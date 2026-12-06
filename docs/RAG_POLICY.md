# RAG Knowledge Base Policy

Approved categories:

1. Personal profile and biography.
2. CV and qualifications.
3. Projects and project documentation.
4. Approved public GitHub information.
5. Engineering journal.
6. Personal FAQ.

No extra document categories for now.

## Source approval

Before ingestion, prepare an inventory showing:
- File or repository.
- Description.
- Public/private status.
- Sensitive information.
- Intended use.
- Visibility to visitors.
- Source version.

Wait for user approval before ingestion.

## Answer behaviour

Personal claims must be supported by retrieved information.

When no evidence exists:
"I don't have verified information about that."

General technical questions may use the offline LLM.

## View sources

Answers normally appear naturally.

A View Sources control allows visitors to inspect approved
public sources that support a response.

Never expose private documents through this control.

## Updating

Semi-automatic update workflow:

1. Detect changes.
2. Prepare a difference report.
3. Request user approval.
4. Update the index after approval.

No silent updates.
