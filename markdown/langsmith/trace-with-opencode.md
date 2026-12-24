<!-- 원문: https://docs.langchain.com/langsmith/trace-with-opencode | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OpenCode 세션 추적하기

OpenCode 세션, 어시스턴트 턴, 도구 호출, 하위 에이전트 활동을 LangSmith에 기록합니다.

`@langchain/langsmith-opencode` 플러그인은 [OpenCode](https://opencode.ai/) 세션 트레이스를 LangSmith로 보냅니다. 이를 사용해 OpenCode 워크플로의 에이전트 턴, 모델 메타데이터, 토큰 사용량, 도구 호출, 도구 오류, 첨부 파일, 하위 에이전트 활동을 살펴보세요.

!!! note

    이 통합은 [에이전트 주소 지정](log-traces-to-agent.md)을 지원하지 않습니다. 에이전트 환경의 `tracer_session_name`으로 해당 환경에 추적합니다.

## 사전 준비

추적을 설정하기 전에 다음을 준비하세요.

- 설치하고 구성한 [OpenCode](https://opencode.ai/).
- [LangSmith API 키](create-account-api-key.md).
- LangSmith의 [에이전트](create-an-agent.md). 플러그인은 에이전트 주소 지정을 지원하지 않으므로 이름으로 에이전트의 환경 중 하나에 추적합니다.
- `opencode.json` 또는 `~/.config/opencode/opencode.json`에서 OpenCode `plugin` 키를 구성할 수 있는 접근 권한.

## 플러그인 설치하고 활성화하기

OpenCode 설정 파일에 플러그인을 추가합니다. 로컬에서는 `opencode.json`에, 전역으로는 `~/.config/opencode/opencode.json`에 구성할 수 있습니다.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["@langchain/langsmith-opencode"]
}
```

OpenCode를 시작하기 전에 추적을 활성화하고, LangSmith API 키를 제공하고, `LANGSMITH_PROJECT`를 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요. 설정하지 않으면 트레이스는 `opencode`라는 에이전트로 전송됩니다.

```bash
export TRACE_TO_LANGSMITH="true"
export LANGSMITH_API_KEY="<your-langsmith-api-key>"
export LANGSMITH_PROJECT="<environment-tracer-session-name>"
```

평소처럼 OpenCode를 실행합니다. 플러그인은 완료된 사용자 턴을 구성된 에이전트 환경으로 보냅니다.

## 추적 구성하기

추적은 기본적으로 비활성화되어 있습니다. `TRACE_TO_LANGSMITH=true`를 설정하면 플러그인이 트레이스를 LangSmith로 보냅니다. LangSmith 설정 파일로 추적을 활성화할 수도 있습니다.

### 환경 변수

플러그인은 OpenCode 전용 변수를 먼저 읽고, 없으면 사용 가능한 일반 LangSmith SDK 변수를 사용합니다.

| 변수 | 필수 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `TRACE_TO_LANGSMITH` | 예 | `false` | 추적을 활성화하려면 `"true"`로 설정합니다. |
| `LANGSMITH_OPENCODE_API_KEY` | 조건부 | - | LangSmith API 키. 없으면 `LANGSMITH_API_KEY`를 사용합니다. 모든 복제 대상이 자체 API 키를 제공하지 않는 한 필수입니다. |
| `LANGSMITH_OPENCODE_ENDPOINT` | 아니요 | LangSmith SDK 기본값 | LangSmith API URL. 없으면 `LANGSMITH_ENDPOINT`를 사용합니다. |
| `LANGSMITH_OPENCODE_PROJECT` | 아니요 | `opencode` | 선택한 에이전트 환경의 `tracer_session_name`. 없으면 `LANGSMITH_PROJECT`를 사용합니다. |
| `LANGSMITH_OPENCODE_METADATA` | 아니요 | - | 루트 트레이스 메타데이터에 병합되는 JSON 객체. |
| `LANGSMITH_OPENCODE_RUNS_ENDPOINTS` | 아니요 | - | 복제 대상의 JSON 배열. |

예를 들면 다음과 같습니다.

```bash
export TRACE_TO_LANGSMITH="true"
export LANGSMITH_API_KEY="<your-langsmith-api-key>"
export LANGSMITH_PROJECT="<environment-tracer-session-name>"
export LANGSMITH_OPENCODE_METADATA='{"team":"agents","environment":"dev"}'
```

### 설정 파일

프로젝트 수준 설정에는 `.opencode/langsmith.json`을, 전역 기본값에는 `~/.config/opencode/langsmith.json`을 사용하세요.

```json
{
  "enabled": true,
  "api_key": "<your-langsmith-api-key>",
  "api_url": "https://api.smith.langchain.com",
  "project": "<environment-tracer-session-name>",
  "metadata": {
    "team": "agents",
    "environment": "dev"
  }
}
```

| 필드 | 필수 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | 예 | `false` | 설정 파일에서 추적을 활성화하려면 `true`로 설정합니다. |
| `api_key` | 조건부 | - | LangSmith API 키. 환경 변수나 복제 대상에서 제공하지 않는 한 필수입니다. |
| `api_url` | 아니요 | LangSmith SDK 기본값 | LangSmith API URL. 보통 `https://api.smith.langchain.com`입니다. |
| `project` | 아니요 | `opencode` | 선택한 에이전트 환경의 `tracer_session_name`. |
| `metadata` | 아니요 | - | 루트 트레이스 메타데이터에 병합되는 객체. |
| `replicas` | 아니요 | - | 트레이스를 복제할 추가 LangSmith 대상. |

API 키가 포함된 설정 파일은 버전 관리에 넣지 마세요.

## 여러 대상으로 추적하기

같은 트레이스 데이터를 추가 에이전트 환경이나 워크스페이스로 보내려면 `langsmith.json`의 `replicas`나 `LANGSMITH_OPENCODE_RUNS_ENDPOINTS`를 설정하세요.

```json
{
  "enabled": true,
  "api_key": "<your-langsmith-api-key>",
  "project": "<environment-tracer-session-name>",
  "replicas": [
    {
      "api_url": "https://api.smith.langchain.com",
      "api_key": "<your-replica-langsmith-api-key>",
      "project": "<replica-tracer-session-name>",
      "updates": {
        "metadata": {
          "replica": true
        }
      }
    }
  ]
}
```

복제 대상 객체는 snake_case와 LangSmith SDK 스타일의 camelCase 필드 이름을 모두 지원합니다. 설정 파일에서는 snake_case를 권장합니다.

| 필드 | 설명 |
| --- | --- |
| `api_url` / `apiUrl` | 복제 대상의 LangSmith API URL. |
| `api_key` / `apiKey` | 대상 워크스페이스의 API 키. |
| `project` / `projectName` | 대상 에이전트 환경의 `tracer_session_name`. |
| `updates` | 추가 메타데이터처럼 복제된 실행에서 재정의할 선택적 실행 필드. |

## 추적되는 내용

플러그인은 OpenCode 채팅과 이벤트 훅을 수신하고, 완료된 각 사용자 턴을 집계해 실행 트리로 LangSmith에 제출합니다.

- 완료된 사용자 턴의 `opencode.session` 루트 실행.
- 어시스턴트와 모델 응답의 `opencode.assistant.turn` 자식 실행.
- 도구 호출의 중첩된 도구 실행. 입력, 출력, 오류, 시간, 가능한 경우 첨부 파일을 포함합니다.
- 부모 도구 호출 아래에 중첩된 하위 에이전트 세션.
- 모델 이름, 제공자, 호출 매개변수, 토큰 사용량, 스레드 또는 세션 ID 메타데이터.
- 어시스턴트 턴과 연결된 사용자 메시지, 어시스턴트 메시지, 추론 블록, 파일 파트, 시스템 프롬프트.

트레이스 완료는 OpenCode `step-finish` 이벤트를 기준으로 합니다. OpenCode 서버가 종료될 때 플러그인은 대기 중인 트레이스 배치도 플러시합니다.

## LangSmith에서 트레이스 보기

LangSmith에서 구성한 에이전트와 환경을 선택하고 **Tracing**을 연 다음 `opencode.session`이라는 루트 실행을 찾으세요. 각 트레이스는 사용자 턴을 루트 입력으로, 어시스턴트 응답, 도구 호출, 하위 에이전트 트레이스를 자식 실행으로 담습니다. 플러그인은 OpenCode 세션 ID를 `thread_id` 메타데이터로 저장하므로 LangSmith에서 관련 OpenCode 턴을 필터링하거나 그룹화할 수 있습니다.

## 문제 해결

트레이스가 LangSmith에 나타나지 않으면 다음을 확인하세요.

- `TRACE_TO_LANGSMITH=true` 또는 설정의 `"enabled": true`로 추적이 활성화되어 있는지 확인합니다.
- OpenCode가 사용하는 것과 같은 셸, 프로젝트 설정, 전역 설정에 LangSmith API 키가 설정되어 있는지 확인합니다.
- OpenCode가 찾을 수 있는 위치에 플러그인 패키지가 설치되어 있는지 확인합니다.
- `LANGSMITH_OPENCODE_PROJECT`가 의도한 환경의 `tracer_session_name`을 선택하는지 확인합니다.
- `opencode.json`, `langsmith.json`, 환경 변수를 변경한 뒤에는 OpenCode를 다시 시작합니다.
- 사용자 턴이 완료되는지 확인합니다. 플러그인은 완료되지 않은 턴을 보내지 않습니다.
