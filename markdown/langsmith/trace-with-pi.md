<!-- 원문: https://docs.langchain.com/langsmith/trace-with-pi | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Pi 코딩 에이전트 세션 추적하기

Pi 코딩 에이전트 호출을 LangSmith로 추적해 턴을 관찰하고, 도구 호출을 디버깅하고, 토큰 사용량을 추적하고, 개별 LLM 호출을 살펴봅니다.

이 가이드는 `@langchain/langsmith-pi-extension` 확장을 사용해 [Pi 코딩 에이전트](https://pi.dev) 세션을 LangSmith로 추적하는 방법을 보여 줍니다.

구성하고 나면 각 Pi 세션이 트레이스를 LangSmith로 보냅니다. 각 트레이스에는 사용자 메시지, 어시스턴트 응답, 도구 호출, 개별 LLM 호출이 포함되므로 Pi 코딩 에이전트 실행을 완전히 관측할 수 있습니다.

!!! note

    이 통합은 [에이전트 주소 지정](log-traces-to-agent.md)을 지원하지 않습니다. 에이전트 환경의 `tracer_session_name`으로 해당 환경에 추적합니다.

## 사전 준비 사항

추적을 설정하기 전에 다음을 준비하세요.

- 설치된 [**Pi**](https://pi.dev).
- [**LangSmith API 키**](create-account-api-key.md).
- LangSmith의 [에이전트](create-an-agent.md). 확장은 에이전트 주소 지정을 지원하지 않으므로 이름으로 에이전트의 환경 중 하나에 추적합니다.

## 설치

Pi를 통해 확장을 설치합니다.

```sh
pi install npm:@langchain/langsmith-pi-extension
```

## 빠른 시작

추적은 기본적으로 비활성화되어 있습니다. 추적을 활성화하고 LangSmith 계정에 연결하려면 다음 환경 변수를 설정하세요.

```sh
export TRACE_TO_LANGSMITH=true
export LANGSMITH_PI_API_KEY="<your-langsmith-api-key>"
```

평소처럼 [Pi를 실행](https://pi.dev/docs/latest/quickstart)합니다. 세션이 시작되면 확장이 LangSmith 추적의 활성화 여부를 알려 줍니다. Pi 안에서 언제든지 현재 추적 상태를 확인할 수도 있습니다.

```text
/langsmith-tracing
```

트레이스를 보내기 전에 `LANGSMITH_PI_PROJECT`를 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요.

## 구성

구성은 환경 변수나 JSON 설정 파일로 지정할 수 있습니다. 값은 다음 순서로 병합되며 나중 출처가 우선합니다.

1. 기본값
1. `~/.pi/langsmith.json`(전역 설정)
1. `<current-working-directory>/.pi/langsmith.json`(프로젝트 설정)
1. 환경 변수

### 환경 변수

| 변수 | 설명 |
|---|---|
| `TRACE_TO_LANGSMITH` | `true`, `1`, `yes`, `on`으로 설정하면 추적을 활성화합니다. `false`, `0`, `no`, `off`로 설정하면 추적을 비활성화합니다. |
| `LANGSMITH_PI_API_KEY` | LangSmith API 키. 없으면 `LANGSMITH_API_KEY`를 사용합니다. |
| `LANGSMITH_PI_ENDPOINT` | 셀프 호스팅 또는 사용자 지정 배포의 LangSmith API URL. 없으면 `LANGSMITH_ENDPOINT`를 사용합니다. |
| `LANGSMITH_PI_PROJECT` | 선택한 에이전트 환경의 `tracer_session_name`. 없으면 `LANGSMITH_PROJECT`를 사용합니다. 기본값은 `pi-coding-agent`입니다. |
| `LANGSMITH_PI_METADATA` | 루트 실행 메타데이터에 추가되는 JSON 객체. 없으면 `LANGSMITH_METADATA`를 사용합니다. |
| `LANGSMITH_PI_RUNS_ENDPOINTS` | 복제 실행 대상의 JSON 배열. 없으면 `LANGSMITH_RUNS_ENDPOINTS`를 사용합니다. |

예:

```sh
export TRACE_TO_LANGSMITH=true
export LANGSMITH_PI_API_KEY="<your-langsmith-api-key>"
export LANGSMITH_PI_PROJECT="<environment-tracer-session-name>"
export LANGSMITH_PI_METADATA='{"team":"infra","environment":"local"}'
```

### 설정 파일

전역 설정에는 `~/.pi/langsmith.json`을, 로컬 재정의에는 프로젝트 디렉터리에 `.pi/langsmith.json`을 만드세요.

```json
{
  "enabled": true,
  "api_key": "<your-langsmith-api-key>",
  "api_url": "https://api.smith.langchain.com",
  "project": "<environment-tracer-session-name>",
  "metadata": { "environment": "local" }
}
```

설정 파일 필드는 다음과 같습니다.

| 필드 | 필수 | 기본값 | 설명 |
|---|---|---|---|
| `enabled` | 예 | `false` | 설정 파일에서 추적을 활성화하려면 `true`로 설정합니다. |
| `api_key` | 아니요* | — | LangSmith API 키. 환경 변수나 복제 대상에서 제공하지 않는 한 필수입니다. |
| `api_url` | 아니요 | LangSmith SDK 기본값 | LangSmith API URL. 보통 `https://api.smith.langchain.com`입니다. |
| `project` | 아니요 | `pi-coding-agent` | 선택한 에이전트 환경의 `tracer_session_name`. |
| `metadata` | 아니요 | — | 루트 트레이스 메타데이터에 병합되는 객체. |
| `replicas` | 아니요 | — | 트레이스를 복제할 추가 LangSmith 대상의 배열. |

## 복제 대상

`replicas`를 사용해 트레이스를 여러 LangSmith 대상으로 동시에 보낼 수 있습니다. 개인 워크스페이스와 공유 팀 워크스페이스 양쪽으로, 또는 [클라우드](https://docs.langchain.com/langsmith/cloud)와 함께 [셀프 호스팅 LangSmith](self-hosted.md) 인스턴스로 트레이스를 전달할 때 유용합니다.

```json
{
  "enabled": true,
  "api_key": "<primary-api-key>",
  "project": "<environment-tracer-session-name>",
  "replicas": [
    {
      "api_key": "<replica-api-key>",
      "api_url": "https://replica-langsmith.example.com",
      "project": "<replica-tracer-session-name>",
      "updates": {
        "tags": ["replica"]
      }
    }
  ]
}
```

각 복제 항목에는 복제된 실행의 메타데이터나 태그를 재정의하는 `updates` 객체를 포함할 수 있습니다.
