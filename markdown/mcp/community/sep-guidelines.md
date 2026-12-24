<!-- 원문: https://modelcontextprotocol.io/community/sep-guidelines | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP 지침

명세 개선 제안(Specification Enhancement Proposal)이 필요한 경우와, 제안이 풀 리퀘스트부터 Final까지 따르는 절차를 설명합니다.

명세 개선 제안(Specification Enhancement Proposal, SEP)은 기능이나 절차를 명시하고 그 근거를 설명하는 설계 문서입니다. 합의를 형성하고 반대 의견을 기록할 책임은 작성자에게 있습니다.

SEP 절차를 변경하려면 Process SEP가 필요합니다.

## SEP가 필요한 경우

다음 사항에는 SEP를 작성합니다.

- 프로토콜 기능이나 메서드의 추가, 변경, 제거(`tools/execute` 같은 새 RPC 메서드, 새 지원 기능 협상 필드, 트랜스포트 변경)
- 하위 호환되지 않는 모든 변경
- 메시지 형식이나 스키마 구조의 변경
- 핵심 명세 밖에서 지원되는 상호 운용성 규약
- 거버넌스나 절차의 변경
- 논란의 여지가 있거나 타당한 설계가 여러 가지인 모든 사항(예: 인가 작동 방식의 변경)

