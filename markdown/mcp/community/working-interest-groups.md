<!-- 원문: https://modelcontextprotocol.io/community/working-interest-groups | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 워킹 그룹과 관심 그룹

MCP 프로젝트의 워킹 그룹과 관심 그룹, 그룹에 참여하거나 그룹을 시작하는 방법, 모든 그룹이 따르는 운영 규칙을 설명합니다.

이 페이지는 프로젝트의 워킹 그룹과 관심 그룹을 나열하고, 그룹에 참여하거나 그룹을 시작하는 방법을 설명하며, 모든 그룹이 따르는 운영 규칙을 정합니다. 이 규칙은 명세 개선 제안(Specification Enhancement Proposal, SEP)인 [SEP-2149](../seps/2149-working-group-charter-template.md)로 채택되었습니다. 그룹의 헌장은 이 규칙을 재정의할 수 없으며, 규칙을 변경하려면 프로세스 SEP가 필요합니다. 그룹의 활동에 참여하는 데 그룹 멤버십은 필요하지 않습니다. 다만 [SEP](sep-guidelines.md)는 풀 리퀘스트를 [검토 준비 완료로 표시](sep-guidelines.md#workflow)하기 전에 관련 워킹 그룹과 [사전 토론](sep-guidelines.md#before-you-write)을 하고 후원 동의를 받아야 합니다. 시간이 허락하는 만큼 여러 그룹에 참여할 수 있습니다.

## 워킹 그룹과 관심 그룹의 차이

| | 워킹 그룹 | 관심 그룹 |
| --- | --- | --- |
| 목적 | 구체적인 해결책 구축 | 문제 파악과 토론 |
| 산출물 | SEP, 참조 구현, 또는 Inspector, 레지스트리, SDK처럼 승인된 프로젝트의 관리 | 문제 기술서, 사용 사례, 권고안, 워킹 그룹과 SEP에 대한 의견 |
| 의사 결정 | 범위 안에서 구속력 있음: 느슨한 합의, 다음으로 투표, 다음으로 에스컬레이션 | 구속력 없음, 대략적 합의에 따름 |
| 이끄는 사람 | 리드 | 진행자 |
| 기간 | 결과물이 완성될 때까지 | 주제가 유효한 동안 계속 |
| 예 | [트랜스포트](working-groups/transports.md) | [보안](interest-groups/security.md) |

일반적인 경로에서는 관심 그룹이 문제를 정리하고 워킹 그룹이 그 문제를 해결합니다. 이때 워킹 그룹은 기존 그룹일 수도 있고, 관심 그룹이 [그룹 결성](#forming-a-group) 절차를 통해 시작하는 새 그룹일 수도 있습니다. 그 결과로 나오는 SEP는 워킹 그룹이 후원합니다.

## 현재 그룹

워킹 그룹은 다음과 같습니다.

- [MCP Apps](working-groups/apps.md)
- [핵심 프리미티브](working-groups/core-primitives.md)
- [파일 업로드](working-groups/file-uploads.md)
- [파일 시스템](working-groups/filesystems.md)
- [거버넌스](working-groups/governance.md)
- [인프라](working-groups/infrastructure.md)
- [Inspector V2](working-groups/inspector-v2.md)
- [인터셉터](working-groups/interceptors.md)
- [점진적 공개](working-groups/progressive-disclosure.md)
- [레지스트리](working-groups/registry.md)
- [SDK](working-groups/sdk.md)
- [Server Card](working-groups/server-card.md)
- [Skills Over MCP](working-groups/skills-over-mcp.md)
- [작업 및 이벤트](working-groups/tasks-events.md)
- [트랜스포트](working-groups/transports.md)

관심 그룹은 다음과 같습니다.

- [에이전트](interest-groups/agents.md)
- [인가](interest-groups/auth.md)
- [엔터프라이즈](interest-groups/enterprise.md)
- [금융 서비스](interest-groups/financial-services.md)
- [과학 컴퓨팅](interest-groups/scientific-computing.md)
- [보안](interest-groups/security.md)
- [도구 어노테이션](interest-groups/tool-annotations.md)

## 그룹에 참여하기

헌장에 적힌 그룹의 Discord 채널에 참여하세요(이름 규칙은 [커뮤니케이션](communication.md#discord)에 있습니다). [meet.modelcontextprotocol.io](https://meet.modelcontextprotocol.io)에 올라온 그룹 통화에 참석하고, 그룹의 의제와 회의록 스레드를 따라가세요([회의와 채널](#meetings-and-channels) 참고). 회의록 작성, 의제 준비, 통화 진행을 맡겠다고 나서는 것이 가장 빠른 참여 방법입니다. SEP 토론에서 자신의 사용 사례를 공유하고, 준비가 되면 워킹 그룹의 결과물을 맡아 보세요.

참여자로 등재되려면 리드에게 요청하세요. WG 멤버 자격은 [참여 수준](#participation-levels)의 추천 절차를 따릅니다. 멤버 목록은 [접근 저장소](https://github.com/modelcontextprotocol/access)에 있으며, 이 저장소가 GitHub 팀 멤버십과 Discord 역할을 결정합니다. [반독점 정책](antitrust.md)은 모든 그룹 회의에 적용됩니다.

## 리더십

각 그룹에는 한 명 이상의 리드가 있으며, 관심 그룹에서는 진행자라고 부릅니다. 리드나 진행자는 최소한 [멤버](contributor-ladder.md#member) 자격을 보유하고 그룹의 범위에 지속적으로 참여한 모습을 보여야 합니다. 여러 조직에 걸쳐 회의를 진행하고, 다양한 관점을 공정하게 대변하며, 그룹 운영에 전념할 수 있어야 합니다. WG 리드의 경우 이는 주당 2~3시간을 뜻합니다. 그룹과 그 리더십은 최소 두 명의 코어 메인테이너 또는 한 명의 리드 메인테이너의 후원을 받아야 합니다.

모든 리드와 진행자는 반드시 다음을 해야 합니다.

- [회의와 채널](#meetings-and-channels)에 따라 정기 회의 일정을 잡고 진행합니다
- 참여자와 함께 의제를 정하고 미리 게시합니다
- 회의록이 게시되도록 합니다
- 헌장과 그 밖의 그룹 문서를 최신 상태로 유지합니다
- [접근 저장소](https://github.com/modelcontextprotocol/access)의 멤버 목록과 접근 목록을 최신 상태로 유지합니다
- 여러 조직과 관점을 아우르는 폭넓은 구성원을 모집하고 유지합니다

WG 리드는 다음도 반드시 해야 합니다.

- 그룹의 제안을 [SEP 절차](sep-guidelines.md)를 통해 결론까지 이끕니다
- 그룹 범위의 SEP를 트리아지하고 로드맵에 맞지 않는 SEP를 닫으며, 풀 리퀘스트에 근거를 서면으로 남깁니다. 작성자는 코어 메인테이너에게 이의를 제기할 수 있습니다
- 막힌 결정을 명확한 맥락과 함께 코어 메인테이너에게 에스컬레이션합니다
- 그룹의 로드맵(헌장의 진행 중인 작업 항목)을 최신 상태로 유지하고 [프로젝트 로드맵](../development/roadmap.md)에 반영합니다
- 그룹의 전반적인 방향을 한 명 이상의 코어 메인테이너와 정기적으로 확인합니다
- [보고](#reporting)에 따라 분기별 업데이트를 게시합니다

그룹을 이끄는 데 메인테이너 자격은 필요하지 않으며, 그룹을 이끈 활동은 [메인테이너](contributor-ladder.md#maintainer)로의 승급에서 인정됩니다. 메인테이너가 아닌 리드나 진행자는 병합 결정을 위해 메인테이너와 협력합니다. 리드의 권한은 그룹 운영에 미치며, 명세 승인에는 미치지 않습니다. WG 리드는 그룹의 범위 안에서 [SEP를 후원](sep-guidelines.md#sponsors)할 수 있습니다.

## 참여 수준

| 수준 | 설명 | 권한 |
| --- | --- | --- |
| 참관자 | 그룹의 활동을 지켜보는 데 관심이 있는 모든 사람 | 읽기 권한, 회의 참석 가능, 제한적인 토론 참여 |
| 참여자 | 그룹 토론에 활발히 기여하는 사람 | 의제 항목을 제안하고 비동기 투표에 참여 가능 |
| WG 멤버 | 전문성을 입증하고 지속적으로 기여하는 사람 | 정족수에 포함(WG만 해당) |
| 리드/진행자 | 그룹의 운영 리더십 | 의제 설정, 진행, 에스컬레이션 |

WG 멤버는 프로젝트 전체의 [멤버](contributor-ladder.md#member) 역할과는 별개인 그룹 수준의 등급입니다. 멤버 자격 없이 WG 멤버일 수 있고, 그 반대도 가능합니다. 관심 그룹은 주로 참관자, 참여자, 진행자로 운영되며, 활동에 공식적인 의사 결정이 필요하면 WG 멤버 등급을 도입할 수 있습니다.

워킹 그룹이나 이 등급을 도입한 관심 그룹에서 WG 멤버가 되려면 세 가지가 필요합니다. 코드, 명세 본문, 리뷰, 문서로 기여하면서 3개월 이상 지속적으로 참여할 것, 기존 WG 멤버나 리드의 추천을 받을 것, 7일 이내에 리드, 코어 메인테이너, 리드 메인테이너의 이의가 없을 것입니다. WG 멤버는 그룹의 멤버 목록에서 자신의 이름, 조직, Discord 핸들을 최신 상태로 유지합니다. 3개월 연속 참여하지 않은 WG 멤버는 명예(emeritus) 상태로 전환되며, 다시 참여하는 모습을 보여 복귀할 수 있습니다.

## 의사 결정

워킹 그룹은 자기 범위 안에서 세 단계를 거쳐 구속력 있는 결정을 내리며, 각 단계를 시도한 뒤에 다음 단계로 넘어갑니다.

1. 느슨한 합의(lazy consensus). 사소한 항목은 최소 5일, 중요한 항목은 10일의 명확한 기한을 두고 제안을 공지합니다. 침묵은 동의입니다. 모든 WG 멤버는 문서화된 이의로 제안을 막을 수 있으며, 이의에는 반드시 대안이나 명확한 해결 기준이 있어야 합니다. 기한까지 막는 이의가 없으면 제안이 수락됩니다.
2. 공식 투표. 투표는 WG 멤버가 느슨한 합의 기간에 제안을 막거나, 리드 또는 세 명 이상의 WG 멤버가 요청할 때 시작됩니다. 정족수는 활동 중인 WG 멤버의 50%입니다. 일상적인 사안은 단순 과반으로, 범위 변경은 3분의 2 찬성으로 통과합니다. 코어 메인테이너의 의견은 구속력이 있다고 명시하지 않는 한 권고입니다. 모든 투표는 근거와 함께 문서화합니다.
3. 에스컬레이션. 투표로 사안이 해결되지 않으면(정족수 미달, 부결, 결과에 대한 이견) 리드가 [에스컬레이션](#escalation)에 따라 코어 메인테이너에게 에스컬레이션합니다.

관심 그룹은 대략적 합의로 운영되며 그 산출물에는 구속력이 없습니다. WG 멤버 등급을 도입한 관심 그룹은 내부 결정에 이 단계들을 사용할 수 있습니다.

각 워킹 그룹의 헌장은 권한과 의사 결정권 표에 그룹이 각 수준에서 내리는 결정을 기록합니다. 이 표는 헌장과 함께 승인되며 [그룹의 변경 또는 종료](#amending-or-retiring-a-group)에 따라 변경합니다.

## 에스컬레이션

일반적인 에스컬레이션 절차와 응답 기한 표는 [기여자 사다리](contributor-ladder.md#escalation)에 정의되어 있습니다.

그룹 범위 안의 기술 및 설계 의견 충돌은 코어 메인테이너가 관여하기 전에 그룹 안에서 해결합니다. 워킹 그룹은 [의사 결정](#making-decisions)을 사용하고, 관심 그룹의 진행자는 대략적 합의를 모색합니다. 범위 분쟁(어떤 주제가 헌장에 속하는지), 권한 분쟁(그룹이 사안을 결정할 수 있는지), 그룹 간 충돌, 행동 강령이나 행동에 관한 우려, 멤버십이나 참여에 관한 분쟁은 코어 메인테이너에게 직접 에스컬레이션해야 합니다.

리드가 에스컬레이션하면 코어 메인테이너 그룹은 구성원 중 한 명을 지정해 문제를 해결하고 그룹에 결과를 보고하게 합니다. 지정된 사람은 관련 당사자와 소속 조직을 공유하지 않아야 합니다. 이 코어 메인테이너는 구속력 있는 지침을 주거나, 추가 정보를 요청하거나, 코어 메인테이너 그룹 전체의 심의를 권고합니다. 에스컬레이션은 영업일 5일 이내에 첫 응답을 받아야 합니다.

## 회의와 채널

리드는 각 그룹의 회의 빈도, 형식, 길이를 정하며, 고정된 주기는 없습니다. 모든 그룹 회의는 반드시 다음을 지켜야 합니다.

- 모든 커뮤니티 참여자에게 열려 있어야 하며, 비공개 회의나 조직 내부 회의는 허용되지 않습니다
- 최소 7일 전에 [meet.modelcontextprotocol.io](https://meet.modelcontextprotocol.io)에 게시해야 합니다
- 공개 의제가 있어야 합니다. 의제나 의제 링크는 회의 전에 [Meeting Notes 카테고리의 GitHub Discussion](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/)으로 게시해야 합니다
- 48시간 이내에 회의록을 같은 토론에 게시해야 합니다
- 자동 기록으로는 공식 Google Meet 트랜스크립션만 사용해야 합니다. [행동 강령](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CODE_OF_CONDUCT.md#community-meetings)에 따라 서드파티 AI 노트 작성 도구와 회의 봇은 허용되지 않습니다
- [행동 강령](policies.md#code-of-conduct)과 [반독점 정책](antitrust.md)에 따라 진행해야 합니다. 반독점 정책의 회의 진행 절은 의제와 회의록을 요구합니다
- 의제에 [프로젝트 정책](policies.md) 링크를 넣어야 합니다

리드는 의제 준비, 회의록 작성, 회의 진행에 WG 멤버와 참여자를 참여시켜야 합니다.

각 그룹에는 간단한 질문과 조율을 위한 Discord 채널이 있으며(이름 규칙은 [커뮤니케이션](communication.md#discord) 참고), 이 채널에서의 응답은 가능한 범위에서 이루어집니다. 긴 기술 토론은 매주 트리아지하는 [GitHub Discussions](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/)에서 진행하며, 그룹은 요청을 통해 자체 Discussions 카테고리를 가질 수 있습니다. 리드에게는 둘 모두를 관리하고 중재하는 데 필요한 역할이 부여됩니다.

## 보고

각 워킹 그룹은 1월, 4월, 7월, 10월 말에 분기별 업데이트를 자기 GitHub Discussions 카테고리에 문서로 게시합니다. 업데이트에서는 결과물 대비 진행 상황, 막힌 항목과 에스컬레이션, 멤버십 변경, 앞으로의 우선순위, 필요한 자원을 다룹니다. 코어 메인테이너는 회의에서 이를 다룰 수 있습니다. 관심 그룹에는 보고 의무가 없지만 헌장과 멤버 목록을 최신 상태로 유지해야 합니다.

## 그룹 결성하기

### 워킹 그룹

워킹 그룹은 널리 인정된 문제에 조율된 작업이 필요할 때 결성됩니다. 관심 그룹에서의 사전 토론은 도움이 되지만 필수는 아닙니다. 명확한 결과물이 있으면 워킹 그룹을 바로 제안할 수 있습니다. 그룹과 리드에게는 [리더십](#leadership)에 명시된 후원이 필요합니다. 주제와 가장 가까운 Discord 채널이나 `#wg-ig-group-creation`에서 요청하세요. 후원을 받으면 제안자는 [헌장 제출](charter-template.md#submitting-a-charter)에 설명된 대로 헌장을 제출합니다. WG 리드가 최초 멤버 목록을 승인합니다.

### 관심 그룹

[Discord](https://discord.gg/modelcontextprotocol)의 `#wg-ig-group-creation` 채널에서 생성 템플릿을 작성하세요. 코어 메인테이너가 제안을 검토하며, 그룹과 진행자에게는 같은 후원이 필요합니다. 후원을 받으면 진행자가 그룹을 조직하고 같은 방식으로 헌장을 제출합니다. 이때 파일은 `docs/community/interest-groups/` 아래에 둡니다.

## 그룹의 변경 또는 종료

그룹 헌장의 변경은 리드, 진행자 또는 코어 메인테이너가 제안하고 코어 메인테이너가 승인하며, 헌장의 변경 이력에 기록합니다.

워킹 그룹은 리드나 코어 메인테이너가 근거와 함께 종료를 제안하고 코어 메인테이너나 리드 메인테이너가 승인하면 종료됩니다. 계획한 결과물을 모두 완성했거나 오랜 기간 활동이 없는 경우에도 종료됩니다. 코어 메인테이너나 리드 메인테이너는 더 이상 활동하지 않거나 필요하지 않은 관심 그룹을 종료할 수 있습니다.

두 경우 모두 그룹의 문서는 보관 처리되고 채널은 비활성으로 표시됩니다.
