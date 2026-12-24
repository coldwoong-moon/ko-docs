<!-- 원문: https://modelcontextprotocol.io/community/charter-template | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 그룹 헌장 템플릿

MCP 워킹 그룹과 관심 그룹의 헌장 템플릿과 헌장을 제출하는 방법을 설명합니다.

이 페이지에서는 모든 워킹 그룹과 관심 그룹이 반드시 따라야 하는 헌장 템플릿을 제공하고 헌장을 제출하는 방법을 설명합니다. 이 템플릿은 명세 개선 제안(SEP)인 [SEP-2149](../seps/2149-working-group-charter-template.md)로 채택되었으며, [워킹 그룹과 관심 그룹](working-interest-groups.md)의 규칙과 함께 Process SEP로 변경합니다. 각 헌장은 [modelcontextprotocol 저장소](https://github.com/modelcontextprotocol/modelcontextprotocol)의 `docs/community/working-groups/<name>.mdx`나 `docs/community/interest-groups/<name>.mdx`에 있으며, 그룹의 사명, 범위, 리더십, 구성원, 운영만 기록하고 모든 그룹에 적용되는 그 규칙을 되풀이하지 않습니다. **(WG only)**로 표시된 절은 워킹 그룹에는 필수이고 관심 그룹에는 선택 사항입니다. 그룹을 시작하려면 [그룹 결성하기](working-interest-groups.md#forming-a-group)를 참고하세요.

## 헌장 제출하기

- 그룹은 이미 [그룹 결성하기](working-interest-groups.md#forming-a-group)에 따라 후원을 받은 상태여야 합니다.
- 아래 템플릿을 헌장 파일에 복사하고 자리 표시자를 바꿉니다. `{/* */}` 안내 주석은 삭제하거나 적힌 그대로 둡니다. HTML 주석은 MDX 빌드를 깨뜨리며, `npm run format`은 여러 줄에 걸친 `{/* */}` 주석을 손상시킵니다.
- `npm run prep`을 실행한 다음 푸시합니다.
- 헌장 파일, `docs/docs.json`의 Working Groups 또는 Interest Groups 아래 내비게이션 항목, [현재 그룹](working-interest-groups.md#current-groups) 아래의 한 줄을 추가하는 풀 리퀘스트를 엽니다.
- [그룹의 변경 또는 종료](working-interest-groups.md#amending-or-retiring-a-group) 요구 사항에 설명된 대로 코어 메인테이너가 풀 리퀘스트를 검토합니다.
- 이후의 변경은 [그룹의 변경 또는 종료](working-interest-groups.md#amending-or-retiring-a-group)를 따르며 헌장의 Changelog에 행을 추가합니다.

!!! note "Note"

    [트랜스포트](working-groups/transports.md)와 [보안](interest-groups/security.md)은 각각 워킹 그룹과 관심 그룹의 작성된 예시입니다.

## 템플릿

```mdx
---
title: <Group Name> Charter
description: Charter for the MCP <Group Name> <Working Group | Interest Group>.
---

## Group Type

{/* Keep one, delete the other. */}

**Working Group** | **Interest Group**

## Mission Statement

{/* Two or three sentences: the problem space, why it needs collaboration across groups, and the deliverables the WG will produce or the discussions the IG will host. */}
{/* Example opening: "The <Group Name> Working Group exists to <deliverable> so that <outcome>." */}

## Scope

### In Scope

{/* WG: Specification Work (spec sections or SEPs the group owns), Reference Implementations (SDK components or reference implementations), Cross-Cutting Concerns (areas needing coordination with other groups), and Documentation responsibilities. */}
{/* IG: topic areas for discussion, and the kinds of output (problem statements, use cases, recommendations). */}

### Out of Scope

{/* Explicit statements of what is not within the group's purview, to prevent mission creep. */}

### Related Groups

{/* Other WGs or IGs with intersecting work and the nature of the overlap. */}

## Leadership

{/* List current Leads (WG) or Facilitators (IG). Requirements and duties are defined at /community/working-interest-groups#leadership. */}

| Role | Name | Organization | GitHub | Term |
| ---- | ---- | ------------ | ------ | ---- |
|      |      |              |        |      |

## Authority & Decision Rights (WG only)

{/* The progression from lazy consensus to vote to escalation is defined at /community/working-interest-groups#making-decisions, not here. */}
{/* The rows below record the level at which this WG takes each kind of decision. They are the usual allocation and are approved with the charter. A change to any row follows /community/working-interest-groups#amending-or-retiring-a-group and gets a Changelog row. */}
{/* IGs do not make binding decisions and omit this section. */}

| Decision Type                       | Authority Level                                        |
| ----------------------------------- | ------------------------------------------------------ |
| Meeting logistics & scheduling      | WG Leads (autonomous)                                  |
| Proposal prioritization within WG   | WG Leads (autonomous)                                  |
| SEP triage & closure (in scope)     | WG Leads (autonomous, with documented rationale)       |
| Technical design within scope       | WG consensus                                           |
| Spec changes (additive)             | WG consensus → Core Maintainer approval                |
| Spec changes (breaking/fundamental) | WG consensus → Core Maintainer approval + wider review |
| Scope expansion                     | Core Maintainer approval required                      |
| WG Member approval                  | WG Member sponsors                                     |

## Membership

{/* List current members and their participation level. Omit this section until the group has members. */}
{/* Participation tiers and membership criteria are defined at /community/working-interest-groups#participation-levels. */}

| Name | Organization | GitHub | Discord | Level |
| ---- | ------------ | ------ | ------- | ----- |
|      |              |        |         |       |

## Operations

{/* List the group's regular meetings. Meeting and channel rules are defined at /community/working-interest-groups#meetings-and-channels. */}
{/* External repositories, proposal documents or meeting notes may be listed below the table. */}

| Meeting         | Frequency | Duration | Purpose                               |
| --------------- | --------- | -------- | ------------------------------------- |
| Working Session |           |          | Technical discussion, proposal review |
| Office Hours    |           |          | Open Q&A for newcomers and observers  |

## Deliverables & Success Metrics (WG only)

{/* IGs may list current discussion topics or planned outputs here instead. */}

### Active Work Items

| Item           | Status                       | Target Date | Champion |
| -------------- | ---------------------------- | ----------- | -------- |
| SEP-XXXX: Name | draft / in-review / accepted |             |          |

### Success Criteria

{/* State measurable outcomes. */}

## Changelog

| Date | Change |
| ---- | ------ |
|      |        |
```