버그 수정, 명확화, 편집상의 변경, 기존 기능의 새 예제, 동작을 바꾸지 않는 스키마 수정, 테스트는 일반 풀 리퀘스트로 제출합니다. 거버넌스 문서 자체의 개정은 이 절차가 아니라 [개정 절차](governance.md#amendments)를 따릅니다. 확실하지 않으면 먼저 [Discord](communication.md#discord)에서 문의하세요.

## SEP 유형

- Standards Track: 새로운 프로토콜 기능이나 구현, 또는 핵심 명세 밖에서 지원되는 상호 운용성 표준입니다.
- Informational: 설계 문제나 커뮤니티를 위한 지침이며, 새 기능은 포함하지 않습니다.
- Process: MCP를 둘러싼 절차, 또는 그러한 절차의 변경입니다.
- Extensions Track: 프로토콜 확장입니다. Standards Track과 같은 검토와 승인을 거칩니다. 승인된 Extensions Track SEP는 확장을 베타로 옮기고, 두 번째 SEP가 안정으로 옮깁니다(단계는 [확장 수명 주기](../extensions/overview.md#extension-lifecycle) 참고).

## 작성하기 전에

SEP는 공식 검토 전에 워킹 그룹이나 코어 메인테이너 그룹의 후원을 받아야 합니다([후원자](#sponsors) 참고). 대부분의 제안은 워킹 그룹에서 시작합니다.

워킹 그룹의 후원을 받으려면 다음과 같이 합니다.

1. 아이디어가 [로드맵](../development/roadmap.md)의 현재 중점 사항에 맞는지 확인합니다. 우선순위 영역 밖의 SEP는 더 오래 대기하고 더 높은 기준을 적용받습니다([SEP 우선순위 결정](../development/roadmap.md#sep-prioritization) 참고).
2. 해당 영역을 담당하는 워킹 그룹의 Discord 채널이나 회의에 아이디어를 가져갑니다([그룹에 참여하기](working-interest-groups.md#joining-a-group) 참고). 관심 그룹이 먼저 문제를 정리하는 데 도움을 줄 수 있으며, SEP는 워킹 그룹이 후원합니다.
3. 워킹 그룹 안에서 [합의](working-interest-groups.md#making-decisions)에 이른 뒤, 그룹이 [후원](#sponsors)하기를 원하는 SEP 초안을 작성합니다. [설계 원칙](design-principles.md)을 읽고, 형태가 허용한다면 먼저 아이디어를 [확장](../extensions/overview.md)으로 시도해 보고, [프로토타입 요구 사항](#prototype-requirements)을 충족하는 프로토타입을 만듭니다.
4. 워킹 그룹이 [워크플로](#workflow)를 통해 SEP를 코어 메인테이너의 검토에 올립니다.

해당 영역을 담당하는 관심 그룹은 있지만 워킹 그룹이 없다면, 관심 그룹이 [그룹 결성](working-interest-groups.md#forming-a-group) 절차를 통해 그 아이디어를 위한 워킹 그룹을 시작할 수 있고, 그 워킹 그룹이 SEP를 후원합니다. 이것이 관심 그룹이 담당하는 영역의 일반적인 경로입니다. 해당 영역을 담당하는 워킹 그룹이나 관심 그룹이 없다면 [그룹 결성](working-interest-groups.md#forming-a-group) 절차를 통해 새 워킹 그룹을 제안하세요. Discord의 `#general`에 스레드를 열면 새 워킹 그룹에 참여할 사람을 찾는 데 도움이 될 수 있습니다.

## 워크플로

```mermaid
flowchart TD
    Idea["Idea"]
    DraftPR["Draft pull request<br/>(not yet in the SEP process)"]
    Draft["draft status<br/>(pull request ready for review)"]
    Dormant["dormant"]
    Withdrawn["withdrawn"]
    InReview["in-review"]
    Decision{"Core Maintainers decide"}
    Accepted["accepted"]
    Rejected["rejected"]
    Final["final"]
    Superseded["superseded"]

    Idea -->|"Developed in the open,<br/>no sponsor yet"| DraftPR
    Idea -->|"Working group or Core Maintainers<br/>agree to sponsor"| Draft
    DraftPR -->|"Working group or Core Maintainers<br/>agree to sponsor"| Draft
    DraftPR -->|"180 days without a sponsor"| Dormant
    Dormant -->|"Sponsor found, PR reopened"| Draft
    Draft --> Withdrawn
    Draft -->|"Sponsor sets in-review"| InReview
    InReview --> Decision
    Decision --> Accepted
    Decision --> Rejected
    Decision -->|"Returned with feedback"| Draft
    Accepted -->|"Specification text, reference implementation<br/>and conformance test complete"| Final
    Final -->|"Replaced by a newer SEP"| Superseded
```

1. [`seps/TEMPLATE.md`](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/TEMPLATE.md)를 `seps/0000-<slug>.md`로 복사하고 내용을 채웁니다.
2. [명세 저장소](https://github.com/modelcontextprotocol/modelcontextprotocol)에 풀 리퀘스트를 엽니다. 제목은 [풀 리퀘스트 제목 지침](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CONTRIBUTING.md#pull-request-titles)에 따라 `sep: propose task cancellation`처럼 `sep: <description>` 형식으로 정합니다. `modelcontextprotocol` GitHub 조직의 멤버가 아닌 작성자는 워킹 그룹의 리드나 [후원자](#sponsors)에게 자신을 작성자로 명시해 풀 리퀘스트를 열어 달라고 요청합니다.
3. SEP 번호는 PR 번호입니다. 파일 이름을 바꾸고(PR #1850은 `seps/1850-<slug>.md`가 됩니다) 헤더를 업데이트한 뒤 `npm run generate:seps`를 실행합니다. 그러지 않으면 `check:seps` CI 작업이 실패합니다. 풀 리퀘스트의 이름을 `sep(SEP-1850): <description>`으로 바꿉니다. 후속 커밋이면 충분하며, amend나 강제 푸시는 필요 없습니다. 이 SEP에 관한 이후의 풀 리퀘스트는 스코프로 `SEP-1850`을 유지하고 설명에서 SEP에 링크합니다.
4. 워킹 그룹이나 코어 메인테이너가 SEP를 후원하기로 동의할 때까지 SEP는 초안 풀 리퀘스트로 남습니다. 초안 풀 리퀘스트는 제안을 공개적으로 발전시키기 위한 것입니다. 아직 SEP 절차에 들어간 것이 아니므로 SEP의 `Status` 헤더는 설정하지 않은 채로 두고, `wg-support-needed` 레이블로 표시합니다.
5. 그룹이 SEP를 [후원](#sponsors)하기로 동의하면 풀 리퀘스트를 검토 준비 완료로 표시합니다. `Sponsor` 헤더에는 후원 그룹을 대신해 활동하는 사람의 이름을 적고, 그 사람이 `draft`를 설정합니다. 검토는 PR 댓글에서 이루어집니다.
6. SEP가 준비되면 후원자는 후원 결정과 이전 논의가 풀 리퀘스트 설명에 링크되어 있는지 확인한 뒤 `in-review`를 설정합니다. 워킹 그룹 리드나 후원하는 코어 메인테이너가 이를 [SEP 검토 대기열](https://voting.modelcontextprotocol.io/p/seps)에 제출합니다. 릴리스 관리자는 [릴리스 주기의 검토 기간](release-cycle.md#milestones) 중에 검토 일정을 잡습니다. 작성자와 후원자가 제안을 발표할 수 있습니다.
7. 코어 메인테이너가 [검토와 승인](#review-and-acceptance)에 따라 결정합니다. 후원자는 결과(`accepted` 또는 `rejected`)를 PR과 SEP 헤더에 기록합니다.
8. 승인된 SEP의 경우 작성자는 같은 PR에 명세 본문, `schema.ts` 변경과 재생성한 출력([CONTRIBUTING.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CONTRIBUTING.md#schema-changes) 참고), 변경 로그 항목, 필요한 문서 수정(사용 중단의 경우 [기능 사용 중단하기](feature-lifecycle.md#deprecating-a-feature)에 나오는 네 가지 수정)을 추가합니다. 참조 구현은 SDK 브랜치, 포크, 독립 저장소 등 그것이 있는 곳에서 완성합니다([프로토타입 요구 사항](#prototype-requirements) 참고). 관찰 가능한 프로토콜 동작이 있는 Standards Track SEP의 경우 적합성 시나리오와 `sep-NNNN.yaml`을 병합합니다([적합성 테스트 요구 사항](#conformance-test-requirement) 참고). Final이 되는 데 SDK 구현은 필요하지 않습니다.
9. 후원자가 이러한 산출물을 확인하고 `final`을 설정합니다. 그런 다음 PR을 병합합니다.

여덟 가지 `Status` 값은 다음과 같으며, [SEP 색인](../seps/index.md)에도 정의되어 있습니다.

| 상태 | 의미 | 설정하는 사람 |
| --- | --- | --- |
| `draft` | 후원자가 있고, 풀 리퀘스트가 검토 준비를 마쳤으며, PR 댓글에서 비공식 검토 중 | 후원자 |
| `in-review` | SEP 검토 대기열에 있거나 공식 검토를 위해 코어 메인테이너 의제에 올라 있음 | 후원자 |
| `accepted` | 승인됨, 명세 본문, 참조 구현, 적합성 테스트를 기다리는 중 | 코어 메인테이너의 결정 후 후원자 |
| `rejected` | 코어 메인테이너가 거절함 | 코어 메인테이너의 결정 후 후원자 |
| `withdrawn` | 작성자가 철회함 | 작성자 또는 후원자 |
| `final` | 모든 산출물이 완성되고 PR이 병합됨 | 후원자 |
| `superseded` | 더 새로운 SEP로 대체됨 | 후원자 |
| `dormant` | 180일이 지나도 후원자가 없어 PR이 닫힘, 되살릴 수 있음 | 코어 메인테이너 |

180일이 지나도 후원자가 없는 SEP는 `dormant`로 표시되고 PR이 닫힙니다. 휴면은 거절이 아닙니다. 휴면 상태의 SEP는 후원자를 찾고 PR을 다시 열어 되살릴 수 있으며, 그러면 `draft`로 돌아갑니다.

## 후원자

SEP는 워킹 그룹이 후원합니다. 코어 메인테이너도 후원할 수 있습니다. 두 경로 모두 같은 검토와 같은 승인 요구 사항으로 이어집니다.

- 워킹 그룹 후원: SEP가 속하는 범위를 담당하는 워킹 그룹이 자신의 [의사 결정 절차](working-interest-groups.md#making-decisions)를 통해 승인합니다. 워킹 그룹이 SEP를 후원하게 되는 과정은 [작성하기 전에](#before-you-write)에서 다룹니다.
- 코어 메인테이너 후원: 코어 메인테이너가 SEP를 후원하기로 동의하고 자신들을 대표할 코어 메인테이너 한 명을 지정합니다. 별도의 워킹 그룹 승인은 필요하지 않으며, 지정된 코어 메인테이너가 관련 워킹 그룹과 협의합니다. 이 경로는 예외라는 점에 유의하세요. 일반적으로 코어 메인테이너는 SEP를 후원하지 않습니다. 코어 메인테이너가 직접 낸 제안이 보통의 경우입니다.

`Sponsor` 헤더에는 `Name (@handle), on behalf of the Transports Working Group` 또는 `Name (@handle), on behalf of the Core Maintainers`처럼 후원 그룹을 대신해 활동하는 메인테이너나 코어 메인테이너의 이름을 적습니다. 워킹 그룹의 경우 자격을 갖춘 워킹 그룹 리드가 이 역할을 맡을 수 있습니다. 코어 메인테이너의 경우 지정된 코어 메인테이너가 맡습니다. 이 페이지의 나머지 부분에서는 이 사람을 후원자라고 부릅니다.

후원자는 SEP의 상태와 레이블, 그리고 구현 추적을 책임집니다. 후원자는 제안을 검토하고 변경을 요청하며, 작성자와 함께 발표하고, 코어 메인테이너의 검토에 올리고, Final 산출물을 확인하고, [워크플로](#workflow)의 모든 상태 변경을 수행합니다. 여기에는 정본인 SEP 파일의 `Status` 필드와 필터링에 쓰이는 대응 PR 레이블이 포함됩니다. 브랜치에 쓰기 권한이 없는 후원자는 작성자를 통해 필드를 설정합니다. 작성자는 `Status`나 레이블을 직접 수정하지 않고 후원자에게 요청합니다.

후원 그룹, 후원자, 작성자는 SEP를 진척시킬 책임이 있습니다. 작성자가 저장소에 풀 리퀘스트를 열 수 없으면 워킹 그룹의 리드 중 한 명이나 후원자가 풀 리퀘스트를 열고 작성자를 명시합니다. SEP 번호는 평소와 같이 그 풀 리퀘스트에서 따옵니다.

워킹 그룹 리드는 [리더십](working-interest-groups.md#leadership)에 따라 범위에 속하는 SEP를 분류하고 닫을 수도 있으며, 이에 대해서는 코어 메인테이너에게 이의를 제기할 수 있습니다.

## 프로토타입 요구 사항

SEP가 승인되려면 작동하는 프로토타입이 있어야 합니다. 브랜치나 포크 형태의 공식 SDK 구현, 핵심 메커니즘을 보여 주는 독립적인 개념 증명, 제안한 동작을 실행해 보는 통합 테스트, 참조 서버나 클라이언트가 이에 해당합니다. 프로토타입은 핵심 기능이 설명대로 작동하고 API 설계가 실용적이고 사용하기 편하다는 것을 보여 주고, 경계 사례와 구현상의 문제를 드러내며, 검토자가 함께 제공된 설정 안내에 따라 실행할 수 있어야 합니다. 의사 코드만 있거나 코드 없는 설계 문서로는 충분하지 않습니다. 프로덕션 품질은 요구하지 않습니다.

## 검토와 승인

코어 메인테이너는 [릴리스 주기의 검토 기간](release-cycle.md#milestones), 즉 릴리스 **6개월** 전부터 소프트 프리즈 날짜까지 `in-review` 상태의 SEP를 검토합니다. 릴리스 관리자는 각 회의 **2주** 전에 의제와 제안 링크를 게시합니다. 검토에서는 작동하는 프로토타입, MCP 생태계에 주는 이점, 커뮤니티의 지지와 합의, [로드맵](../development/roadmap.md) 및 [설계 원칙](design-principles.md)과의 적합성을 고려합니다.

릴리스 관리자는 먼저 로드맵과의 부합 여부, 그다음 각 제안의 검토 준비가 끝난 날짜를 기준으로 [SEP 검토 대기열의 순서를 정합니다](release-cycle.md#review-scheduling).

발표 후 후원자는 기록이 남는 7일(역일 기준)간의 투표를 시작하고 SEP PR에 그 기록을 링크합니다. 승인되려면 코어 메인테이너의 과반수가 찬성해야 합니다. 투표는 7일 내내 열려 있으며 소프트 프리즈 날짜 전에 끝나야 합니다.

후원자는 집계, 결정, 근거, 후속 조치를 PR과 SEP 검토 대기열에 기록합니다. 코어 메인테이너의 과반수가 SEP에 반대하면 `rejected`로 표시되고 현재 형태로는 더 진행되지 않습니다. 작성자는 피드백을 바탕으로 제안을 수정해 검토를 위해 다시 제출할 수 있습니다. 어느 기준에도 도달하지 못한 제안은 수정이나 이후의 검토를 위해 `draft`로 돌아갑니다.

리드 메인테이너를 포함해 현재의 모든 코어 메인테이너가 투표할 자격이 있습니다. 명예 멤버는 자격이 없습니다. 투표 기록에는 투표 자격이 있는 사람과 투표 대상 리비전을 나열합니다. 기권과 불참은 찬성표로 계산하지 않으며, 회의에 참석한 메인테이너의 과반수만으로는 충분하지 않습니다.

투표 중에 제안이 실질적으로 바뀌면 다시 검토로 돌아가며, 이전 리비전에 행사한 표는 이월되지 않습니다. 검토 기간이 끝나기 전에 마칠 수 없는 투표는 다음 기간으로 연기합니다.

리드 메인테이너는 [기존 권한](governance.md#roles)을 유지합니다. 거버넌스를 개정하는 제안은 [거버넌스 개정 절차](governance.md#amendments)의 더 엄격한 요구 사항도 충족해야 합니다.

## 적합성 테스트 요구 사항

관찰 가능한 프로토콜 동작을 도입하거나 수정하는 Standards Track SEP는 [적합성 저장소](https://github.com/modelcontextprotocol/conformance)에 다음 항목이 갖춰질 때까지 `final`에 도달할 수 없습니다.

- SEP 번호로 태그되고, 저장소의 초안 명세 버전 태그를 대상으로 하는 시나리오.
- 추적성 파일 `sep-NNNN.yaml`. SEP의 Specification 절에 있는 모든 MUST, MUST NOT, SHOULD, SHOULD NOT을 검사 ID나 문서화된 제외 항목에 대응시키며, 프레임워크의 공백 때문에 제외했다면 추적 이슈를 함께 적습니다.
- SEP의 참조 구현을 대상으로 통과하는 시나리오.

Process SEP, Informational SEP, 그리고 관찰 가능한 프로토콜 동작이 없는 Standards Track SEP(문서 명확화, 유효성 검사를 바꾸지 않는 스키마 어노테이션, 구현 강화 권고)는 면제됩니다.

시나리오는 SEP 작성자, SDK 메인테이너, 그 밖의 기여자 등 누구나 작성할 수 있습니다. 후원자는 시나리오가 존재하고 `sep-NNNN.yaml`이 모든 규범적 진술을 다루는지 확인하며, 적합성 저장소의 메인테이너는 시나리오 PR의 기술적 정확성을 검토합니다. 코어 메인테이너 검토 전에 시나리오를 작성하는 것을 권장하지만 필수는 아닙니다. [SEP-2484](../seps/2484-conformance-tests-required-for-final-seps.md)에서 추적성 형식과 이의 제기 절차를 정의합니다.

## 결정 이후

거절된 SEP는 기록된 피드백에 따라 수정해 다시 제출하거나, 경쟁 SEP로 대응할 수 있습니다.

Final 이전에는 SEP의 PR에서 문제를 제기하세요. Final SEP는 승인된 당시의 설계를 고정한 기록입니다. 이후 명세가 달라진 부분에서는 명세가 우선합니다. 문제는 SEP를 수정하는 방식이 아니라 명세에 대한 이슈로 보고하세요.

SEP는 작성자의 요청에 따라 철회됩니다. 작성자나 후원자가 `withdrawn`을 설정합니다. 이전 SEP를 대체하는 SEP는 헤더에 `Supersedes:` 줄을 두고, 이전 SEP는 `superseded`로 설정합니다.

원래 작성자가 더 이상 시간을 낼 수 없거나 연락이 닿지 않으면 SEP의 소유권을 새 작성자에게 넘길 수 있습니다. 원래 작성자가 원하면 공동 작성자로 남습니다. 작성자의 방향에 동의하지 않는 것은 소유권 이전의 사유가 되지 않습니다. 대신 경쟁 SEP를 작성하세요.

## 템플릿과 도구

SEP 파일은 [`seps/`](https://github.com/modelcontextprotocol/modelcontextprotocol/tree/main/seps)에 있으며, 각 파일의 git 이력이 제안의 기록입니다. [`seps/TEMPLATE.md`](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/TEMPLATE.md)가 구조를 제공합니다. 머리말 다음에 Abstract, Motivation, Specification, Rationale, Backward Compatibility, Security Implications, Reference Implementation이 이어집니다. Abstract는 약 200단어입니다. Motivation이 불충분하면 그 자체로 거절 사유가 됩니다. Specification은 독립적이면서 상호 운용되는 구현을 만들 수 있을 만큼 상세해야 합니다. Rationale에는 고려한 대안, 제기된 이의, 합의의 증거를 기록합니다. SEP가 비호환성을 도입할 때는 Backward Compatibility가 항상 필수이며, 그 심각도와 마이그레이션 경로를 밝힙니다. Security Implications는 해당 사항이 없는 경우를 포함해 명시적으로 기술합니다.

`npm run generate:seps`는 파일을 `docs/seps/`로 렌더링하고, `npm run check:seps`는 렌더링된 페이지가 최신인지 확인합니다. 실제 예시는 최근 Final이 된 Standards Track SEP인 [SEP-2567](../seps/2567-sessionless-mcp.md)을 참고하세요.
