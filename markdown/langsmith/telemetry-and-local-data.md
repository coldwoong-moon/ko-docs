<!-- 원문: https://docs.langchain.com/langsmith/telemetry-and-local-data | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 텔레메트리와 로컬 데이터

LangGraph CLI, Agent Server, Studio가 무엇을 수집하는지, Agent Server가 데이터를 로컬 어디에 저장하는지, CLI 분석과 추적을 비활성화하는 방법을 알아봅니다.

이 문서에서는 인메모리 서버(`langgraph dev`)와 로컬 Docker 서버(`langgraph up`) 모두에 대해 LangGraph CLI와 Agent Server에서 데이터가 어떻게 처리되는지 설명합니다. 호스팅된 Studio 프런트엔드와 상호작용할 때 어떤 데이터가 추적되는지도 설명합니다.

## CLI

LangGraph **CLI**는 LangGraph 애플리케이션을 빌드하고 실행하는 명령줄 인터페이스입니다. 자세한 내용은 [CLI 안내](cli.md)를 참고하세요.

기본적으로 대부분의 CLI 명령은 호출될 때 분석 이벤트를 하나 기록합니다. 이는 CLI 사용 경험 개선의 우선순위를 더 잘 정하는 데 도움이 됩니다. 각 텔레메트리 이벤트에는 호출한 프로세스의 OS, OS 버전, Python 버전, CLI 버전, 명령 이름(`dev`, `up`, `run` 등), 명령에 플래그가 전달되었는지를 나타내는 불리언이 들어 있습니다. 자세한 내용은 [전체 분석 로직](https://github.com/langchain-ai/langgraph/blob/main/libs/cli/langgraph_cli/analytics.py)을 참고하세요.

`LANGGRAPH_CLI_NO_ANALYTICS=1`을 설정하면 모든 CLI 텔레메트리를 비활성화할 수 있습니다.

<a id="in-memory-docker"></a>

## Agent Server

[Agent Server](agent-server.md)는 애플리케이션 상태의 체크포인트, 장기 메모리, 스레드 메타데이터, 어시스턴트와 이와 비슷한 리소스를 로컬 파일 시스템이나 데이터베이스에 영속화하는 데 의존하는 지속성 있는 실행 런타임을 제공합니다. 저장 위치를 의도적으로 사용자 지정하지 않았다면 이 정보는 로컬 디스크(`langgraph dev`의 경우) 또는 PostgreSQL 데이터베이스(`langgraph up`과 모든 배포의 경우)에 기록됩니다.

### LangSmith 추적

Agent Server를 (인메모리로든 Docker에서든) 실행할 때, 더 빠르게 디버그하고 프로덕션에서 그래프 상태와 LLM 프롬프트를 관측할 수 있도록 LangSmith 추적이 활성화될 수 있습니다. 서버의 런타임 환경에 `LANGSMITH_TRACING=false`를 설정하면 언제든지 추적을 비활성화할 수 있습니다.

!!! note

    더 세밀하게 제어하려면 [조건부 추적](conditional-tracing.md)을 사용해 클라이언트 요구 사항이나 데이터 민감도 같은 런타임 조건에 따라 추적을 선택적으로 활성화하거나 비활성화할 수 있습니다.

<a id="langgraph-dev"></a>

### 인메모리 개발 서버

`langgraph dev`는 빠른 개발과 테스트를 위해 설계된 [인메모리 개발 서버](local-dev-testing.md)를 단일 Python 프로세스로 실행합니다. 모든 체크포인팅과 메모리 데이터는 현재 작업 디렉터리의 `.langgraph_api` 디렉터리 안에 디스크로 저장됩니다. [CLI](#cli) 절에서 설명한 텔레메트리 데이터를 제외하면, 추적을 활성화했거나 그래프 코드가 명시적으로 외부 서비스에 접속하지 않는 한 데이터가 컴퓨터를 벗어나지 않습니다.

<a id="langgraph-up"></a>

### 독립 실행형 서버

`langgraph up`은 로컬 패키지를 Docker 이미지로 빌드하고, API 서버, PostgreSQL 컨테이너, Redis 컨테이너의 세 컨테이너로 이루어진 [데이터 플레인](https://docs.langchain.com/langsmith/self-hosted)으로 서버를 실행합니다. 모든 영속 데이터(체크포인트, 어시스턴트 등)는 PostgreSQL 데이터베이스에 저장됩니다. Redis는 이벤트를 실시간으로 스트리밍하기 위한 pubsub 연결로 사용됩니다. 유효한 `LANGGRAPH_AES_KEY` 환경 변수를 설정하면 데이터베이스에 저장하기 전에 모든 체크포인트를 암호화할 수 있습니다. `langgraph.json`에서 체크포인트와 스레드 간 메모리의 [TTL](configure-ttl.md)을 지정해 데이터가 저장되는 기간을 제어할 수도 있습니다. 영속화된 모든 스레드, 메모리, 기타 데이터는 관련 API 엔드포인트를 통해 삭제할 수 있습니다.

서버에 유효한 라이선스가 있는지 확인하고 실행된 실행(run)과 태스크의 수를 추적하기 위해 추가 API 호출이 이루어집니다. API 서버는 제공된 라이선스 키(또는 API 키)를 주기적으로 검증합니다.

[추적](#langsmith-tracing)을 비활성화했다면 그래프 코드가 명시적으로 외부 서비스에 접속하지 않는 한 사용자 데이터가 외부에 영속화되지 않습니다.

## Studio

[Studio](studio.md)는 Agent Server와 상호작용하는 그래픽 인터페이스입니다. 어떤 비공개 데이터도 영속화하지 않습니다(서버로 보내는 데이터는 LangSmith로 전송되지 않습니다). Studio 인터페이스는 [smith.langchain.com](https://smith.langchain.com)에서 제공되지만 브라우저에서 실행되고 로컬 Agent Server에 직접 연결되므로 LangSmith로 데이터를 보낼 필요가 없습니다.

로그인한 경우 LangSmith는 디버그 사용자 경험을 개선하기 위해 일부 사용 분석 정보를 수집합니다. 다음이 포함됩니다.

* 페이지 방문과 탐색 패턴
* 사용자 동작(버튼 클릭)
* 브라우저 유형과 버전
* 화면 해상도와 뷰포트 크기

중요한 점은 애플리케이션 데이터나 코드(또는 기타 민감한 구성 세부 정보)는 수집되지 않는다는 것입니다. 이 모든 것은 Agent Server의 영속성 계층에 저장됩니다. Studio를 익명으로 사용할 때는 계정을 만들 필요가 없으며 사용 분석 정보도 수집되지 않습니다.

## 빠른 참조

요약하면, CLI 분석을 끄고 추적을 비활성화해 서버 측 텔레메트리를 거부할 수 있습니다.

| 변수 | 목적 | 기본값 |
| ------------------------------ | ------------------------- | -------------------------------- |
| `LANGGRAPH_CLI_NO_ANALYTICS=1` | CLI 분석 비활성화 | 분석 활성화됨 |
| `LANGSMITH_API_KEY` | LangSmith 추적 활성화 | 추적 비활성화됨 |
| `LANGSMITH_TRACING=false` | LangSmith 추적 비활성화 | 환경에 따라 다름 |
