<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-context-hub | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents의 Context Hub 관리하기

LangSmith Managed Agents가 지침, 스킬, 지속 메모리를 LangSmith Context Hub에 저장하는 방식을 이해합니다.

LangSmith Managed Agents는 배포가 소유하는 지침과 스킬, 그리고 선택 사항인 지속 메모리를 [LangSmith Context Hub](use-the-context-hub.md)에 저장합니다. 이렇게 분리하면 애플리케이션 코드를 다시 빌드하지 않고도 에이전트 동작을 바꿀 수 있으며, 오래 유지할 지침과 스킬 업데이트의 원본은 여전히 프로젝트입니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## Context Hub에 저장되는 것

| 콘텐츠 | 프로젝트 소스 | `mda deploy` 때 동기화 | 에이전트의 쓰기 가능 여부 |
| --- | --- | --- | --- |
| 시스템 프롬프트 | [`instructions.md`](managed-agents-instructions.md) | 예 | 아니요 |
| 스킬 | [`skills/`](managed-agents-skills.md) | 예 | 아니요 |
| 지속 메모리 | 선택 사항인 [`memory`](managed-agents-memory.md) 선언 | 선언된 계층을 활성화하며 기존 메모리는 덮어쓰지 않음 | 예, 활성화된 `/memories/` 마운트 아래에서 |

도구, 미들웨어, MCP 커넥터, 채널, 스케줄, 샌드박스, 에이전트 정의는 컴파일된 배포와 함께 배포됩니다. Context Hub로 동기화되지 않습니다.

관리형 런타임 필드의 소유권은 [에이전트 정의](managed-agents-agent-definition.md)를 참고하세요.

## 원본

프로젝트와 Context Hub는 모두 `instructions.md`와 `skills/`의 사본을 가지고 있습니다. 어느 사본이 우선하는지는 오래 유지할 변경을 어디에서 하는지, 그리고 배포할 때 충돌을 어떻게 해결하는지에 달려 있습니다.

- **프로젝트 파일**: 오래 유지할 변경 사항은 프로젝트의 `instructions.md`와 `skills/`를 원본으로 삼으세요. `mda deploy`를 할 때마다 이 파일들이 에이전트의 Context Hub 저장소로 동기화됩니다.
- **Context Hub 편집**: 코드를 다시 배포하지 않고 바로 적용할 빠른 변경이 필요하면 Context Hub에서 파일을 편집하세요. 이 Hub 편집 내용은 이후 배포가 덮어쓰기 전까지 유지되며, 충돌 확인 메시지가 나타났을 때 Hub 사본을 유지하도록 선택하면 계속 남습니다.
- **지속 메모리**: 활성화된 메모리 계층에는 에이전트가 쓸 수 있습니다. 에이전트 메모리는 배포 전체가 공유하고, 어시스턴트 메모리는 한 어시스턴트의 호출자들이 공유하며, 사용자 메모리는 인증된 한 사람에게 속합니다. 배포는 기존 메모리를 덮어쓰지 않습니다.

## 배포가 컨텍스트를 동기화하는 방식

`mda deploy`는 배포 파이프라인의 일부로 배포가 소유하는 컨텍스트를 동기화합니다.

- **지침과 스킬**: 배포할 때마다 프로젝트 파일로 에이전트의 Context Hub 저장소를 업데이트합니다. 이후 배포는 프로젝트 사본을 다시 동기화합니다. 스킬의 경우 로컬에 더 이상 없는 배포된 스킬 파일도 제거합니다.
- **지속 메모리**: 런타임은 각 계층의 접근 규칙에 따라 활성화된 계층을 `/memories/agent/`, `/memories/assistant/`, `/memories/user/`에 마운트합니다. 구성과 접근 기본값은 [메모리](managed-agents-memory.md)를 참고하세요. 배포는 그곳에 이미 저장된 콘텐츠를 덮어쓰지 않습니다.
- **충돌**: 마지막 `mda deploy` 이후 Context Hub에서 `instructions.md`나 `skills/`가 변경되었다면, CLI는 동기화하기 전에 멈추고 Context Hub 사본을 프로젝트 사본으로 덮어쓸지 묻습니다. 기본 응답은 Context Hub 버전을 유지하고 해당 섹션의 동기화를 건너뜁니다. 비대화형 셸에서는 확인 메시지가 없습니다. 배포가 오류와 함께 종료되며, `--context-strategy overwrite` 또는 `--context-strategy keep-hub`를 지정해 다시 실행해야 합니다. `mda deploy`만 다시 실행하면 같은 충돌이 다시 보고됩니다.
- **동시 편집**: 동기화하는 동안 저장소가 변경되면 배포가 커밋 충돌로 실패합니다. `mda deploy`를 다시 실행하세요.

