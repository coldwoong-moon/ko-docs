<!-- 원문: https://modelcontextprotocol.io/community/contributing | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP에 기여하기

Model Context Protocol 명세, 문서, SDK에 기여하는 방법을 설명합니다.

MCP는 커뮤니티의 기여를 환영하는 오픈 소스 프로젝트입니다. 준비된 변경이 없어도 참여할 수 있습니다.

명세, 이 문서, 명세 개선 제안(SEP)은 [명세 저장소](https://github.com/modelcontextprotocol/modelcontextprotocol)에 있습니다. 각 SDK와 도구는 [`modelcontextprotocol`](https://github.com/modelcontextprotocol) 조직에 자체 저장소가 있습니다.

MCP로 개발하려면 [서버](../docs/2026-07-28/develop/build-server.md) 및 [클라이언트](../docs/2026-07-28/develop/build-client.md) 가이드, [SDK 목록](../docs/2026-07-28/sdk.md), [MCP 레지스트리](../registry/about.md)에서 시작하세요.

토론에 시간을 들이고 싶다면, 프로토콜 작업은 [워킹 그룹과 관심 그룹](working-interest-groups.md)으로 조직되어 있습니다. 이들의 회의는 누구에게나 열려 있으며 [meet.modelcontextprotocol.io](https://meet.modelcontextprotocol.io/)에 나열됩니다. 회의를 공지하고 회의록을 남기는 방법은 [회의와 채널](working-interest-groups.md#meetings-and-channels)에 정리되어 있습니다. 회의에 참석하거나 발언하고, 풀 리퀘스트에 댓글을 달고, 이슈를 여는 데는 초대나 역할이 필요하지 않습니다.

같은 워킹 그룹과 관심 그룹이 Discord 공간에도 마련되어 있습니다.

## 어디서 시작할까

### 1. Discord 참여하기

기여자들은 [Discord](communication.md#discord)에서 프로토콜에 관해 이야기합니다.

### 2. 그룹 찾기

자신의 영역을 담당하는 [워킹 그룹](working-interest-groups.md#current-groups)이나 Discord 채널을 고르세요. 맞는 곳이 없으면 `#general`을 사용하세요.

명세 저장소에서 할 일을 찾으려면 [열린 이슈](https://github.com/modelcontextprotocol/modelcontextprotocol/issues)를 읽거나 그룹 채널에서 무엇이 필요한지 물어보세요.

아래 절에서 변경 종류별로 다룹니다.

### 3. 리드와 이야기하기

각 그룹의 페이지에는 리드의 이름이 나와 있습니다. 하고 싶은 작업을 그룹 채널에 올리세요.

누구나 그룹 회의에 참여하고, 풀 리퀘스트에 댓글을 달고, 이슈를 열 수 있습니다. 참석하기 전에 [캘린더](https://meet.modelcontextprotocol.io/)를 확인하고 [반독점 정책](antitrust.md)을 읽어 보세요.

## 문제 신고하기

[취약점은](policies.md#reporting-a-vulnerability) 비공개로 신고하세요.

명세나 이 문서의 버그, 오탈자, 불명확한 글은 [이슈](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/new/choose)를 여세요. SDK나 도구의 문제는 해당 저장소에 이슈를 여세요.

저장소에 사용법 질문을 올리지 말아 주세요. 스팸 때문에 더 이상 저장소에서 질문을 받지 않습니다.

## 명세나 문서 변경하기

명세 저장소에는 `modelcontextprotocol` GitHub 조직의 멤버만 풀 리퀘스트를 열 수 있습니다. 멤버 자격은 이슈나 워킹 그룹, 관심 그룹에서 활발히 활동하면 얻을 수 있습니다. 기여자 사다리의 [멤버](contributor-ladder.md#member) 역할에 요구 사항과 새 멤버를 후원하는 사람이 나와 있습니다.

멤버는 [CONTRIBUTING.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CONTRIBUTING.md#submitting-changes)를 따릅니다. 그 외의 모든 사람은 아래 단계를 따릅니다. 오탈자, 깨진 링크, 명세의 작은 버그 같은 작은 수정은 첫 번째 단계만으로 충분합니다.

### 1. 변경 제기하기

[버그 신고](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/new?template=bug_report.yml) 양식으로 이슈를 열고 수정 내용을 설명하세요. 그 밖의 사항은 관련 워킹 그룹의 채널이나 `#general`에서 제기하세요. 이후에는 멤버나 메인테이너가 이어받을 수 있습니다.

### 2. 브랜치 푸시하기

변경 자체를 제공하려면 포크나 쓰기 권한이 있는 워킹 그룹 저장소에 푸시하세요. 명세 수정은 `docs/specification/draft/`에, 버전이 있는 가이드의 수정은 `docs/docs/draft/`에 합니다. 날짜가 붙은 폴더에는 릴리스된 버전이 있습니다. 각 변경은 한 가지 사안만 다루게 하세요. 설정과 검사는 [CONTRIBUTING.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CONTRIBUTING.md)에서 다룹니다.

### 3. 풀 리퀘스트 요청하기

해당 이슈나 채널에 브랜치를 링크하고, 멤버나 메인테이너에게 여러분의 기여임을 밝히는 풀 리퀘스트를 열어 달라고 요청하세요.

프로토콜 자체의 변경에는 [SEP](#propose-a-protocol-change)가 필요합니다.

## SDK나 도구 작업하기

Inspector와 참조 서버는 이슈만 받습니다.

### 1. 기여 가이드 읽기

각 저장소는 자체 규칙을 정하며, 일부는 배정된 이슈가 없는 풀 리퀘스트를 닫습니다. 저장소에 가이드가 없으면 `#python-sdk-dev` 같은 해당 채널에서 문의하세요.

### 2. 이슈 고르기

[`good first issue`](https://github.com/search?q=org%3Amodelcontextprotocol+is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22&type=issues)나 `help wanted`를 찾아보거나 새 이슈를 여세요. 가이드에서 요구하면 배정을 요청하세요.

### 3. 풀 리퀘스트 열기

작은 버그 수정보다 큰 작업이라면 코드를 작성하기 전에 이슈에서 접근 방식을 합의하세요.

[SDK 목록](../docs/2026-07-28/sdk.md)에서 각 SDK의 [등급](sdk-tiers.md)을 볼 수 있으며, 등급에 따라 이슈 분류 기한이 정해집니다.

## 프로토콜 변경 제안하기

프로토콜 변경은 [SEP](sep-guidelines.md)를 거칩니다. 버그 수정과 명확화에는 [필요하지 않습니다](sep-guidelines.md#when-you-need-a-sep).

SEP에는 [후원자](sep-guidelines.md#sponsors), 즉 워킹 그룹이나 코어 메인테이너가 필요합니다.

### 1. 로드맵 확인하기

아이디어가 [로드맵](../development/roadmap.md)의 현재 중점 사항에 맞는지 확인하세요. 우선순위 영역에 속하는 SEP는 [신속 검토](../development/roadmap.md#sep-prioritization)를 받습니다.

### 2. 워킹 그룹에 가져가기

해당 영역을 담당하는 [워킹 그룹](working-interest-groups.md#current-groups)의 채널이나 회의에서 아이디어를 제기하세요. 그 영역이 관심 그룹에 속한다면, 관심 그룹이 [그룹 결성](working-interest-groups.md#forming-a-group) 절차를 통해 워킹 그룹을 시작할 수 있고 그 워킹 그룹이 SEP를 후원합니다. SEP 풀 리퀘스트는 [그 논의에 반드시 링크해야 합니다](sep-guidelines.md#workflow).

### 3. 그룹이 후원할 SEP 초안 작성하기

그룹이 합의에 이르면 그룹이 [후원](sep-guidelines.md#sponsors)하기를 원하는 SEP를 작성하세요. 그룹이 후원에 동의할 때까지 진행 중인 작업은 초안 풀 리퀘스트에 둡니다. [프로토타입 요구 사항](sep-guidelines.md#prototype-requirements)을 충족하는 프로토타입을 포함하고, 형태가 허용한다면 아이디어를 [확장](../extensions/overview.md)으로 내놓는 것을 고려하세요.

### 4. 코어 메인테이너에게 가져가기

[워크플로](sep-guidelines.md#workflow)를 따르세요. 이 시점에는 워킹 그룹의 멤버이면서 명세 저장소에 풀 리퀘스트를 열 권한이 있어야 합니다([멤버](contributor-ladder.md#member) 참고). 아직 그 권한이 없다면 워킹 그룹의 리드가 풀 리퀘스트를 엽니다. SEP의 후원자가 이를 코어 메인테이너의 검토에 올립니다.

## 도움을 주는 다른 방법

- 열려 있는 SEP와 초안 명세 풀 리퀘스트를 검토합니다.
- 신고된 버그를 재현합니다.
- 초안 명세를 기준으로 SDK 릴리스 후보를 테스트합니다.
- [적합성](https://github.com/modelcontextprotocol/conformance) 시나리오를 작성합니다. 관찰 가능한 프로토콜 동작이 있는 Standards Track SEP가 Final에 도달하려면 [시나리오가 필요합니다](sep-guidelines.md#conformance-test-requirement).

## 역할 키우기

더 큰 역할을 맡으려면 [기여자 사다리](contributor-ladder.md)를 참고하세요. 누가 무엇을 결정하는지는 [거버넌스](governance.md)에서 다루며, 현재 메인테이너는 [MAINTAINERS.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/MAINTAINERS.md)에 나열되어 있습니다.

## 기본 규칙

- [행동 강령](policies.md#code-of-conduct)은 모든 저장소, 채널, 회의에 적용됩니다.
- 풀 리퀘스트나 이슈에서 AI의 도움을 받았다면 모두 [밝히세요](policies.md#ai-assisted-contributions).
- AI 에이전트는 반드시 [AGENTS.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/AGENTS.md)를 따라야 하며, 이 문서는 AI 에이전트가 이슈와 풀 리퀘스트를 열 수 있는 경우를 제한합니다.
- 기여물에는 코드와 명세의 경우 Apache-2.0, 그 밖의 문서의 경우 CC-BY-4.0 [라이선스가 적용됩니다](policies.md#licensing-and-intellectual-property).
