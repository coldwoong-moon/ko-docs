<!-- 원문: https://docs.langchain.com/langsmith/use-the-context-hub | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Context Hub 사용하기

LangSmith Context Hub에서 컨텍스트를 만들고, 보고, 승격하는 방법을 알아봅니다.

**Context Hub**는 에이전트가 프로덕션에서 사용하는 지침과 도구를 버전과 환경에 따라 팀이 관리할 수 있게 해 줍니다. *컨텍스트*는 에이전트 지침과 도구를 묶은 버전 관리되는 묶음으로, LangSmith에서 관리하는 스킬 또는 전체 에이전트입니다.

이 안내를 따라 첫 컨텍스트를 만들고, 파일과 이력을 보고, 에이전트가 가져올 수 있도록 환경으로 승격해 보세요.

## 1. Context Hub 열기

!!! note

    왼쪽 탐색 메뉴에 **Context**가 보이지 않으면 워크스페이스에 Context Hub가 활성화되어 있고 필요한 권한이 있는지 확인하세요.

[LangSmith UI](https://smith.langchain.com)의 왼쪽 탐색 메뉴에서 **Context**를 선택합니다. Context Hub에는 워크스페이스의 모든 에이전트와 스킬이 나열됩니다.

![기존 에이전트와 스킬 컨텍스트가 커밋 메타데이터와 함께 나열된 Context Hub 홈 보기.](../../langsmith/img/context-hub-home.png.webp)

## 2. 컨텍스트 만들기

1. Context Hub 왼쪽 위의 **+ Create**를 클릭합니다.
1. 컨텍스트 유형을 선택합니다.

    - **Agent:** `AGENTS.md` 파일과 도구를 포함한 전체 에이전트 묶음.
    - **Skill:** `SKILL.md` 파일을 포함한, 에이전트가 사용할 수 있는 재사용 가능한 능력.

    ![Agent와 Skill 컨텍스트 유형 옵션이 표시된 Create 드롭다운.](../../langsmith/img/context-hub-create-context.png.webp)

1. 이름과 설명을 입력합니다. 스킬에는 설명이 필수입니다. 초기 파일 내용(스킬은 `SKILL.md`, 에이전트는 `AGENTS.md`)을 지금 입력할 수도 있고, 만든 뒤에 추가할 수도 있습니다. **Create Agent** 또는 **Create Skill**을 클릭합니다. LangSmith가 저장소를 만들고 편집할 수 있도록 엽니다.

## 3. 컨텍스트 보기

Context Hub에서 에이전트나 스킬을 클릭하면 볼 수 있습니다.

![AGENTS.md 파일이 열려 있고 환경 패널, 커밋 이력, 파일 트리가 표시된 에이전트 컨텍스트.](../../langsmith/img/context-hub-agent-view.png.webp)

가운데 패널에는 현재 커밋의 파일 트리가 표시되고 오른쪽 패널에는 선택한 파일의 미리보기가 표시됩니다. 가운데 패널에서 파일을 클릭하면 열립니다.

Markdown 파일은 읽기 전용 렌더링인 **Preview**로 열립니다. 파일을 변경하려면 오른쪽 패널 오른쪽 위의 **Edit** 탭으로 전환하세요. 파일의 정확한 텍스트가 표시됩니다. 변경 사항을 저장하면 새 커밋이 만들어집니다.

저장할 때마다 왼쪽 이력 패널에 새 **커밋**이 만들어집니다. 커밋을 선택하면 해당 파일을 탐색할 수 있습니다. 현재 Context Hub는 파일 비교 보기나 이전 버전을 최신 커밋으로 복원하는 동작을 제공하지 않습니다.

## 4. 커밋에 태그를 붙이고 승격하기

커밋을 출시할 준비가 되면 후속 에이전트가 가져올 수 있도록 환경으로 승격합니다.

!!! note

    Context Hub는 현재 승격용으로 `staging`과 `production` 두 가지 환경 태그를 지원합니다.

1. 대상 커밋을 선택한 상태에서 오른쪽 위의 **Promote**를 클릭합니다.
1. 대상 환경을 선택합니다.

    - **Promote to Production:** 프로덕션 에이전트가 가져오는 커밋.
    - **Promote to Staging:** 검증을 위한 프로덕션 이전 환경.

    ![커밋을 Production이나 Staging으로 승격하는 옵션이 있는 Promote 드롭다운.](../../langsmith/img/context-hub-promote.png.webp)

1. 환경 레이블(예: `Production 7ca95573`)이 승격된 커밋으로 이동합니다. 쉽게 참조할 수 있도록 어떤 커밋에든 사람이 읽을 수 있는 레이블을 붙이려면 **Promote** 옆의 **Tag** 버튼을 사용합니다.

환경 태그(예: `:production`)로 컨텍스트를 확인하는 에이전트 런타임은 이제 승격된 이 커밋을 가져옵니다.

환경에서 이전 버전을 사용하려면 그 커밋을 선택하고 `staging`이나 `production`으로 승격합니다. 그러면 환경 태그가 선택한 커밋으로 이동합니다. 최신 파일을 변경하거나 되돌리기 커밋을 만들지는 않습니다.

## 다음 단계

- [컨텍스트 엔지니어링 개념](context-engineering-concepts.md): 스킬, 에이전트, 버전 관리, 공유에 대해 알아봅니다.
- [SDK로 컨텍스트 관리하기](manage-contexts-sdk.md): 프로그램으로 컨텍스트를 푸시하고, 가져오고, 나열하고, 삭제합니다.
- [커밋 웹훅 구성하기](context-hub-webhooks.md): 워크스페이스의 Context Hub 커밋을 외부 HTTPS 엔드포인트로 보냅니다.
- [샌드박스에 Context Hub 저장소 마운트하기](https://docs.langchain.com/langsmith/sandbox-mounts#mount-a-context-hub-repo): 저장소가 변경될 때 계속 동기화되는 읽기 전용 파일 시스템 접근을 샌드박스 코드에 제공합니다.
