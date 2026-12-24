<!-- 원문: https://docs.langchain.com/langsmith/deploy-to-agent-environment | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 환경에 배포하기

LangGraph CLI와 LangSmith Managed Agents CLI가 배포를 에이전트와 환경에 바인딩하는 방식, 각 플래그가 받는 값, 플래그를 지원하는 CLI 버전을 설명합니다.

에이전트 환경에 배포하면 하나의 [배포](deploy-overview.md)가 하나의 [에이전트](agent-registry.md#agent)와 그 에이전트의 [환경](agent-environments.md) 하나에 바인딩됩니다. 두 개의 플래그가 이 바인딩을 전달하며, LangGraph CLI와 `mda` CLI 모두 이 플래그를 받습니다.

같은 에이전트의 스테이징 빌드와 프로덕션 빌드를 분리해 각각 자체 환경으로 보고하게 할 때 사용합니다.

## 사전 준비 사항

두 CLI 모두 다음이 필요합니다.

- `.env`나 셸 환경에 있는 [LangSmith API 키](create-account-api-key.md).
- `langgraph.json`이 들어 있는 프로젝트 폴더. 그 폴더에서 CLI를 실행합니다.

조직 범위 API 키에는 워크스페이스도 필요하며, 각 CLI는 서로 다른 변수에서 워크스페이스를 읽습니다. LangGraph CLI는 `LANGSMITH_TENANT_ID`를, `mda` CLI는 `LANGSMITH_WORKSPACE_ID`를 읽습니다. 워크스페이스 범위 키에는 둘 다 필요하지 않습니다. 키가 조직 범위이면 LangGraph CLI가 값을 입력하라고 요청합니다. 스크립트나 CI 작업에서는 `LANGSMITH_TENANT_ID`를 미리 설정하고, LangGraph CLI가 입력을 기다리지 않고 실패하도록 `--no-input`을 전달하세요. Python과 TypeScript LangGraph CLI 모두 `--no-input`을 받습니다.

## 주소 지정 플래그

두 CLI는 같은 두 플래그를 받습니다.

- **`--agent-id`**: 배포할 에이전트입니다. 값은 에이전트의 표시 이름이 아니라 식별자입니다. 어느 값이 어느 것인지는 [식별자와 표시 이름](agent-registry.md#identifiers-and-display-names)을 참고하세요.
- **`--agent-environment`**: 배포가 보고하는 환경으로, `development`, `staging`, `production` 중 하나입니다. 배포에는 `local`을 지정할 수 없습니다. 그 환경은 [배포에 아예 표시되지 않으며](agent-environments.md#select-an-environment), 이 점이 [에이전트 변수](log-traces-to-agent.md#using-environment-variables)가 받는 네 가지 값과 다른 유일한 부분입니다.

이 플래그가 가리키는 쌍은 추적 쪽의 에이전트 주소 지정이 가리키는 쌍과 같습니다. LangGraph CLI는 같은 두 변수 `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`에서도 플래그 값을 읽습니다. `mda` CLI는 이 변수를 읽지 않으므로 플래그를 직접 전달하세요.

## LangGraph CLI로 배포하기

이 플래그에는 Python에서는 `langgraph-cli` v0.4.32 이상이, TypeScript에서는 `@langchain/langgraph-cli` 1.5.2-dev.0이 필요합니다. TypeScript 버전은 시험판 빌드입니다. 현재 안정 릴리스인 1.5.1은 이 플래그를 받지 않으므로 정확히 그 버전을 설치하세요. 배포하려면 다음을 수행합니다.

1. CLI를 설치합니다.

    === "Python"

        ```bash
        uv tool install --force "langgraph-cli>=0.4.32"
        ```

1. 에이전트와 환경을 지정해 배포합니다.

    === "Python"

        ```bash
        langgraph deploy --agent-id my-agent --agent-environment staging --remote
        ```

CLI는 둘 중 하나만 있으면 거부하므로 두 플래그를 모두 전달하거나 모두 생략하세요. `--name`이나 Agent Server ID 플래그와 함께 사용하지 마세요. Python CLI는 `--agent-server-id`를 사용하며 호환성 별칭으로 `--deployment-id`도 받습니다. 이전 Python 버전에서는 예전 표기가 필요할 수 있습니다. 위의 TypeScript 시험판은 `--deployment-id`를 사용합니다. 이 플래그 이름은 에이전트 바인딩의 버전 요구 사항과는 별개입니다.

`--remote`는 원격 빌드를 강제합니다. 이 플래그가 없으면 CLI는 Docker를 사용할 수 있을 때마다 로컬에서 빌드합니다. 나머지 플래그는 [`langgraph deploy`](cli.md#deploy)를 참고하세요.

## mda CLI로 배포하기

이 플래그에는 Python에서는 `managed-deepagents` 0.7.5.dev4가, TypeScript에서는 0.7.5-dev.4가 필요합니다. 둘 다 시험판 빌드입니다. 0.8.0 이상은 이 플래그를 받지 않으며 버전 범위를 지정하면 플래그를 거부하는 빌드로 결정되므로 정확히 그 버전을 설치하세요. 배포하려면 다음을 수행합니다.

1. CLI를 설치합니다.

    === "Python"

        ```bash
        uv tool install --force --prerelease allow "managed-deepagents==0.7.5.dev4"
        uv add --prerelease allow "managed-deepagents==0.7.5.dev4"
        ```

1. 현재 폴더의 프로젝트를 배포합니다.

    === "Python"

        ```bash
        mda deploy . --agent-id my-agent --agent-environment staging
        ```

Python에서는 CLI를 도구로 설치하고 같은 버전을 프로젝트 의존성으로 고정하면 전역 `mda` 바이너리와 프로젝트 자체 의존성이 한 버전으로 유지됩니다. 나머지 플래그는 [프로젝트 배포하기](managed-agents-cli.md#deploy-projects)를, 에이전트 플래그 없이 배포하는 방법은 [Managed Agent 배포하기](managed-agents-deploy.md)를 참고하세요.

## 바인딩 확인하기

에이전트의 [Overview](navigate-agents.md#read-the-agent-overview)를 연 다음 헤더에서 **Agent Server**를 선택합니다. 의도한 환경에 Agent Server가 나타나는지 확인합니다. 활성 리비전이 있으면 헤더에 환경별 리비전 정보도 표시됩니다.

의도한 환경에 Agent Server가 없으면 CLI에 전달한 에이전트 ID와 환경을 확인하세요. 위에서 고정한 `mda` 버전에는 명시적인 `--agent-id`와 `--agent-environment` 플래그가 필요하며, `LANGSMITH_AGENT_ID`와 `LANGSMITH_AGENT_ENVIRONMENT`는 무시합니다.

## 함께 보기

- [Agent Registry](agent-registry.md)
- [에이전트 환경](agent-environments.md)
- [에이전트에 트레이스 기록하기](log-traces-to-agent.md)
