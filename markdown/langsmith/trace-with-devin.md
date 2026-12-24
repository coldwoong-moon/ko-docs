<!-- 원문: https://docs.langchain.com/langsmith/trace-with-devin | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Devin 세션 추적하기

Devin Cloud 에이전트 턴, 도구 호출, 세션 활동을 LangSmith에 기록합니다.

LangSmith 추적 플러그인은 에이전트가 무엇을 했는지 볼 수 있도록 [Devin](https://devin.ai/) Cloud 세션을 LangSmith로 보냅니다. 각 턴은 트레이스가 되고 세션의 턴은 스레드로 그룹화됩니다.

!!! warning

    이 플러그인은 **Devin Cloud** 세션만 지원합니다.

## 사전 준비

- 플러그인 매니페스트를 편집할 수 있는 Devin 조직.
- LangSmith 계정과 [smith.langchain.com](https://smith.langchain.com)의 **Settings** > **API Keys**에서 만든 API 키.

여러분의 컴퓨터에는 아무것도 설치되지 않습니다. 플러그인은 각 Devin Cloud 세션 안에서 실행됩니다.

## 플러그인 설치하기

에이전트 라우팅에는 LangSmith Tracing for Devin v0.1.1 이상이 필요합니다.

LangSmith 에이전트로 트레이스를 보내려면 다음과 같이 하세요.

1. [app.devin.ai/secrets](https://app.devin.ai/secrets)에서 LangSmith API 키를 `LANGSMITH_API_KEY`라는 조직 시크릿으로 저장합니다.
2. [app.devin.ai/customize](https://app.devin.ai/customize)에서 **Plugins** 탭을 열고, 톱니바퀴 아이콘을 클릭하고, **Edit manifest**를 선택한 다음 `requiredPlugins`에 이 항목을 추가합니다.

    ```json
    {
      "source": "github",
      "repo": "langchain-ai/langsmith-devin-plugins",
      "env": {
        "LANGSMITH_API_KEY": "secret:org:LANGSMITH_API_KEY",
        "LANGSMITH_AGENT_ID": "devin"
      }
    }
    ```

3. `devin`을 LangSmith 에이전트 ID로 바꿉니다.
4. Devin Cloud 세션을 시작하고 메시지를 보냅니다. Devin이 응답한 뒤 LangSmith에서 에이전트의 **Tracing** 페이지를 확인합니다. 플러그인은 에이전트의 프로덕션 환경으로 트레이스를 보냅니다.

워크스페이스가 추적 프로젝트를 사용한다면 `LANGSMITH_AGENT_ID` 대신 `LANGSMITH_PROJECT`를 설정하세요. 해당 프로젝트에서 트레이스를 확인하세요.

시험해 보려면 매니페스트 범위를 자신으로 설정하고, 모든 사람의 세션을 추적하려면 조직으로 설정하세요.

## 추적되는 내용

각 턴은 프롬프트와 Devin의 응답이 담긴 트레이스로 나타납니다. Devin이 실행하는 명령과 호출하는 다른 도구는 입력 및 출력과 함께 턴 안에 나타납니다. 세션의 턴은 스레드를 공유하므로 전체 세션이 하나의 대화로 읽힙니다.

각 세션의 이벤트 로그를 포함하려면 `DEVIN_API_KEY`와 `DEVIN_ORG_ID`를 모두 설정하세요. 그러면 첫 프롬프트, Devin의 모델 단계, 플러그인이 시작되기 전에 실행된 명령이 채워집니다.

Git 저장소 안의 명령이나 파일 편집에는 작업한 저장소, 브랜치, 커밋이 태그로 지정됩니다. 각 턴에는 처음 접근한 저장소가 담깁니다.

브라우저 동작, Devin의 MCP 서버 목록, 도구 호출도 실행으로 나타납니다. 각 단계에는 ACU(Devin의 청구 단위) 단위의 비용이 담기고, 각 턴에는 자체 합계와 함께 세션의 누적 합계와 모드가 담깁니다.

## 개인정보 보호

각 턴은 프롬프트, Devin의 응답, 모든 도구 호출의 입력과 출력을 업로드합니다. API 키, 토큰, URL의 자격 증명 같은 비밀 값은 업로드 전에 제거되지만 가리기가 보장되지는 않습니다. 내용이 Devin을 벗어나면 안 되는 세션에서는 플러그인을 제외하세요.

## 설정

각 설정은 매니페스트의 `env` 아래 항목이며, 일반 값이거나 `secret:org:` 참조입니다.

| 설정 | 기본값 | 설명 |
| --- | --- | --- |
| `LANGSMITH_API_KEY` | 없음 | LangSmith API 키. 없으면 아무것도 추적되지 않습니다. |
| `LANGSMITH_AGENT_ID` | 없음 | LangSmith 에이전트 ID. 플러그인은 해당 에이전트의 프로덕션 환경으로 트레이스를 보냅니다. |
| `LANGSMITH_PROJECT`(사용 중단됨) | `devin` | 프로젝트 기반 워크스페이스에서만 사용하세요. `LANGSMITH_AGENT_ID`가 우선합니다. |
| `LANGSMITH_ENDPOINT` | `https://api.smith.langchain.com` | EU 또는 셀프 호스팅 LangSmith처럼 트레이스를 보낼 LangSmith 서버. |
| `DEVIN_API_KEY` | 없음 | 플러그인이 각 세션의 이벤트 로그를 읽게 하는 Devin API 키. |
| `DEVIN_ORG_ID` | 없음 | Devin 조직 ID. `DEVIN_API_KEY`와 함께 필요합니다. |

## 문제 해결

- **트레이스가 없음.** `LANGSMITH_API_KEY` 시크릿이 있고 매니페스트 항목이 이를 올바르게 가리키는지 확인합니다.
- **트레이스가 403으로 거부됨.** `LANGSMITH_ENDPOINT`가 키의 리전이나 서버와 일치하는지 확인합니다. `LANGSMITH_AGENT_ID`를 설정했다면 키가 에이전트 기반 워크스페이스에 속하는지 확인합니다.
- **모델 단계나 첫 프롬프트가 없음.** 플러그인이 Devin API에 인증하지 못했습니다. `DEVIN_API_KEY`와 `DEVIN_ORG_ID`가 올바르게 설정되어 있는지 확인합니다. 플러그인은 훅을 이용한 추적으로 대체하고 이를 `langsmith_plugins_base/worker.log`에 기록합니다.
- **여전히 해결되지 않음.** 플러그인은 Devin이 제공하는 폴더 안의 `langsmith_plugins_base/tracer.log`에 기록하며, 세션 셸의 `/opt/.devin/plugins_cache/data` 아래에서 읽을 수 있습니다.

더 많은 도움말은 플러그인 저장소의 [아무것도 나타나지 않을 때](https://github.com/langchain-ai/langsmith-devin-plugins#when-nothing-shows-up)를 참고하세요.
