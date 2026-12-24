<!-- 원문: https://modelcontextprotocol.io/community/feature-lifecycle | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 기능 수명 주기와 사용 중단

개별 MCP 명세 기능이 Active, Deprecated, Removed 상태를 거치는 방식과 구현자가 계획의 기준으로 삼을 수 있는 일정을 설명합니다.

이 페이지는 MCP 명세의 기능이 어떻게 사용 중단되고 이후 제거되는지, 그리고 그에 따라 SDK에 생기는 의무를 정의합니다. 이 내용은 명세 개선 제안(Specification Enhancement Proposal, SEP)인 [SEP-2596](../seps/2596-spec-feature-lifecycle-and-deprecation.md)으로 채택되었으며, 프로세스 SEP로 변경합니다. 현재 Deprecated 상태이거나 제거가 예정된 기능은 [사용 중단 레지스트리](https://modelcontextprotocol.io/specification/draft/deprecated)에 나열되어 있습니다.

## 범위

이 정책은 MCP 핵심 명세의 **기능**, 즉 프로토콜 메시지, 지원 기능, 트랜스포트, 스키마 타입, 규범적 동작 요구 사항에 적용됩니다. 명세 문서 자체의 리비전 수명 주기(Draft, Current, Final)는 [버전 관리 가이드](../docs/2026-07-28/learn/versioning.md)에 정의되어 있습니다.

## 기능 상태

명세 기능은 다음 세 가지 상태 중 정확히 하나에 속합니다.

| 상태 | 의미 | 구현자에게 기대하는 것 |
| --- | --- | --- |
| **Active** | 기능이 Current 명세 리비전의 일부입니다. | 기능의 규범적 요구 사항에 따라 구현합니다. |
| **Deprecated** | 기능이 명세에 남아 있지만 제거가 예정되어 있습니다. 마이그레이션 경로가 문서화됩니다(아래 참고). | 새 구현은 이 기능을 채택하지 않아야 합니다. 기존 구현은 가장 이른 제거 날짜 전에 마이그레이션해야 합니다. |
| **Removed** | 기능이 `draft`에서 삭제되었으며 다음 Current 리비전에는 없습니다. 마지막으로 등장한 Final 리비전에는 문서로 남아 있습니다. | 다음 Current 리비전을 대상으로 하는 구현은 이 기능에 의존해서는 안 됩니다. |

Deprecated 상태의 기능은 사용 중단 SEP를 대체하고 달라진 상황을 문서화하는 SEP를 통해 Active로 복원할 수 있습니다. 복원은 사용 중단과 같은 승인 경로를 따릅니다. 기능이 이후 다시 사용 중단되면, [기능 사용 중단하기](#deprecating-a-feature)의 최소 사용 중단 기간은 새로운 사용 중단이 발효되는 리비전부터 새로 계산합니다.

### SDK

명세에서 제거되었다고 해서 SDK가 릴리스에서 그 기능을 빼야 하는 것은 아닙니다. 그 일정은 SDK 자체의 리비전 지원 정책을 따릅니다.

## 기능 사용 중단하기

다음과 같은 경우 기능의 사용 중단을 제안할 수 있습니다.

- 같은 사용 사례를 다루는 다른 기능으로 대체된 경우
- 해당 기능을 유지한 채로는 완화할 수 없는 보안, 개인 정보 보호, 상호 운용성 위험이 있는 경우
- 생태계 텔레메트리나 SDK 메인테이너의 합의로 볼 때 유지 관리 비용에 비해 채택이 미미한 경우
- 코어 메인테이너가 그 밖의 이유로 적절하다고 판단하는 경우

사용 중단에는 SEP가 필요합니다([SEP 지침](sep-guidelines.md) 참고). 사용 중단 SEP는 반드시 다음을 해야 합니다.

1. 기능의 이름을 밝히고 `schema.ts`의 정의(해당하는 경우)와 명세 본문에 링크합니다.
2. 위의 기준에 비추어 근거를 설명합니다.
3. 마이그레이션 경로를 문서화하거나, 필요하지 않다면 그 점을 명시합니다. 마이그레이션 경로에서 대체 기능을 지정하는 경우, 그 기능은 사용 중단이 발효되는 리비전에서 반드시 Active여야 합니다. 대체 기능과 사용 중단은 같은 리비전에 들어갈 수 있습니다.
4. **최소 사용 중단 기간**, 즉 기능이 Deprecated 상태로 유지되어야 하는 개월 수를 12개월 이상으로 지정합니다. 기능의 **가장 이른 제거 시점**은 이 기간이 지난 시점 또는 그 이후에 Current로 릴리스되는 첫 번째 명세 리비전입니다.

사용 중단 SEP가 수락되면 작성자는 SEP의 풀 리퀘스트에서 초안 명세를 다음과 같이 변경하고, 후원자는 `final`을 설정하기 전에 이를 확인합니다([SEP 지침](sep-guidelines.md#workflow) 참고).

- `schema.ts`의 기능 항목에 `@deprecated` JSDoc 태그를 추가하고, 사용 중단 SEP와 사용 중단이 발효되는 리비전을 참조합니다.
- 같은 정보를 담은 사용 중단 안내를 기능의 명세 본문에 추가합니다.
- 해당 리비전의 `changelog.mdx`에 "Deprecated" 제목 아래 사용 중단을 기록합니다. "Deprecated"와 "Removed"는 Major/Minor/Other와 함께 항상 두는 변경 이력 제목입니다.
- [사용 중단 레지스트리](#the-deprecated-registry)에 기능을 등재하고 사용 중단 SEP, Deprecated가 된 리비전, 마이그레이션 경로, 가장 이른 제거 시점을 함께 적습니다.

이러한 편집을 담은 리비전이 Current로 릴리스되면([버전 관리 가이드](../docs/2026-07-28/learn/versioning.md) 참고) 기능은 Deprecated 상태가 됩니다. 최소 사용 중단 기간은 SEP가 Final이 된 날짜가 아니라 그 릴리스부터 계산합니다. [SEP-2577](../seps/2577-deprecate-roots-sampling-and-logging.md)은 사용 중단 SEP의 실제 예입니다.

## 사용 중단 레지스트리

[`docs/specification/draft/deprecated.mdx`](https://modelcontextprotocol.io/specification/draft/deprecated)는 Deprecated 또는 Removed 상태인 모든 기능을 담은 단일 목록입니다.

## Tier 1 SDK의 의무

기능이 Deprecated 상태가 되는 리비전이 Current로 릴리스되면 Tier 1 SDK는 다음을 따릅니다.

- 다음 릴리스에서 해당 언어의 기본 메커니즘(예: Java의 `@Deprecated`, .NET의 `[Obsolete]`, TypeScript의 `@deprecated` JSDoc, Go의 `Deprecated:` 문서 관례)을 사용해 해당 API 표면을 반드시 사용 중단으로 표시해야 합니다. 메커니즘이 허용하는 경우 사용 중단 SEP와 가장 이른 제거 날짜를 참조합니다.
- 사용 중단된 기능이 사용되면 해당 언어의 관용적인 메커니즘(예: Python의 `DeprecationWarning`, Node.js의 `process.emitWarning`, 구성 가능한 로거)을 사용해 런타임 경고를 내보내야 합니다.

Deprecated 기능을 지속적으로 드러내지 못하는 Tier 1 SDK는 [Tier 강등](sdk-tiers.md#tier-relegation) 대상이 됩니다.

## 기능 제거하기

최소 사용 중단 기간이 지나면 코어 메인테이너는 릴리스를 준비할 때 기능을 제거할 수 있습니다. 제거는 `changelog.mdx`의 "Removed" 제목 아래와 [레지스트리](#the-deprecated-registry)에 기록합니다. 일정을 연장하거나 단축하는 것([신속 제거](#expedited-removal)), 기능을 Active로 복원하는 것([기능 상태](#feature-states))처럼 원래의 사용 중단이나 제거를 변경하려면 SEP가 필요합니다. 기능은 무기한 Deprecated 상태로 남아 있을 수 있습니다.

## 신속 제거

기능에 현재 진행 중인 보안 위험이 있으면 12개월의 최소 기간을 단축할 수 있습니다. 이는 공개된 보안 권고가 있거나 실제 악용이 문서화된 취약점으로서, 기능을 유지한 채로 적용할 수 있는 완화책이 없는 경우를 뜻합니다. 기간을 단축하려면 [거버넌스 의사 결정 절차](governance.md#decision-process)에 따른 코어 메인테이너의 승인이 필요합니다. 승인은 사용 중단 SEP에 기록하며, 그 SEP가 이미 Final이 된 뒤에 위험이 드러난 경우에는 그 SEP를 참조하는 짧은 신속 제거 SEP에 기록합니다. 단축된 기간도 기능이 Deprecated가 된 시점과 가장 이른 제거 시점 사이에 반드시 최소 90일을 두어야 합니다.

## 역할

모든 기여자는 후원자가 있는 SEP를 통해 사용 중단, 연장, 복원을 제안할 수 있습니다([SEP 지침](sep-guidelines.md#sponsors) 참고). 코어 메인테이너는 [거버넌스 의사 결정 절차](governance.md#decision-process)에 따라 사용 중단, 제거 시점, 연장, 복원, 신속 제거를 승인하며, 리드 메인테이너는 거부권을 가집니다([거버넌스](governance.md#roles) 참고).
