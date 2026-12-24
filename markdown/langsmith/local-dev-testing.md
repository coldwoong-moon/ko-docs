<!-- 원문: https://docs.langchain.com/langsmith/local-dev-testing | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 로컬 개발과 테스트

Agent Server 애플리케이션의 로컬 개발과 프로덕션에 가까운 테스트를 위한 langgraph dev와 langgraph up을 비교합니다.

이 안내에서는 [Agent Server](agent-server.md) 애플리케이션을 로컬에서 개발하고 테스트하는 방법을 설명합니다. [LangGraph CLI](cli.md)는 로컬 개발을 위해 워크플로의 서로 다른 단계에 최적화된 두 가지 명령을 제공합니다.

- [`langgraph dev`](#langgraph-dev): 빠른 반복을 위한 가벼운 개발 서버.
- [`langgraph up`](#langgraph-up): 검증을 위한 프로덕션에 가까운 테스트 환경.

| 기능 | `langgraph dev` | `langgraph up` |
|---------|----------------|----------------|
| **Docker 필요** | 아니요 | 예 |
| **설치** | `pip install langgraph-cli[inmem]` | `pip install langgraph-cli` |
| **주요 사용 사례** | 빠른 개발과 테스트 | 프로덕션에 가까운 검증 |
| **상태 영속성** | 인메모리, 피클링해 로컬 디렉터리에 저장 | PostgreSQL |
| **핫 리로딩** | 예(기본값) | 선택 사항(`--watch` 플래그) |
| **기본 포트** | `2024` | `8123` |
| **자원 사용량** | 가벼움 | 더 무거움(서버, PostgreSQL, Redis용 도커 컨테이너를 별도로 빌드하고 실행) |
| **IDE 디버깅** | 내장 [DAP](https://microsoft.github.io/debug-adapter-protocol/) 지원 | 일반적인 컨테이너 디버깅 |
| **사용자 지정 인증** | 예 | 예(라이선스 키 필요) |

!!! tip

    전체 레퍼런스 정보는 [LangGraph CLI 레퍼런스](cli.md) 페이지를 참고하세요.

## 개발

애플리케이션을 만들 때의 일반적인 워크플로는 다음과 같습니다.

```mermaid
flowchart LR
    A["Develop<br/><code>langgraph dev</code>"] --> B["Test Locally<br/><code>langgraph dev</code>"] --> C["Validate<br/><code>langgraph up</code>"] --> D["Deploy<br/>via UI or API"]

    style A fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    style B fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    style C fill:#FDF3FF,stroke:#7E65AE,stroke-width:2px,color:#504B5F
    style D fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
```

| 단계 | 도구 | 목적 |
|-------|------|---------|
| **로컬에서 개발하고 테스트하기** | [`langgraph dev`](cli.md#dev) | 핫 리로딩으로 그래프를 작성하고 반복 개선 |
| **검증하기** | [`langgraph up`](cli.md#up) | 전체 스택으로 프로덕션에 가까운 동작 테스트 |
| **배포하기** | [`langgraph deploy`](cli.md#deploy) | 확신을 갖고 프로덕션에 배포 |

### 권장 워크플로

1. **일상적인 개발**: 빠른 반복을 위해 `langgraph dev`를 사용합니다.
1. **주기적인 검증**: 주요 변경 사항을 `langgraph up`으로 테스트합니다.
1. **배포 전 확인**: `langgraph up --recreate`를 실행해 새로 빌드합니다.
1. **배포**: [LangSmith UI](deployment-quickstart.md)나 [Control Plane API](https://docs.langchain.com/langsmith/api-ref-control-plane)를 통해 프로덕션으로 푸시합니다.

## `langgraph dev`

[`langgraph dev`](cli.md#dev) 명령은 활발한 개발 중의 속도와 편의를 위해 설계된 가벼운 서버를 환경에서 직접 실행합니다. 주요 기능은 다음과 같습니다.

- **Docker 불필요**: 환경에서 직접 실행됩니다.
- **핫 리로딩**: 코드를 변경하면 자동으로 다시 로드합니다.
- **빠른 시작**: 몇 초 안에 준비됩니다.
- **내장 [Debug Adapter Protocol](https://microsoft.github.io/debug-adapter-protocol/) 지원**: IDE 디버거를 서버에 연결해 줄 단위 중단점과 디버깅을 사용합니다.
- **로컬 저장소**: 상태가 로컬 디렉터리에 저장됩니다.

!!! note

    `dev` 서버는 프로덕션과 같은 통합 테스트 스위트로 테스트되므로, 최소한의 자원만 사용하면서도 개발 중의 동작이 프로덕션과 같습니다.

??? note "langgraph dev 시작하기"

    시작하기 전에 다음이 준비되어 있는지 확인하세요.

    - [LangSmith](https://smith.langchain.com/settings)의 API 키(무료 가입).
    - Python은 [uv](https://docs.astral.sh/uv/getting-started/installation/), TypeScript는 [npx](https://docs.npmjs.com/cli/commands/npx).

    1. **LangGraph 앱 만들기**

        [`new-langgraph-project-python` 템플릿](https://github.com/langchain-ai/new-langgraph-project)이나 [`new-langgraph-project-js` 템플릿](https://github.com/langchain-ai/new-langgraphjs-project)으로 새 앱을 만듭니다. 이 템플릿은 직접 작성한 로직으로 확장할 수 있는 단일 노드 애플리케이션을 보여 줍니다.

        === "Python server"

            ```shell
            uvx --from langgraph-cli@latest langgraph new path/to/your/app --template new-langgraph-project-python
            ```

        !!! tip

            **추가 템플릿**<br></br>
            템플릿을 지정하지 않고 [`langgraph new`](cli.md)를 사용하면 사용할 수 있는 템플릿 목록에서 선택할 수 있는 대화형 메뉴가 표시됩니다.

    2. **의존성 설치하기**

        === "Python server"

            ```shell
            cd path/to/your/app
            uv sync --dev -U
            ```

    3. **Agent Server 실행하기**

        === "Python server"

            ```shell
            uv run langgraph dev
            ```

        샘플 출력은 다음과 같습니다.

        ```
        >    Ready!
        >
        >    - API: [http://localhost:2024](http://localhost:2024/)
        >
        >    - Docs: http://localhost:2024/docs
        >
        >    - Studio Web UI: https://smith.langchain.com/studio/?baseUrl=http://127.0.0.1:2024
        ```

    4. **API 테스트하기**

        === "Python SDK (async)"

            1. LangGraph Python SDK를 설치합니다.

                ```shell
                pip install langgraph-sdk
                ```

            2. 어시스턴트에 메시지를 보냅니다(스레드 없는 실행).

                ```python
                from langgraph_sdk import get_client
                import asyncio

                client = get_client(url="http://localhost:2024")

                async def main():
                    async for chunk in client.runs.stream(
                        None,  # Threadless run
                        "agent", # Name of assistant. Defined in langgraph.json.
                        input={
                        "messages": [{
                            "role": "human",
                            "content": "What is LangGraph?",
                            }],
                        },
                    ):
                        print(f"Receiving new event of type: {chunk.event}...")
                        print(chunk.data)
                        print("\n\n")

                asyncio.run(main())
                ```

        === "Python SDK (sync)"

            1. LangGraph Python SDK를 설치합니다.

                ```shell
                pip install langgraph-sdk
                ```

            2. 어시스턴트에 메시지를 보냅니다(스레드 없는 실행).

                ```python
                from langgraph_sdk import get_sync_client

                client = get_sync_client(url="http://localhost:2024")

                for chunk in client.runs.stream(
                    None,  # Threadless run
                    "agent", # Name of assistant. Defined in langgraph.json.
                    input={
                        "messages": [{
                            "role": "human",
                            "content": "What is LangGraph?",
                        }],
                    },
                    stream_mode="messages-tuple",
                ):
                    print(f"Receiving new event of type: {chunk.event}...")
                    print(chunk.data)
                    print("\n\n")
                ```

        === "Rest API"

            ```bash
            curl -s --request POST \
                --url "http://localhost:2024/runs/stream" \
                --header 'Content-Type: application/json' \
                --data "{
                    \"assistant_id\": \"agent\",
                    \"input\": {
                        \"messages\": [
                            {
                                \"role\": \"human\",
                                \"content\": \"What is LangGraph?\"
                            }
                        ]
                    },
                    \"stream_mode\": \"messages-tuple\"
                }"
            ```

### 사용 사례

다음과 같은 경우 `langgraph dev`를 기본 개발 도구로 사용합니다.

- **일상적인 기능 개발**: 코드를 변경하면 서버가 자동으로 다시 로드됩니다. 컨테이너를 다시 빌드하지 않고 바로 테스트할 수 있어 빠른 반복 주기에 적합합니다.
- **빠른 프로토타이핑과 실험**: Docker 설정 부담 없이 몇 초 만에 서버를 띄워 아이디어를 테스트합니다.
- **Docker가 없는 환경**: Docker를 사용할 수 없는 CI/CD 파이프라인이나 가벼운 VM에서 다음과 같이 사용합니다.

    ```bash
    langgraph dev --no-browser
    ```

- **디버거 연결**: `--debug-port`를 사용해 IDE 디버거를 연결하고 개발 중에 단계별 디버깅을 수행합니다.

## `langgraph up`

[`langgraph up`](cli.md#up) 명령은 프로덕션 인프라를 그대로 반영한 Docker 기반 전체 스택을 오케스트레이션해, 프로덕션 전에 배포 문제를 발견하는 데 도움을 줍니다. 주요 기능은 다음과 같습니다.

- **빌드와 의존성 확인**: 빌드 과정과 의존성을 테스트합니다.
- **격리된 네트워킹**: 실제와 비슷한 컨테이너 네트워킹.
- **프로덕션 검증**: 배포 준비 상태를 확인합니다.

??? note "langgraph up 시작하기"

    ```bash
    # Ensure Docker is running
    docker ps

    # Start production-like stack
    langgraph up
    ```

    서버가 `http://localhost:8123`에서 전체 영속 저장소와 함께 시작됩니다.

### 사용 사례

다음과 같은 검증과 프로덕션 준비 상태 테스트에 `langgraph up`을 사용합니다.

- **배포 전 검증**: 프로덕션에 배포하기 전에 새 빌드로 최종 확인을 실행해 의존성이 모두 올바르게 지정되었는지 확인할 수 있습니다.

    ```bash
    langgraph up --recreate
    ```

    이렇게 하면 컨테이너의 의존성 해석과 관련된 문제와 그 밖의 빌드 과정 문제를 발견할 수 있습니다.

- **주요 기능 검증**: 중요한 변경을 구현한 뒤에는 주기적으로 전체 프로덕션 스택에서 테스트해 컨테이너화된 환경에서 모든 것이 동작하는지 확인합니다.
- **Docker 문제 해결**: 컨테이너 관련 문제, 네트워킹 문제, 프로덕션에서만 나타나는 환경 변수 설정을 디버깅할 때 사용합니다.

## 배포 전 점검 목록

애플리케이션을 배포하기 전에 `langgraph up`으로 다음을 확인합니다.

- 모든 [의존성](setup-app-requirements-txt.md)이 컨테이너에 올바르게 설치됩니다.
- 애플리케이션이 오류 없이 시작됩니다.
- 그래프가 성공적으로 실행됩니다.
- 모든 [환경 변수](https://docs.langchain.com/langsmith/env-var-cloud)가 올바르게 동작합니다.
- [인증/인가](cli.md#adding-custom-authentication)가 예상대로 동작합니다.

## 의존성 설정

`langgraph dev`와 `langgraph up`은 모두 [설정 파일](application-structure.md#configuration-file)에서 애플리케이션의 [의존성](application-structure.md#dependencies)을 읽지만 서로 다른 환경에서 실행됩니다.

- **`langgraph dev`**는 Docker 없이 로컬 환경(Python 또는 Node.js)에서 코드를 직접 실행합니다.
- **`langgraph up`**은 Docker 컨테이너를 빌드하고 그 격리된 컨테이너 안에서 코드를 실행합니다.

의존성을 올바르게 설정하면 두 명령이 모두 올바르게 동작하고, 로컬에서 테스트하는 것과 프로덕션에 배포되는 것이 일치합니다.

### `langgraph.json` 파일

`dependencies` 필드는 애플리케이션 코드를 **어디에서** 찾을지 [CLI](cli.md)에 알려 줍니다. `dependencies` 필드는 다음을 가리킬 수 있습니다.

- **패키지 설정이 있는 디렉터리**(`pyproject.toml`, `setup.py`, `requirements.txt`, `package.json`이 있는 디렉터리)
- **특정 하위 디렉터리**: `"dependencies": ["./my_agent"]`
- **특정 패키지**: `"dependencies": ["my-package==1.0.0"]`(Python) 또는 `"dependencies": ["my-package@1.0.0"]`(JavaScript)

=== "Python"

    ```json
    {
      "dependencies": ["."],
      "graphs": {
        "my_agent": "./my_agent/agent.py:graph"
      },
      "env": "./.env"
    }
    ```

### 패키지 의존성 파일

다음 파일은 애플리케이션에 **어떤** 패키지가 필요한지 정의합니다.

=== "Python"

    **pyproject.toml 예제:**

    ```toml
    [project]
    name = "my-agent"
    version = "0.1.0"
    dependencies = [
        "langchain-openai",
        "langchain-anthropic",
        "langgraph",
    ]
    ```

    **requirements.txt 예제:**

    ```
    langchain-openai
    langchain-anthropic
    langgraph
    ```

### 의존성 해석 과정

[`langgraph up`](cli.md#up)을 실행하면 CLI는 다음 단계에 따라 애플리케이션의 의존성을 설치합니다.

1. [`langgraph.json`](application-structure.md#configuration-file)이 애플리케이션 코드를 **어디에서** 찾을지 CLI에 알려 줍니다. `dependencies: ["."]` 필드는 현재 디렉터리를 가리킵니다.
1. **패키지 설정 찾기**: CLI가 해당 디렉터리에서 패키지 설정 파일([`pyproject.toml`](setup-pyproject.md), [`requirements.txt`](setup-app-requirements-txt.md), [`package.json`](https://docs.langchain.com/langsmith/setup-javascript))을 찾습니다.
1. **의존성 목록 읽기**: CLI가 설정 파일에서 패키지 목록을 읽습니다.
1. **패키지 설치하기**: CLI가 언어에 맞는 패키지 관리자(Python은 `uv` 또는 `pip`, JavaScript는 `npm`)로 모든 패키지를 설치합니다.

이처럼 파일을 둘로 나누면 역할이 분리됩니다. `langgraph.json`은 애플리케이션의 구조와 위치를 담당하고, 패키지 설정 파일은 언어별 패키지 의존성을 담당합니다.

설치 프로그램에 대한 자세한 내용은 [CLI 설정 파일](cli.md#configuration-file)을 참고하세요.

### 문제 해결

의존성 설치에 문제가 있으면 `pip`로 전환해 보세요.

```json
{
  "dependencies": ["."],
  "pip_installer": "pip"
}
```

그런 다음 다시 빌드합니다.

```bash
langgraph up --recreate
```

## 로컬 Docker 설정 디버깅하기

로컬 컴퓨터에서 `langgraph up`이 실패하더라도 프로덕션 배포는 성공할 수 있습니다. 프로덕션은 관리형 인프라를 사용하는 반면 `langgraph up`은 전체 스택을 컴퓨터에서 로컬로 실행하기 때문입니다.

다음은 프로덕션에 영향을 주지 않는 일반적인 로컬 환경 문제입니다.

### Docker 설정 문제

`langgraph up`을 사용하려면 로컬에 Docker가 필요합니다.

```bash
# Check if Docker is running
docker ps
```

[Cloud 배포](https://docs.langchain.com/langsmith/cloud)는 로컬 Docker를 사용하지 않습니다.

**해결 방법**: Docker를 설치하거나, 로컬 테스트에 `langgraph dev`를 사용합니다.

### 포트 충돌

`langgraph up`은 이미 사용 중일 수 있는 포트 `8123`, `5432`, `6379`를 사용합니다.

```bash
# Check for conflicts
lsof -i :8123  # API server
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
```

**해결 방법**: 충돌하는 서비스를 중지하거나 [`--port`](cli.md#dev) 플래그를 사용합니다.

### 자원 제약

`langgraph up`은 다음 때문에 더 많은 RAM과 디스크가 필요합니다.

- PostgreSQL 컨테이너
- Redis 컨테이너
- API 서버 컨테이너

**해결 방법**: 자원을 확보하거나 `langgraph dev`를 사용합니다.

### 네트워크 설정

VPN 연결, 방화벽 규칙, 회사 프록시 설정이 로컬 Docker 네트워킹에 영향을 줄 수 있습니다.

**해결 방법**: `langgraph dev`로 테스트하거나, VPN/방화벽을 일시적으로 비활성화해 문제를 격리합니다.

## 다음 단계

이제 LangGraph 앱이 로컬에서 실행되므로 배포할 준비가 되었습니다.

**LangSmith의 호스팅 옵션을 선택합니다.**

- [**Cloud**](https://docs.langchain.com/langsmith/cloud): 가장 빠른 설정, 완전 관리형(권장).
- [**셀프 호스팅**](https://docs.langchain.com/langsmith/self-hosted): 자체 인프라에서 완전한 제어.

자세한 내용은 [플랫폼 설정 비교](platform-setup.md)를 참고하세요.

**그런 다음 앱을 배포합니다.**

- [Cloud에 배포하기 빠른 시작](deployment-quickstart.md): 빠른 설정 안내.
- [전체 Cloud 설정 안내](deploy-to-cloud.md): 포괄적인 배포 문서.

**기능을 살펴봅니다.**

- **[Studio](studio.md)**: Studio UI로 애플리케이션을 시각화하고, 상호작용하고, 디버깅합니다. [Studio 빠른 시작](quick-start-studio.md)을 사용해 보세요.
- **API 레퍼런스**: [LangSmith Agent Server API](https://docs.langchain.com/langsmith/server-api-ref), [Python SDK](https://docs.langchain.com/langsmith/langgraph-python-sdk), [JS/TS SDK](https://docs.langchain.com/langsmith/langgraph-js-ts-sdk)

## 관련 자료

- [CLI 레퍼런스](cli.md): 모든 CLI 명령의 자세한 문서
- [애플리케이션 구조](application-structure.md): LangGraph 애플리케이션을 구성하는 방법
- [문제 해결](troubleshooting-studio.md): 일반적인 문제와 해결 방법
- [pyproject.toml로 설정하기](setup-pyproject.md): Python 의존성 설정
- [requirements.txt로 설정하기](setup-app-requirements-txt.md): 의존성을 설정하는 다른 방법