대화형 충돌 확인 메시지는 다음과 같습니다.

```text
◇  Checked Context Hub context
│
▲  Context Hub instructions.md changed since the last MDA sync.
│
◆  Overwrite Hub-edited instructions.md with the local version?
│  ○ Yes / ● No
└
```

비대화형 충돌(CI 또는 리디렉션된 출력)은 다음과 같습니다.

```text
└  Context Hub instructions.md and skills/ changed since the last MDA sync. Re-run with --context-strategy overwrite or --context-strategy keep-hub.
```

| 전략 | 효과 |
| --- | --- |
| `overwrite` | Hub에서 편집된 `instructions.md` 또는 `skills/`를 프로젝트 사본으로 바꾼 다음 배포를 계속합니다. |
| `keep-hub` | Context Hub 버전을 유지하고 해당 섹션의 동기화를 건너뛴 다음 배포를 계속합니다. |

전체 배포 단계 목록과 플래그는 [CLI 레퍼런스](managed-agents-cli.md#deploy-projects)를 참고하세요. 시크릿 라우팅과 배포 옵션은 [에이전트 배포하기](managed-agents-deploy.md)를 참고하세요.

## LangSmith에서 컨텍스트 편집하기

배포가 성공한 뒤 다음과 같이 합니다.

1. LangSmith에서 배포를 엽니다.
1. Details 사이드바의 링크를 사용해 배포의 지침, 스킬, 메모리를 담고 있는 Context Hub 저장소로 이동합니다. 컨텍스트가 더 이상 라이브 상태가 아니면 보관된 저장소로 표시됩니다.
1. 코드를 다시 배포하지 않고 바로 적용할 빠른 변경이 필요하면 Context Hub에서 파일을 편집합니다.

오래 유지할 변경 사항은 프로젝트 사본을 편집하고 다시 배포하세요. 배포가 Hub 편집을 처리하는 방식은 [원본](#source-of-truth)을 참고하세요.

커밋 탐색, 환경 승격, LangSmith Managed Agents 밖의 Context Hub 개념은 [Context Hub 사용하기](use-the-context-hub.md)와 [컨텍스트 엔지니어링 개념](context-engineering-concepts.md)을 참고하세요.

## 로컬 개발

`mda dev`는 지침, 스킬, 메모리를 위한 로컬 Context Hub 모의 객체를 만듭니다. 로컬 Studio 세션은 배포의 호스팅된 Context Hub 저장소를 만들거나 업데이트하지 않습니다.

자세한 내용은 [LangSmith Studio로 로컬에서 개발하기](managed-agents-local-development.md)를 참고하세요.

## 컨텍스트를 둘 위치 선택하기

| 목표 | 사용할 것 |
| --- | --- |
| 항상 적용되는 시스템 프롬프트 | [지침](managed-agents-instructions.md) |
| 작업별 절차 | [스킬](managed-agents-skills.md) |
| 에이전트가 배우고 여러 스레드에 걸쳐 유지하는 지식 | [메모리](managed-agents-memory.md) |
| 애플리케이션 로직과 외부 호출 | [도구](managed-agents-tools.md), [MCP 커넥터](managed-agents-mcp-connectors.md) 또는 [미들웨어](managed-agents-middleware.md) |

## 함께 보기

- [프로젝트 구조](managed-agents-project-structure.md)
- [에이전트 배포하기](managed-agents-deploy.md)
- [Context Hub 사용하기](use-the-context-hub.md)
- [SDK로 컨텍스트 관리하기](manage-contexts-sdk.md)
