<!-- 원문: https://docs.langchain.com/langsmith/trace-with-n8n | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# n8n 워크플로 추적하기

LangSmith에서 n8n AI 워크플로를 추적하는 방법을 알아봅니다.

[n8n](https://n8n.io/)은 LangChain을 기반으로 구축된 고급 AI 기능을 포함하는 워크플로 자동화 플랫폼입니다. n8n 인스턴스를 LangSmith에 연결해 AI 워크플로 실행을 기록하고 모니터링할 수 있습니다.

!!! note

    LangSmith 추적은 **셀프 호스팅 n8n 인스턴스**에서만 사용할 수 있습니다.

!!! note

    이 통합은 [에이전트 주소 지정](log-traces-to-agent.md)을 지원하지 않습니다. 에이전트 환경의 `tracer_session_name`으로 해당 환경에 추적합니다.

## 사전 준비 사항

- [LangSmith 계정](https://smith.langchain.com)과 [API 키](create-account-api-key.md)
- 셀프 호스팅 n8n 인스턴스
- LangSmith의 [에이전트](create-an-agent.md). n8n은 에이전트 주소 지정을 지원하지 않으므로 이름으로 에이전트의 환경 중 하나에 추적합니다.

## 추적 설정하기

1. n8n 인스턴스를 호스팅하는 환경에서 나머지 [n8n 구성](https://docs.n8n.io/hosting/configuration/configuration-methods/)과 같은 방식으로 다음 환경 변수를 설정합니다.

    필수 환경 변수:

    - `LANGCHAIN_TRACING_V2`: 추적을 활성화하려면 `true`로 설정합니다.
    - `LANGCHAIN_API_KEY`: LangSmith API 키.

    선택적 환경 변수:

    - `LANGCHAIN_ENDPOINT`: LangSmith API 엔드포인트. 기본값은 `https://api.smith.langchain.com`입니다. 셀프 호스팅 LangSmith, GCP EU(`https://eu.api.smith.langchain.com`), GCP APAC(`https://apac.api.smith.langchain.com`), AWS US(`https://aws.api.smith.langchain.com`)를 사용한다면 설정하세요.
    - `LANGCHAIN_PROJECT`: 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정합니다. 생략하면 트레이스는 `default`라는 에이전트로 전송됩니다.
    - `LANGCHAIN_CALLBACKS_BACKGROUND`: 비동기 트레이스 업로드(기본값)는 `true`로, 동기 업로드는 `false`로 설정합니다. (기본값: `true`)

1. 환경 변수가 적용되도록 n8n 인스턴스를 다시 시작합니다.

## LangSmith에서 트레이스 보기

AI 워크플로를 실행한 뒤 다음과 같이 하세요.

1. [LangSmith](https://smith.langchain.com)를 엽니다.
1. 에이전트를 선택하고 **Tracing**으로 이동해, `LANGCHAIN_PROJECT`에 설정한 `tracer_session_name`에 해당하는 환경을 선택합니다.
1. 워크플로 실행에 해당하는 트레이스를 찾습니다.

## 추가 자료

- [n8n LangSmith 통합 가이드](https://docs.n8n.io/advanced-ai/langchain/langsmith/)
- [n8n Advanced AI 문서](https://docs.n8n.io/advanced-ai/)
