<!-- 원문: https://docs.langchain.com/langsmith/cli | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangGraph CLI

**LangGraph CLI**는 [Agent Server](agent-server.md)를 로컬에서 빌드하고 실행하는 명령줄 도구입니다. 이렇게 만든 서버는 실행, 스레드, 어시스턴트 등의 모든 API 엔드포인트를 노출하며, 체크포인트와 저장을 위한 관리형 데이터베이스 같은 지원 서비스를 포함합니다.

## 설치

1. Docker가 설치되어 있는지 확인합니다(예: `docker --version`).
1. CLI를 설치합니다.

    === "[Python (pip)]"

        ```bash
        pip install langgraph-cli
        ```

1. 설치를 확인합니다.

    === "[Python (pip)]"

        ```bash
        langgraph --help
        ```

### 빠른 명령

| 명령 | 하는 일 |
| --- | --- |
| [`langgraph dev`](#dev) | 가벼운 로컬 개발 서버를 시작합니다(Docker 불필요). 빠른 테스트에 이상적입니다. |
| [`langgraph build`](#build) | 배포용 Agent Server Docker 이미지를 빌드합니다. |
| [`langgraph deploy`](#deploy) | LangGraph 이미지를 한 번에 빌드해 LangSmith Agent Server에 직접 배포합니다. |
| [`langgraph dockerfile`](#dockerfile) | 사용자 지정 빌드를 위해 설정에서 파생된 Dockerfile을 생성합니다. |
| [`langgraph up`](#up) | Agent Server를 로컬 Docker에서 시작합니다. Docker가 실행 중이어야 하며, 로컬 개발에는 LangSmith API 키가, 프로덕션에는 라이선스가 필요합니다. |

JS의 경우 `npx @langchain/langgraph-cli <command>`를 사용합니다(전역으로 설치했다면 `langgraphjs`).

## 설정 파일

유효한 애플리케이션을 빌드하고 실행하려면 LangGraph CLI에 이 [스키마](https://raw.githubusercontent.com/langchain-ai/langgraph/refs/heads/main/libs/cli/schemas/schema.json)를 따르는 JSON 설정 파일이 필요합니다. 이 파일에는 다음 프로퍼티가 있습니다.

!!! note

    LangGraph CLI는 기본적으로 현재 디렉터리의 <strong>langgraph.json</strong>이라는 설정 파일을 사용합니다.

=== "Python"

    | 키 | 설명 |
    | ------------------------------------------------------------ | --- |
    | `dependencies`     | [`source`](#configuration-file)를 설정하지 않았다면 **필수**. Agent Server의 의존성 배열. 의존성은 다음 중 하나일 수 있습니다. <ul><li>마침표 하나(`"."`). 로컬 Python 패키지를 찾습니다.</li><li>`pyproject.toml`, `setup.py` 또는 `requirements.txt`가 있는 디렉터리 경로.<br></br>예를 들어 `requirements.txt`가 프로젝트 디렉터리의 루트에 있으면 `"./"`를 지정합니다. `local_package`라는 하위 디렉터리에 있으면 `"./local_package"`를 지정합니다. `"requirements.txt"` 문자열 자체는 지정하지 마세요.</li><li>Python 패키지 이름.</li></ul>|
    | `graphs`           | **필수**. 그래프 ID에서 컴파일된 그래프 또는 그래프를 만드는 함수가 정의된 경로로의 매핑. 예: <ul><li>`./your_package/your_file.py:variable`. 여기서 `variable`은 `langgraph.graph.state.CompiledStateGraph`의 인스턴스입니다.</li><li>`./your_package/your_file.py:make_graph`. 여기서 `make_graph`는 설정 딕셔너리(`langchain_core.runnables.RunnableConfig`)를 받아 `langgraph.graph.state.StateGraph` 또는 `langgraph.graph.state.CompiledStateGraph`의 인스턴스를 반환하는 함수입니다. 자세한 내용은 [런타임에 그래프를 다시 빌드하는 방법](graph-rebuild.md)을 참고하세요.</li></ul> |
    | `auth`             | *(v0.0.11에 추가)* 인증과 인가 설정. 다음을 포함합니다. <ul><li>`path`(필수): 인증 핸들러의 경로(예: `./your_package/auth.py:auth`). 여기서 `auth`는 `langgraph_sdk.Auth`의 인스턴스입니다. [인증 안내](auth.md)를 참고하세요.</li><li>`disable_studio_auth`(선택 사항): `true`이면 Studio가 LangSmith 인증을 대체 수단으로 사용할 수 없습니다. 기본값은 `false`입니다.</li><li>`allow_langsmith_api_keys`(선택 사항, Agent Server v0.14.0rc2+): `true`이면 사용자 지정 인증과 함께 LangSmith API 키 인증을 실행합니다. `Authorization` 헤더가 있는 요청은 사용자 지정 인증으로 가고, 나머지는 모두 LangSmith(`x-api-key`)로 갑니다. 사용자 지정 `@auth.on` 핸들러는 여전히 실행됩니다. 기본값은 `false`입니다.</li><li>`openapi`(선택 사항): OpenAPI에 문서화할 보안 스킴. [OpenAPI 보안](openapi-security.md)을 참고하세요.</li></ul> |
    | `priority`         | *(v0.18.0에 추가)* 실행 우선순위 설정. 다음을 포함합니다. <ul><li>`path`(필수): `Priority` 인스턴스의 경로(예: `./priority.py:priority`). 여기서 `priority`는 `langgraph_sdk.Priority`의 인스턴스입니다. `langgraph-cli>=0.4.38`이 필요합니다.</li></ul> [실행 우선순위 지정하기](run-priority.md)를 참고하세요. |
    | `base_image`       | 선택 사항. Agent Server에 사용할 기본 이미지. 기본값은 `langchain/langgraph-api` 또는 `langchain/langgraphjs-api`입니다. `"langchain/langgraph-server:0.2"`처럼 빌드를 langgraph API의 특정 버전에 고정할 때 사용합니다. 자세한 내용은 https://hub.docker.com/r/langchain/langgraph-server/tags 를 참고하세요. (`langgraph-cli==0.2.8`에 추가) |
    | `image_distro`     | 선택 사항. 기본 이미지의 Linux 배포판. `"debian"`, `"wolfi"`, `"bookworm"`, `"bullseye"` 중 하나여야 합니다. 생략하면 기본값은 `"debian"`입니다. `langgraph-cli>=0.2.11`에서 사용할 수 있습니다.|
    | `env`              | `.env` 파일의 경로 또는 환경 변수에서 그 값으로의 매핑. |
    | `store`            | BaseStore에 시맨틱 검색 및/또는 TTL(time-to-live)을 추가하기 위한 설정. 다음 필드를 포함합니다. <ul><li>`index`(선택 사항): 시맨틱 검색 인덱싱 설정으로, `embed`, `dims` 필드와 선택적 `fields` 필드가 있습니다.</li><li>`ttl`(선택 사항): 항목 만료 설정. 다음 선택적 필드가 있는 객체입니다. `refresh_on_read`(불리언, 기본값 `true`), `default_ttl`(float, **분** 단위 수명. 새로 만든 항목에만 적용되고 기존 항목은 변경되지 않으며 기본적으로 만료되지 않음), `sweep_interval_minutes`(정수, 만료된 항목을 확인하는 주기. 기본적으로 스윕하지 않음).</li></ul> |
    | `ui`               | 선택 사항. 에이전트가 내보내는 UI 컴포넌트의 이름 있는 정의. 각각 JS/TS 파일을 가리킵니다. (`langgraph-cli==0.1.84`에 추가) |
    | `python_version`   | `3.11`, `3.12` 또는 `3.13`. 기본값은 `3.11`입니다. |
    | `node_version`     | LangGraph.js를 사용하려면 `node_version: 20`을 지정합니다. |
    | `pip_config_file`  | `pip` 설정 파일의 경로. |
    | `pip_installer` | *(v0.3에 추가)* 선택 사항. `dependencies` 기반 설치 경로에서 사용할 Python 패키지 설치 프로그램 선택자. `"auto"`, `"pip"`, `"uv"`로 설정할 수 있습니다. 버전 0.3부터 기본 전략은 `uv pip`를 실행하는 것으로, 그대로 교체해 쓸 수 있으면서 일반적으로 더 빠르게 빌드합니다. 드물게 `uv`가 의존성 그래프나 `pyproject.toml` 구조를 처리하지 못하는 경우 여기에 `"pip"`를 지정해 이전 동작으로 되돌립니다. 이 필드는 빌드가 `uv.lock` 파일을 사용할지 여부를 제어하지 않습니다. 잠금 파일로 설치하려면 [`source`](#configuration-file)를 사용하세요. |
    | `source` | *(`langgraph-cli>=0.4.20`에 추가)* 선택 사항. `dependencies` 대신 [uv](https://docs.astral.sh/uv/) 프로젝트 또는 워크스페이스 잠금 파일에서 Python 의존성을 설치합니다. 객체 필드는 다음과 같습니다. <ul><li>`kind`(필수): `"uv"`여야 합니다.</li><li>`root`(선택 사항): `pyproject.toml`과 `uv.lock`이 있는 디렉터리의 경로. 기본값은 `"."`(`langgraph.json` 옆)입니다. `langgraph.json`이 워크스페이스 멤버 안에 있으면 `"../.."` 같은 상대 경로를 사용합니다.</li><li>`package`(선택 사항): `root`가 uv 워크스페이스이고 대상이 모호할 때 배포할 워크스페이스 멤버 패키지 이름.</li></ul> `python_version`이 필요합니다. `dependencies`와 함께 사용할 수 없으므로 `source`를 설정하면 `dependencies`를 생략하세요. 빌드는 잠금 파일에서 `uv export --frozen`을 실행한 다음 내보낸 요구 사항을 설치합니다. 프로젝트가 이미 uv로 의존성을 관리한다면 Cloud 설치와 로컬 설치가 같은 고정 버전을 사용하도록 이 방법을 권장합니다. |
    | `keep_pkg_tools` | *(v0.3.4에 추가)* 선택 사항. 최종 이미지에 Python 패키징 도구(`pip`, `setuptools`, `wheel`)를 유지할지 제어합니다. 허용되는 값은 다음과 같습니다. <ul><li><code>true</code> : 세 도구를 모두 유지합니다(제거 건너뛰기).</li><li><code>false</code> / 생략 : 세 도구를 모두 제거합니다(기본 동작).</li><li><code>list[str]</code> : <strong>유지할</strong> 도구의 이름. 각 값은 "pip", "setuptools", "wheel" 중 하나여야 합니다.</li></ul>. 기본적으로 세 도구가 모두 제거됩니다. |
    | `dockerfile_lines` | 부모 이미지에서 가져온 뒤 Dockerfile에 추가할 줄의 배열. |
    | `checkpointer`   | 체크포인터 설정. 다음을 지원합니다. <ul><li>`backend`(선택 사항): `"default"`, `"mongo"` 또는 `"custom"`. 기본값은 `"default"`(PostgreSQL)입니다. [체크포인터 백엔드 설정하기](configure-checkpointer.md)를 참고하세요.</li><li>`path`(선택 사항): 사용자 지정 체크포인터 팩토리의 경로(`backend`가 `"custom"`일 때). [사용자 지정 체크포인터](custom-checkpointer.md)를 참고하세요.</li><li>`ttl`(선택 사항): 체크포인트 만료를 제어하는 `strategy`, `sweep_interval_minutes`, `default_ttl`, `sweep_limit`(Agent Server v0.8+)가 있는 객체.</li><li>`serde`(선택 사항, Agent Server v0.5+): 역직렬화 동작을 조정하는 `allowed_json_modules`와 `pickle_fallback`이 있는 객체.</li></ul> |
    | `http`            | 다음 필드가 있는 HTTP 서버 설정: <ul><li>`app`: 사용자 지정 Starlette/FastAPI 앱의 경로(예: `"./src/agent/webapp.py:app"`). [사용자 지정 라우트 안내](custom-routes.md)를 참고하세요.</li><li>`cors`: `allow_origins`, `allow_methods`, `allow_headers`, `allow_credentials`, `allow_origin_regex`, `expose_headers`, `max_age` 같은 필드가 있는 CORS 설정.</li><li>`configurable_headers`: `includes` / `excludes` 패턴으로 configurable 값으로 노출할 요청 헤더를 정의합니다.</li><li>`logging_headers`: 민감한 헤더를 로그에서 제외하기 위한 것으로 `configurable_headers`와 같은 구조입니다.</li><li>`middleware_order`: 사용자 지정 미들웨어와 인증이 상호작용하는 방식을 선택합니다. `auth_first`는 사용자 지정 미들웨어보다 인증 훅을 먼저 실행하고, `middleware_first`(기본값)는 미들웨어를 먼저 실행합니다.</li><li>`enable_custom_route_auth`: `app`으로 추가한 라우트에 인증 검사를 적용합니다.</li><li>내장 엔드포인트 그룹을 선택적으로 끄는 라우트 비활성화 플래그:<ul><li>`disable_meta`: `/`(루트), `/info`, `/metrics`, `/docs`, `/openapi.json` 시스템 라우트를 비활성화합니다. `/ok` 상태 확인은 계속 사용할 수 있습니다.</li><li>`disable_assistants`: 모든 `/assistants/*` 라우트를 비활성화합니다.</li><li>`disable_runs`: 모든 `/runs/*` 라우트를 비활성화합니다.</li><li>`disable_threads`: 모든 `/threads/*` 라우트를 비활성화합니다.</li><li>`disable_store`: 모든 `/store/*` 라우트를 비활성화합니다.</li><li>`disable_ui`: 모든 `/ui/*` 라우트를 비활성화합니다.</li><li>`disable_mcp`: `/mcp` 엔드포인트를 비활성화합니다. [MCP 비활성화하기](server-mcp.md#disable-mcp)를 참고하세요.</li><li>`disable_a2a`: `/a2a/*` 엔드포인트를 비활성화합니다. [A2A 비활성화하기](https://docs.langchain.com/langsmith/server-a2a#disable-a2a)를 참고하세요.</li><li>`disable_webhooks`: 실행 완료 시의 웹훅 전달을 비활성화합니다(라우트 토글이 아님). [웹훅 비활성화하기](use-webhooks.md#disable-webhooks)를 참고하세요.</li></ul></li><li>`mount_prefix`: 마운트된 라우트의 접두사(예: "/my-deployment/api").</li></ul> |
    | `webhooks`        | *(v0.5.36에 추가)* 아웃바운드 웹훅 전달 설정. 다음을 포함합니다. <ul><li>`env_prefix`: 헤더 템플릿에서 참조하는 환경 변수에 필요한 접두사(기본값은 `LG_WEBHOOK_`).</li><li>`headers`: 웹훅 요청에 포함할 정적 헤더. 값에는 `${{ env.VAR }}` 같은 템플릿을 넣을 수 있습니다.</li><li>`url`: `allowed_domains`, `allowed_ports`, `require_https`, `disable_loopback`, `max_url_length`가 있는 URL 검증 정책.</li></ul> |
    | `api_version`     | *(v0.3.7에 추가)* 사용할 Agent Server의 시맨틱 버전. 특정 패치에 고정하려면 정확한 버전(예: `"0.18.1"`)을, 가장 새로운 `0.18.x` 릴리스를 유지하려면 호환 릴리스 범위(예: `"~=0.18.0"`)를, 더 새로운 안정 마이너 버전으로도 이동하려면 안정 유동 범위(예: `">~=0.18.0"`)를 설정합니다. [API 버전 고정하기](#pinning-api-version)를 참고하세요. 기본값은 최신 버전입니다. 각 릴리스의 자세한 내용은 서버 [변경 이력](https://docs.langchain.com/langsmith/agent-server-changelog)을 확인하세요. |

### 예제

=== "Python"

    #### 기본 설정

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      }
    }
    ```

    #### uv 잠금 파일에서 설치하기

    프로젝트에 이미 `uv.lock`이 있으면 이미지 빌드가 잠긴 버전을 설치하도록 `source.kind`를 `"uv"`로 설정합니다. 이 모드에서는 `dependencies`를 생략하세요. CLI가 `uv export --frozen`으로 요구 사항을 내보내 이미지에 설치합니다.

    **단일 패키지 프로젝트**(`langgraph.json` 옆에 `pyproject.toml`과 `uv.lock`이 있음):

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "python_version": "3.12",
      "graphs": {
        "chat": "./src/agent/graph.py:graph"
      },
      "source": {
        "kind": "uv"
      }
    }
    ```

    **uv 워크스페이스**(`langgraph.json`은 멤버 안에, 잠금 파일은 워크스페이스 루트에 있음):

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "python_version": "3.12",
      "graphs": {
        "chat": "./src/agent/graph.py:graph"
      },
      "source": {
        "kind": "uv",
        "root": "../..",
        "package": "agent"
      }
    }
    ```

    `source`가 없으면 `"dependencies": ["."]` 빌드는 이미지 빌드 시점에 `pyproject.toml`에서 패키지를 다시 해석하며 `uv.lock`을 사용하지 않습니다. 잠금 파일의 재현성이 중요하다면 `pyproject.toml`에 버전을 고정하거나 `source.kind: "uv"`를 사용하세요.

    #### Wolfi 기본 이미지 사용하기

    `image_distro` 필드로 기본 이미지의 Linux 배포판을 지정할 수 있습니다. 유효한 옵션은 `debian`, `wolfi`, `bookworm`, `bullseye`입니다. 더 작고 안전한 이미지를 제공하는 Wolfi를 권장합니다. 이 기능은 `langgraph-cli>=0.2.11`에서 사용할 수 있습니다.

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      },
      "image_distro": "wolfi"
    }
    ```

    #### 스토어에 시맨틱 검색 추가하기

    모든 Agent Server에는 데이터베이스 기반의 BaseStore가 포함되어 있습니다. `langgraph.json`에 "index" 설정을 추가하면 Agent Server의 BaseStore에서 [시맨틱 검색](semantic-search.md)이 활성화됩니다.

    `index.fields` 설정은 문서에서 임베딩할 부분을 결정합니다.

    * 생략하거나 `["$"]`로 설정하면 전체 문서가 임베딩됩니다.
    * 특정 필드를 임베딩하려면 JSON 경로 표기법을 사용합니다: `["metadata.title", "content.text"]`
    * 지정한 필드가 없는 문서도 저장되지만 해당 필드의 임베딩은 만들어지지 않습니다.
    * `put`을 호출할 때 `index` 매개변수를 사용하면 특정 항목에서 임베딩할 필드를 재정의할 수 있습니다.

    ```json
    {
      "dependencies": ["."],
      "graphs": {
        "memory_agent": "./agent/graph.py:graph"
      },
      "store": {
        "index": {
          "embed": "openai:text-embedding-3-small",
          "dims": 1536,
          "fields": ["$"]
        }
      }
    }
    ```

    !!! note

        **일반적인 모델의 차원**

        * `openai:text-embedding-3-large`: 3072
        * `openai:text-embedding-3-small`: 1536
        * `openai:text-embedding-ada-002`: 1536
        * `cohere:embed-english-v3.0`: 1024
        * `cohere:embed-english-light-v3.0`: 384
        * `cohere:embed-multilingual-v3.0`: 1024
        * `cohere:embed-multilingual-light-v3.0`: 384

    #### 사용자 지정 임베딩 함수를 사용한 시맨틱 검색

    사용자 지정 임베딩 함수로 시맨틱 검색을 사용하려면 사용자 지정 임베딩 함수의 경로를 전달할 수 있습니다.

    ```json
    {
      "dependencies": ["."],
      "graphs": {
        "memory_agent": "./agent/graph.py:graph"
      },
      "store": {
        "index": {
          "embed": "./embeddings.py:embed_texts",
          "dims": 768,
          "fields": ["text", "summary"]
        }
      }
    }
    ```

    스토어 설정의 `embed` 필드는 문자열 리스트를 받아 임베딩 리스트를 반환하는 사용자 지정 함수를 참조할 수 있습니다. 구현 예는 다음과 같습니다.

    ```python
    # embeddings.py
    def embed_texts(texts: list[str]) -> list[list[float]]:
        """Custom embedding function for semantic search."""
        # Implementation using your preferred embedding model
        return [[0.1, 0.2, ...] for _ in texts]  # dims-dimensional vectors
    ```

    #### 사용자 지정 인증 추가하기

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      },
      "auth": {
        "path": "./auth.py:auth",
        "openapi": {
          "securitySchemes": {
            "apiKeyAuth": {
              "type": "apiKey",
              "in": "header",
              "name": "X-API-Key"
            }
          },
          "security": [{ "apiKeyAuth": [] }]
        },
        "disable_studio_auth": false,
        "allow_langsmith_api_keys": false
      }
    }
    ```

    자세한 내용은 [인증 개념 안내](auth.md)를, 과정에 대한 실용적인 단계별 설명은 [사용자 지정 인증 설정하기](set-up-custom-auth.md) 안내를 참고하세요.

    <a id="ttl"></a>

    #### 스토어 항목의 TTL 설정하기

    `store.ttl` 키를 사용해 BaseStore에 있는 항목/메모리의 기본 데이터 만료를 설정할 수 있습니다. 이 설정은 항목에 마지막으로 접근한 뒤 얼마나 오래 유지할지 결정합니다(`refresh_on_read`에 따라 읽기가 타이머를 갱신할 수 있습니다). 이 기본값은 `get`, `search` 등의 해당 인수를 수정해 호출별로 덮어쓸 수 있습니다.

    `ttl` 설정은 다음과 같은 선택적 필드가 있는 객체입니다.

    * `refresh_on_read`: `true`(기본값)이면 `get`이나 `search`로 항목에 접근할 때 만료 타이머가 재설정됩니다. 쓰기(`put`)에서만 TTL을 갱신하려면 `false`로 설정합니다.
    * `default_ttl`: 항목의 기본 수명(**분** 단위). 새로 만든 항목에만 적용되며 기존 항목은 수정되지 않습니다. 설정하지 않으면 항목은 기본적으로 만료되지 않습니다.
    * `sweep_interval_minutes`: 시스템이 만료된 항목을 삭제하는 백그라운드 프로세스를 실행할 주기(분 단위). 설정하지 않으면 스윕이 자동으로 일어나지 않습니다.

    다음은 7일 TTL(10080분)을 활성화하고, 읽을 때 갱신하며, 매시간 스윕하는 예제입니다.

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "memory_agent": "./agent/graph.py:graph"
      },
      "store": {
        "ttl": {
          "refresh_on_read": true,
          "sweep_interval_minutes": 60,
          "default_ttl": 10080
        }
      }
    }
    ```

    <a id="ttl"></a>

    #### 체크포인트의 TTL 설정하기

    `checkpointer` 키를 사용해 체크포인트의 TTL(time-to-live)을 설정할 수 있습니다. 이 설정은 체크포인트 데이터를 지정한 전략(예: 삭제)에 따라 자동으로 처리하기 전까지 얼마나 오래 유지할지 결정합니다. 두 가지 선택적 하위 객체를 지원합니다.

    * `ttl`: `strategy`, `sweep_interval_minutes`, `default_ttl`, `sweep_limit`(Agent Server v0.8+)를 포함하며, 이들이 함께 체크포인트가 만료되는 방식을 정합니다.
    * `serde` *(Agent Server v0.5+)* : 체크포인트 페이로드의 역직렬화 동작을 제어합니다.

    다음은 기본 TTL을 30일(43200분)로 설정하는 예제입니다.

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      },
      "checkpointer": {
        "ttl": {
          "strategy": "delete",
          "sweep_interval_minutes": 10,
          "default_ttl": 43200
        }
      }
    }
    ```

    이 예제에서는 30일보다 오래된 체크포인트가 삭제되며 10분마다 확인을 실행합니다.

    #### 체크포인터 serde 설정하기

    `checkpointer.serde` 객체는 역직렬화 방식을 결정합니다.

    * `allowed_json_modules`는 "json" 모드로 저장된 페이로드에서 서버가 역직렬화할 수 있게 하려는 사용자 지정 Python 객체의 허용 목록을 정의합니다. `[path, to, module, file, symbol]` 시퀀스의 리스트입니다. 생략하면 LangChain에서 안전한 기본값만 허용됩니다. `true`로 설정하면 모든 모듈의 역직렬화를 허용할 수 있지만 안전하지 않습니다.
    * `pickle_fallback`: JSON 디코딩이 실패할 때 pickle 역직렬화로 폴백할지 여부.

    ```json
    {
      "checkpointer": {
        "serde": {
          "allowed_json_modules": [
            ["my_agent", "auth", "SessionState"]
          ]
        }
      }
    }
    ```

    #### HTTP 미들웨어와 헤더 사용자 지정하기

    `http` 블록을 사용하면 요청 처리를 세밀하게 조정할 수 있습니다.

    * `middleware_order`: 미들웨어보다 인증을 먼저 실행하려면 `"auth_first"`를, 그 순서를 반대로 하려면 `"middleware_first"`(기본값)를 선택합니다.
    * `enable_custom_route_auth`: `http.app`을 통해 마운트한 라우트로 인증을 확장합니다.
    * `configurable_headers` / `logging_headers`: 각각 선택적 `includes`와 `excludes` 배열이 있는 객체를 받습니다. 와일드카드를 지원하며 제외가 포함보다 먼저 실행됩니다.
    * `cors`: 서버의 CORS(교차 출처 리소스 공유) 설정을 사용자 지정합니다. CORS를 설정하는 `langgraph.json` 파일의 예는 다음과 같습니다.

        ```json
        {
          ...
          "http": {
            "cors": {
              "allow_origins": ["https://example.com", "https://app.example.com"],
              "allow_methods": ["GET", "POST"],
              "allow_headers": ["Authorization", "Content-Type"],
              "allow_credentials": true,
              "allow_origin_regex": "^https://.*\\.example\\.com$",
              "expose_headers": ["x-pagination-total", "x-pagination-next", "x-request-id"],
              "max_age": 600
            }
          },
          ...
        }
        ```

        !!! note

            서버의 CORS 설정을 사용자 지정하면 [`CORS_ALLOW_ORIGINS` 환경 변수](https://docs.langchain.com/langsmith/env-var-cloud)를 설정하는 기능보다 우선합니다.

    #### 웹훅 설정하기

    아웃바운드 웹훅 요청에 사용자 지정 헤더와 URL 제한을 설정할 수 있습니다.

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      },
      "webhooks": {
        "headers": {
          "Authorization": "Bearer ${{ env.LG_WEBHOOK_TOKEN }}"
        },
        "url": {
          "allowed_domains": ["*.mycompany.com"],
          "require_https": true
        }
      }
    }
    ```

    헤더 설정, 환경 변수 템플릿, URL 제한에 대한 자세한 내용은 [웹훅 사용하기](use-webhooks.md#add-headers-to-webhook-requests)를 참고하세요.

    <a id="api-version"></a>

    #### API 버전 고정하기

    *(v0.3.7에 추가)*

    `api_version` 키를 사용해 Agent Server의 API 버전을 고정할 수 있습니다. 서버가 API의 특정 버전을 사용하도록 하려는 경우에 유용합니다.
    기본적으로 Cloud의 Agent Server 빌드는 서버의 최신 안정 버전을 사용합니다. 빌드가 사용할 버전을 제어하려면 `api_version`을 다음 중 하나로 설정합니다.

    | 버전 선택 | `api_version` 예 | 빌드 시점에 사용되는 버전 |
    | --- | --- | --- |
    | 정확한 버전 | `"0.18.1"` | 지정한 패치 릴리스. |
    | 호환 릴리스 범위 | `"~=0.18.0"` | `0.18.0`부터 시작하는 `0.18.x` 계열에서 조건에 맞는 가장 새로운 릴리스. |
    | 안정 유동 범위 | `">~=0.18.0"` | `0.18.0` 이상에서 조건에 맞는 가장 새로운 릴리스. 더 새로운 마이너 및 메이저 버전은 안정 버전일 때만 해당됩니다. `0.18.x` 계열의 시험판은 해당될 수 있습니다. |

    호환 범위와 안정 유동 범위를 사용하려면 `langgraph-cli>=0.4.30`이 필요합니다.

    !!! warning

        범위에는 패치 번호를 포함하세요. `"~=0.18"`이나 `">~=0.18"`처럼 두 부분으로 된 범위는 모든 `0.x` 버전에 걸치므로, 이후 마이너 버전의 dev 또는 rc 빌드로 해석될 수 있습니다.

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      },
      "api_version": "~=0.18.0"
    }
    ```

    #### 내장 라우트 비활성화하기

    `http` 설정 블록의 불리언 플래그를 사용해 내장 HTTP 라우트 그룹을 선택적으로 비활성화할 수 있습니다. 서버의 노출 영역을 최소화하려는 프로덕션 Agent Server에 유용합니다.

    예를 들어 시스템 정보와 문서 라우트를 비활성화하려면 다음과 같이 합니다.

    ```json
    {
      "$schema": "https://langgra.ph/schema.json",
      "dependencies": ["."],
      "graphs": {
        "chat": "chat.graph:graph"
      },
      "http": {
        "disable_meta": true
      }
    }
    ```

    `disable_meta`를 `true`로 설정하면 다음 라우트가 비활성화됩니다.

    - `/`: 루트 상태 확인
    - `/info`: 서버 버전과 설정 정보
    - `/metrics`: Prometheus 및 JSON 지표
    - `/docs`: API 문서 UI
    - `/openapi.json`: OpenAPI 명세

    `disable_meta`를 설정해도 `/ok` 상태 확인 엔드포인트는 계속 사용할 수 있으므로, Kubernetes 같은 오케스트레이터가 활성 및 준비 상태 프로브를 계속 수행할 수 있습니다.

    그 밖의 라우트 비활성화 플래그로는 `disable_assistants`, `disable_runs`, `disable_threads`, `disable_store`, `disable_ui`가 있습니다. MCP, A2A, 웹훅은 각각의 안내인 [MCP 비활성화하기](server-mcp.md#disable-mcp), [A2A 비활성화하기](https://docs.langchain.com/langsmith/server-a2a#disable-a2a), [웹훅 비활성화하기](use-webhooks.md#disable-webhooks)를 참고하세요.

## 명령

**사용법**

=== "Python"

    LangGraph CLI의 기본 명령은 `langgraph`입니다.

    ```
    langgraph [OPTIONS] COMMAND [ARGS]
    ```

### `dev`

=== "Python"

    핫 리로딩과 디버깅 기능이 있는 개발 모드로 Agent Server를 실행합니다. 이 가벼운 서버는 Docker를 설치할 필요가 없으며 개발과 테스트에 적합합니다. 상태는 로컬 디렉터리에 저장됩니다.

    !!! note

        현재 CLI는 Python 3.11 이상만 지원합니다.

    !!! tip

        `langgraph dev`와 `langgraph up`을 언제 사용할지에 대한 자세한 비교는 [로컬 개발과 테스트 안내](local-dev-testing.md)를 참고하세요.

    **설치**

    이 명령을 사용하려면 "inmem" extra를 설치해야 합니다.

    ```bash
    pip install -U "langgraph-cli[inmem]"
    ```

    **사용법**

    ```
    langgraph dev [OPTIONS]
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | ----------------------------- | ---------------- | --- |
    | `-c, --config FILE`           | `langgraph.json` | 의존성, 그래프, 환경 변수를 선언하는 설정 파일의 경로 |
    | `--host TEXT`                 | `127.0.0.1`      | 서버를 바인딩할 호스트 |
    | `--port INTEGER`              | `2024`           | 서버를 바인딩할 포트 |
    | `--no-reload`                 |                  | 자동 다시 로드 비활성화 |
    | `--n-jobs-per-worker INTEGER` | `1`              | 워커당 최대 동시 작업 수 |
    | `--debug-port INTEGER`        |                  | 디버거가 수신할 포트 |
    | `--wait-for-client`           | `False`          | 서버를 시작하기 전에 디버거 클라이언트가 디버그 포트에 연결될 때까지 대기 |
    | `--no-browser`                |                  | 서버가 시작될 때 브라우저를 자동으로 열지 않음 |
    | `--studio-url TEXT`           |                  | 연결할 Studio 인스턴스의 URL. 기본값은 https://smith.langchain.com |
    | `--allow-blocking`            | `False`          | 코드의 동기 I/O 블로킹 작업에 대해 오류를 발생시키지 않음(`0.2.6`에 추가) |
    | `--tunnel`                    | `False`          | 원격 프런트엔드에서 접근할 수 있도록 공개 터널(Cloudflare)을 통해 로컬 서버를 노출합니다. localhost 연결을 차단하는 Safari 같은 브라우저나 네트워크의 문제를 피할 수 있습니다 |
    | `--help`                      |                  | 명령 문서 표시 |

### `build`

=== "Python"

    Agent Server Docker 이미지를 빌드합니다.

    **사용법**

    ```
    langgraph build [OPTIONS]
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | -------------------- | ---------------- | --- |
    | `--platform TEXT`    |                  | Docker 이미지를 빌드할 대상 플랫폼. 예: `langgraph build --platform linux/amd64,linux/arm64` |
    | `-t, --tag TEXT`     |                  | **필수**. Docker 이미지의 태그. 예: `langgraph build -t my-image` |
    | `--pull / --no-pull` | `--pull`         | 최신 원격 Docker 이미지로 빌드합니다. 로컬에서 빌드한 이미지로 Agent Server를 실행하려면 `--no-pull`을 사용합니다. |
    | `-c, --config FILE`  | `langgraph.json` | 의존성, 그래프, 환경 변수를 선언하는 설정 파일의 경로. |
    | `--build-command TEXT`<sup>*</sup> |  | 실행할 빌드 명령. `langgraph.json` 파일이 있는 디렉터리에서 실행됩니다. 예: `langgraph build --build-command "yarn run turbo build"` |
    | `--install-command TEXT`<sup>*</sup> |  | 실행할 설치 명령. `langgraph build`를 호출한 디렉터리에서 실행됩니다. 예: `langgraph build --install-command "yarn install"` |
    | `--help`             |                  | 명령 문서를 표시합니다. |

    \*JS Agent Server에서만 지원되며 Python Agent Server에는 영향을 주지 않습니다.

### `deploy`

=== "Python"

    !!! note

        이 명령은 [베타](https://docs.langchain.com/langsmith/release-stages) 상태이며 활발히 개발되고 있습니다. 업데이트와 개선이 자주 있을 수 있습니다. AWS의 LangSmith Cloud(SaaS)에서 로컬 빌드를 사용하려면 `langgraph-cli` 0.4.35 이상이 필요합니다.

    LangGraph 이미지를 빌드해 [LangSmith Agent Server](agent-server.md)에 직접 배포합니다. 이 명령은 Docker 이미지를 로컬에서 빌드하고, 관리형 레지스트리에 푸시하고, Agent Server를 만들거나 업데이트하는 일을 모두 한 번에 수행합니다. Docker가 설치되어 있지 않으면 원격 빌드를 시작합니다.

    **사전 요구 사항**

    - LangSmith Agent Server에 접근할 수 있는 [**LangSmith API 키**](create-account-api-key.md).
    - (선택 사항) 로컬 빌드에는 **Docker**가 설치되어 있고 Docker 데몬이 실행 중이어야 합니다. 원격 빌드에는 필요하지 않습니다. [Docker Desktop을 설치](https://docs.docker.com/get-docker/)하세요.

    !!! note

        LangSmith Cloud에서는 CLI가 관리형 레지스트리에 푸시합니다. 셀프 호스팅 LangSmith와, 자체 클러스터의 [리스너](control-plane.md#listeners)를 통해 배포하는 Cloud 워크스페이스는 `--push-to`로 직접 관리하는 레지스트리에 푸시합니다. [직접 관리하는 레지스트리에서 배포하기](#deploy-from-a-registry-you-manage)를 참고하세요.

    **사용법**

    ```
    langgraph deploy [OPTIONS] [DOCKER_BUILD_ARGS]
    ```

    이 명령은 모든 [`langgraph build`](#build) 플래그(`--platform`, `-t`, `--pull`, `--no-pull`, `-c`)도 받습니다. 자세한 내용은 `langgraph build --help`를 참고하세요.

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | ------------------------ | -------------------- | --- |
    | `--api-key TEXT`         |                      | API 키. `LANGGRAPH_HOST_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--name TEXT`            | 현재 디렉터리 이름 | Agent Server 이름. `LANGSMITH_DEPLOYMENT_NAME` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--agent-server-id TEXT`   |                      | 업데이트할 기존 Agent Server의 ID. 생략하면 `--name`으로 Agent Server를 찾거나 만듭니다. |
    | `--agent-id TEXT`        |                      | 배포할 에이전트의 식별자. `--agent-environment`가 필요하며 `--name`이나 `--agent-server-id`와 함께 사용할 수 없습니다. `LANGSMITH_AGENT_ID`로도 설정할 수 있습니다. [에이전트 환경에 배포하기](https://docs.langchain.com/langsmith/deploy-to-agent-environment)를 참고하세요. `langgraph-cli>=0.4.32`에서 사용할 수 있습니다. |
    | `--agent-environment TEXT` |                    | Agent Server가 보고하는 환경: `development`, `staging`, `production`. `--agent-id`가 필요합니다. `LANGSMITH_AGENT_ENVIRONMENT`로도 설정할 수 있습니다. `langgraph-cli>=0.4.32`에서 사용할 수 있습니다. |
    | `--agent-server-type TEXT` | `serverless`         | Cloud에서 새 Agent Server를 만들 때의 Agent Server 유형. 항상 켜져 있는 용량이 필요하면 `dedicated`를 전달합니다. 레거시 `dev`와 `prod`도 받습니다. |
    | `--remote / --no-remote` |                      | 원격 빌드 또는 로컬 빌드를 강제합니다. 기본적으로 로컬에서 Docker를 사용할 수 없으면 원격으로 빌드합니다. |
    | `--push-to TEXT`         |                      | 직접 관리하는 레지스트리의 이 저장소(예: `123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent`)에 이미지를 푸시한 다음 그곳에서 배포합니다. 셀프 호스팅 LangSmith와 리스너를 통해 배포하는 워크스페이스에서는 대신 `--image-uri`를 사용하지 않는 한 필수입니다. 기존 Docker 자격 증명을 사용합니다. 태그는 값에 넣거나 `-t`로 지정합니다. `--remote`나 `--image-uri`와 함께 사용할 수 없습니다. |
    | `--image TEXT`           |                      | 빌드하는 대신 기존 로컬 이미지(예: `my-agent:dev`)를 사용합니다. 이미지의 대상은 `linux/amd64`여야 합니다. `--push-to`와 함께 사용하면 이미지에 태그를 다시 지정해 푸시합니다. |
    | `-t, --tag TEXT`         | `latest`             | 푸시할 이미지의 태그. |
    | `--image-uri TEXT`       |                      | 직접 관리하는 레지스트리에 이미 있는 이미지(예: `123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent@sha256:<digest>`)를 빌드, 태그 재지정, 푸시 없이 배포합니다. 셀프 호스팅 LangSmith와 리스너를 통해 배포하는 워크스페이스용입니다. 다이제스트가 반드시 포함되어야 합니다. Kubernetes가 태그별로 이미지를 캐시할 수 있어 이전 이미지를 조용히 계속 실행할 수 있으므로 변경 가능한 태그는 거부됩니다. `--push-to`, `--image`, `-t`, `--remote`와 함께 사용할 수 없습니다. |
    | `--listener-id TEXT`     |                      | 자체 클러스터의 리스너를 통해 배포하는 워크스페이스에서 Agent Server를 실행할 리스너. `--push-to`나 `--image-uri`로 Agent Server를 만들 때만 사용됩니다. LangSmith Cloud에서는 워크스페이스의 유일한 리스너가 기본값입니다. |
    | `--k8s-namespace TEXT`   |                      | 리스너가 배포할 Kubernetes 네임스페이스. `--push-to`나 `--image-uri`로 Agent Server를 만들 때만 사용됩니다. 기본값은 리스너의 유일한 네임스페이스입니다. |
    | `--image-pull-secret TEXT` |                    | 비공개 레지스트리에서 이미지를 가져오는 데 사용할, Agent Server 네임스페이스에 있는 Kubernetes 시크릿(유형 `kubernetes.io/dockerconfigjson`)의 이름. 여러 개를 지정하려면 반복합니다. `--push-to`나 `--image-uri`로 Agent Server를 만들 때만 사용됩니다. |
    | `--no-wait`              | `False`              | 푸시한 뒤 배포 상태를 기다리지 않습니다. |
    | `--verbose`              | `False`              | Docker 빌드 및 푸시 로그를 포함한 자세한 출력을 표시합니다. |
    | `--help`                 |                      | 명령 문서를 표시합니다. |

    !!! note

        Python CLI는 `--agent-server-id`와 `--agent-server-type`을 사용합니다. 숨겨진 호환 별칭으로 `--deployment-id`와 `--deployment-type`도 받습니다. 설치된 버전이 Agent Server 플래그를 인식하지 못하면 레거시 표기를 사용하거나 업그레이드하세요. 사용 중인 버전이 지원하는 플래그는 `langgraph deploy --help`로 확인합니다.

        `langgraph deploy`는 기본적으로 Serverless Agent Server를 만듭니다(`langgraph-cli>=0.4.37`. 이전 버전의 기본값은 레거시 `dev` 유형입니다). 이 버전 요구 사항은 기본 유형에 대한 것이며 Agent Server 플래그 이름의 사용 가능 여부에 대한 것이 아닙니다. Dedicated Agent Server를 만들려면 `--agent-server-type dedicated`를 전달하세요. CLI가 `dev`와 `prod`만 받는다면 업그레이드해 `serverless`와 `dedicated` 값을 사용하세요.

    **예제**

    ```bash
    # Deploy with API key from .env file
    langgraph deploy

    # Deploy with inline API key
    LANGSMITH_API_KEY=lsv2_... langgraph deploy

    # Create a Dedicated deployment
    langgraph deploy --agent-server-type dedicated

    # Update an existing deployment
    langgraph deploy --agent-server-id abc123

    # Deploy with inline deployment name
    LANGSMITH_DEPLOYMENT_NAME=my-agent langgraph deploy

    # Deploy to EU region
    LANGGRAPH_HOST_URL=https://eu.api.host.langchain.com langgraph deploy
    ```

    !!! note

        CLI 업데이트는 Agent Server의 소스와 선택한 빌드 모드에 따라 달라집니다. 관리형 레지스트리에 푸시되는 로컬 빌드에는 `internal_docker` 소스가 필요합니다. 직접 관리하는 레지스트리에서 Agent Server를 업데이트하려면 `--push-to`나 `--image-uri`를 사용하세요. UI나 GitHub 통합으로 만든 모든 Agent Server가 모든 CLI 빌드 모드를 지원한다고 가정하지 마세요.

    #### 직접 관리하는 레지스트리에서 배포하기

    셀프 호스팅 LangSmith와, 자체 클러스터의 리스너를 통해 배포하는 LangSmith Cloud 워크스페이스([레거시 하이브리드 모델](https://docs.langchain.com/langsmith/hybrid-legacy))는 직접 관리하는 레지스트리의 이미지를 실행합니다. 해당 레지스트리의 저장소와 함께 `--push-to`를 전달하세요. CLI가 이미지를 빌드하고, 기존 Docker 자격 증명으로 푸시하고, 푸시한 이미지로 Agent Server를 만들거나 업데이트합니다.

    ```bash
    # Log in to your registry first, for example with AWS ECR
    aws ecr get-login-password | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com

    # Self-hosted: point the CLI at your LangSmith instance
    LANGSMITH_ENDPOINT=https://langsmith.example.com/api \
    langgraph deploy --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent

    # LangSmith Cloud workspace with a listener: only the image location changes
    langgraph deploy --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent --tag v1.2.0

    # Push an image you already built
    langgraph deploy --image my-agent:dev --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent
    ```

    컨트롤 플레인 URL은 프로젝트의 `.env` 파일이나 환경에서 읽은 `LANGSMITH_ENDPOINT`에서 파생됩니다. 셀프 호스팅 인스턴스는 `https://<host>/api-host`이고, 클라우드 엔드포인트는 해당하는 LangSmith Cloud 컨트롤 플레인입니다. 이를 재정의하려면 `LANGGRAPH_HOST_URL` 환경 변수를 전체 컨트롤 플레인 URL로 설정하세요. 셀프 호스팅 인스턴스에서는 `/api-host`를 포함합니다(예: `https://langsmith.example.com/api-host`).

    #### 이미 푸시한 이미지 배포하기

    CI/CD 파이프라인이 배포하는 작업과 별개의 작업에서 이미지를 빌드하고 푸시한다면 `--push-to`는 동작하지 않습니다. 이 옵션은 항상 빌드(또는 로컬 `--image`의 태그 재지정)하고 푸시하며, `--image`를 사용하려면 이미지가 로컬 Docker 데몬에 있어야 합니다. 대신 `--image-uri`를 사용하면 빌드, 태그 재지정, 푸시를 전혀 하지 않고 이미 레지스트리에 있는 이미지를 배포할 수 있습니다.

    ```bash
    langgraph deploy --image-uri 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent@sha256:1a2b3c4d...
    ```

    `--image-uri`에는 변경 가능한 태그가 아니라 다이제스트(`@sha256:<digest>`)가 포함되어야 합니다. Kubernetes가 태그별로 이미지를 캐시할 수 있으므로 같은 태그를 다시 배포하면 이전 이미지가 조용히 계속 실행될 수 있습니다. 파이프라인이 푸시 단계에서 이미 다이제스트를 캡처한다면 그대로 전달하세요. 그렇지 않으면 `docker buildx imagetools inspect <repository>:<tag> --format '{{json .Manifest.Digest}}'`나 레지스트리의 자체 CLI 등으로 먼저 확인합니다.

    `--image-uri`로 만든 Agent Server는 `--push-to`와 같은 `external_docker` 소스를 사용하므로, 한 옵션으로 만든 Agent Server를 다른 옵션으로 업데이트할 수 있습니다.

    #### 리스너와 네임스페이스 선택하기

    워크스페이스가 리스너를 통해 배포하는 경우 컨트롤 플레인은 새 Agent Server를 어느 리스너가 실행하고 어느 Kubernetes 네임스페이스에 배포할지 알아야 합니다.

    LangSmith Cloud에서는 가능한 답이 하나뿐이면 둘 다 전달하지 않아도 됩니다. 워크스페이스에 단일 네임스페이스를 담당하는 단일 리스너가 있으면 CLI가 그것을 사용합니다.

    ```bash
    langgraph deploy --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent
    ```

    선택지가 여럿이면 CLI가 리스너를 클러스터 및 네임스페이스와 함께 나열하므로 그중 하나를 고릅니다.

    ```bash
    langgraph deploy --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent \
      --listener-id 2b1f0e9c-2d4a-4f1e-9a3b-2c7d8e5f4a10 --k8s-namespace agents
    ```

    셀프 호스팅 인스턴스에서 CLI는 `--listener-id`나 `--k8s-namespace`를 전달할 때만 리스너를 조회합니다. `--listener-id`를 하드코딩하지 않고 스크립트에서 전달하려는 경우처럼 리스너의 ID와 네임스페이스를 미리 찾으려면 [`deploy listeners list`](#deploy-listeners-list)를 `--json`과 함께 사용하세요.

    ```bash
    listener_id=$(langgraph deploy listeners list --json | jq -r '.[0].id')
    langgraph deploy --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent \
      --listener-id "$listener_id" --k8s-namespace agents
    ```

    리스너와 네임스페이스는 Agent Server를 만들 때 고정되며 나중에 변경할 수 없으므로, 기존 Agent Server에서는 두 옵션이 모두 거부됩니다. 이후 리비전에는 `--push-to`만 필요합니다.

    `--push-to`로 만든 Agent Server는 `external_docker` 소스를 사용합니다. `--push-to` 없이 만든 Agent Server는 이 소스로 전환할 수 없으므로 대신 새 `--name`을 사용하세요.

    #### 비공개 레지스트리에 인증하기

    `--push-to`로 푸시하거나 `--image-uri`로 배포하는 레지스트리에서 이미지를 가져올 때 인증이 필요하면, 클러스터의 Agent Server 네임스페이스에 `kubernetes.io/dockerconfigjson` 유형의 Kubernetes 시크릿이 있어야 합니다. 미리 만들어 둔 다음(예: `kubectl create secret docker-registry` 사용) `--image-pull-secret`으로 이름을 전달합니다.

    ```bash
    langgraph deploy --push-to 123456789.dkr.ecr.us-east-1.amazonaws.com/agents/my-agent \
      --image-pull-secret regcred
    ```

    시크릿을 둘 이상 연결하려면 `--image-pull-secret`을 반복합니다. 리스너 및 네임스페이스와 마찬가지로 이미지 풀 시크릿은 Agent Server를 만들 때 고정됩니다. CLI는 기존 Agent Server에서 이를 변경하는 기능을 지원하지 않지만, API나 LangSmith UI를 통해 Agent Server의 `resource_spec`을 업데이트할 수 있습니다.

    #### `deploy list`

    Agent Server를 나열합니다.

    테이블 대신 JSON 배열로 Agent Server를 얻으려면 `--json`을 전달합니다. 스크립트에서 Agent Server가 있는지 확인하거나 URL을 읽는 데 사용할 수 있습니다. 각 항목에는 `id`와 `name`이 있습니다. `langgraph-cli>=0.4.44`에서는 각 항목에 `url`도 있으며, Agent Server에 URL이 없으면 `null`입니다.

    **사용법**

    ```bash
    langgraph deploy list [OPTIONS]
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `--name-contains TEXT` |  | 이름에 이 값이 포함된 Agent Server만 표시합니다. |
    | `--json` |  | 테이블 대신 `{id, name, url}`의 JSON 배열로 Agent Server를 출력합니다. `langgraph-cli>=0.4.39`에서 사용할 수 있습니다. `url` 필드에는 `langgraph-cli>=0.4.44`가 필요합니다. |
    | `--api-key TEXT` |  | API 키. `LANGGRAPH_HOST_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

    #### `deploy listeners`

    [베타] 이 워크스페이스에서 사용할 수 있는 리스너를 살펴봅니다.

    **사용법**

    ```bash
    langgraph deploy listeners [OPTIONS] COMMAND [ARGS]...
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

    **명령**

    | 명령 | 설명 |
    | --- | --- |
    | `list` | [베타] 이 워크스페이스에서 사용할 수 있는 리스너를 나열합니다. |

    #### `deploy listeners list`

    [베타] 이 워크스페이스에서 사용할 수 있는 리스너를 클러스터(`compute_id`) 및 Kubernetes 네임스페이스와 함께 나열합니다.

    리스너를 통해 배포하려면 `langgraph deploy --listener-id`에 리스너의 ID를 전달합니다. [리스너와 네임스페이스 선택하기](#choose-a-listener-and-namespace)를 참고하세요.

    스크립트에서 사용하려면(예: 리스너의 ID를 `--listener-id`로 파이프) `--json`을 전달해 테이블 대신 JSON 배열로 리스너를 얻습니다.

    **사용법**

    ```bash
    langgraph deploy listeners list [OPTIONS]
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `--json` |  | 테이블 대신 JSON 배열로 리스너를 출력합니다. |
    | `--api-key TEXT` |  | API 키. `LANGGRAPH_HOST_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

    #### `deploy revisions`

    [베타] Agent Server 리비전을 관리합니다.

    **사용법**

    ```bash
    langgraph deploy revisions [OPTIONS] COMMAND [ARGS]...
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

    **명령**

    | 명령 | 설명 |
    | --- | --- |
    | `list` | [베타] Agent Server의 리비전을 나열합니다. |

    #### `deploy revisions list`

    [베타] Agent Server의 리비전을 나열합니다.

    Agent Server ID를 나열하려면 [`deploy list`](#deploy-list)를 사용합니다.

    **사용법**

    ```bash
    langgraph deploy revisions list [OPTIONS] AGENT_SERVER_ID
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `--limit INTEGER` | `10` | 반환할 최대 리비전 수. |
    | `--api-key TEXT` |  | API 키. `LANGGRAPH_HOST_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

    #### `deploy delete`

    Agent Server를 삭제합니다.

    삭제할 Agent Server ID를 찾으려면 [`deploy list`](#deploy-list)를 사용합니다.

    **사용법**

    ```bash
    langgraph deploy delete [OPTIONS] AGENT_SERVER_ID
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `--force` |  | 확인을 요청하지 않고 삭제합니다. |
    | `--api-key TEXT` |  | API 키. `LANGGRAPH_HOST_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

    #### `deploy logs`

    Agent Server 로그를 가져옵니다. Agent Server 런타임 로그에는 `deploy`를, 원격 빌드 로그에는 `build`를 사용합니다.

    **사용법**

    ```bash
    langgraph deploy logs [OPTIONS]
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | --- | --- | --- |
    | `-f, --follow` | `False` | 새 로그를 계속 폴링합니다. |
    | `--end-time TEXT` |  | ISO8601 종료 시각. 예: `2026-03-08T00:00:00Z`. |
    | `--start-time TEXT` |  | ISO8601 시작 시각. 예: `2026-03-08T00:00:00Z`. |
    | `-q, --query TEXT` |  | 검색 문자열 필터. |
    | `--limit INTEGER` | `100` | 가져올 최대 로그 항목 수. |
    | `--level [DEBUG\|INFO\|WARNING\|ERROR\|CRITICAL]` |  | 로그 수준으로 필터링합니다. |
    | `--revision-id TEXT` |  | 특정 리비전 ID. 빌드 로그의 경우 기본값은 최신 리비전입니다. |
    | `--type [deploy\|build]` | `deploy` | 가져올 로그 스트림. `deploy`는 Agent Server 런타임 로그를, `build`는 원격 빌드 로그를 표시합니다. |
    | `--agent-server-id TEXT` |  | Agent Server ID. 생략하면 `--name`으로 Agent Server를 찾습니다. |
    | `--name TEXT` | 현재 디렉터리 이름 | Agent Server 이름. `LANGSMITH_DEPLOYMENT_NAME` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. `--agent-server-id`를 제공하지 않을 때 사용됩니다. |
    | `--api-key TEXT` |  | API 키. `LANGGRAPH_HOST_API_KEY`, `LANGSMITH_API_KEY`, `LANGCHAIN_API_KEY` 환경 변수나 `.env` 파일로도 설정할 수 있습니다. |
    | `--help` |  | 이 메시지를 표시하고 종료합니다. |

### `up`

=== "Python"

    Agent Server를 시작합니다. 로컬 테스트에는 LangSmith에 접근할 수 있는 LangSmith API 키가 필요합니다. 프로덕션에서 사용하려면 라이선스 키가 필요합니다.

    !!! tip

        `langgraph dev`와 `langgraph up`을 언제 사용할지에 대한 자세한 비교는 [로컬 개발과 테스트 안내](local-dev-testing.md)를 참고하세요.

    **사용법**

    ```
    langgraph up [OPTIONS]
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | ---------------------------- | ------------------------- | --- |
    | `--wait`                     |                           | 반환하기 전에 서비스가 시작될 때까지 기다립니다. --detach가 함께 적용됩니다 |
    | `--base-image TEXT`          | `langchain/langgraph-api`  | Agent Server에 사용할 기본 이미지. 버전 태그를 사용해 특정 버전에 고정합니다. |
    | `--image TEXT`               |                           | langgraph-api 서비스에 사용할 Docker 이미지. 지정하면 빌드를 건너뛰고 이 이미지를 직접 사용합니다. |
    | `--postgres-uri TEXT`        | 로컬 데이터베이스            | 데이터베이스에 사용할 Postgres URI. |
    | `--watch`                    |                           | 파일이 변경되면 다시 시작 |
    | `--api-url TEXT`             | `http://127.0.0.1:[PORT]` | Studio가 API에 접근하는 데 사용하는 URL. |
    | `--studio-url TEXT`          |                           | 연결할 Studio 인스턴스의 URL. 기본값은 `https://smith.langchain.com`입니다. |
    | `--verbose`                  |                           | 서버 로그의 출력을 더 많이 표시합니다. |
    | `-c, --config FILE`          | `langgraph.json`          | 의존성, 그래프, 환경 변수를 선언하는 설정 파일의 경로. |
    | `-d, --docker-compose FILE`  |                           | 추가로 실행할 서비스가 있는 docker-compose.yml 파일의 경로. |
    | `-p, --port INTEGER`         | `8123`                    | 노출할 포트. 예: `langgraph up --port 8000` |
    | `--pull / --no-pull`         | `pull`                    | 최신 이미지를 가져옵니다. 로컬에서 빌드한 이미지로 서버를 실행하려면 `--no-pull`을 사용합니다. 예: `langgraph up --no-pull` |
    | `--recreate / --no-recreate` | `no-recreate`             | 설정과 이미지가 변경되지 않았더라도 컨테이너를 다시 만듭니다 |
    | `--help`                     |                           | 명령 문서를 표시합니다. |

    !!! info

        `--debugger-base-url`은 사용 중단되었습니다. CLI는 여전히 이를 `--api-url`의 숨겨진 별칭으로 받지만, 대신 `--api-url`을 사용하세요.

### `dockerfile`

=== "Python"

    Agent Server Docker 이미지를 빌드하기 위한 Dockerfile을 생성합니다.

    **사용법**

    ```
    langgraph dockerfile [OPTIONS] SAVE_PATH
    ```

    **옵션**

    | 옵션 | 기본값 | 설명 |
    | ------------------- | ---------------- | --- |
    | `-c, --config FILE` | `langgraph.json` | 의존성, 그래프, 환경 변수를 선언하는 [설정 파일](#configuration-file)의 경로. |
    | `--help`            |                  | 이 메시지를 표시하고 종료합니다. |

    예제:

    ```bash
    langgraph dockerfile -c langgraph.json Dockerfile
    ```

    다음과 비슷한 Dockerfile이 생성됩니다.

    ```dockerfile
    FROM langchain/langgraph-api:3.11

    ADD ./pipconf.txt /pipconfig.txt

    RUN PIP_CONFIG_FILE=/pipconfig.txt PYTHONDONTWRITEBYTECODE=1 pip install --no-cache-dir -c /api/constraints.txt langchain_anthropic langchain_openai wikipedia scikit-learn

    ADD ./graphs /deps/__outer_graphs/src
    RUN set -ex && \
        for line in '[project]' \
                    'name = "graphs"' \
                    'version = "0.1"' \
                    '[tool.setuptools.package-data]' \
                    '"*" = ["**/*"]'; do \
            echo "$line" >> /deps/__outer_graphs/pyproject.toml; \
        done

    RUN PIP_CONFIG_FILE=/pipconfig.txt PYTHONDONTWRITEBYTECODE=1 pip install --no-cache-dir -c /api/constraints.txt -e /deps/*

    ENV LANGSERVE_GRAPHS='{"agent": "/deps/__outer_graphs/src/agent.py:graph", "storm": "/deps/__outer_graphs/src/storm.py:graph"}'
    ```

    !!! note

        `langgraph dockerfile` 명령은 `langgraph.json` 파일의 모든 설정을 Dockerfile 명령으로 변환합니다. 이 명령을 사용할 때는 `langgraph.json` 파일을 업데이트할 때마다 다시 실행해야 합니다. 그러지 않으면 dockerfile을 빌드하거나 실행할 때 변경 사항이 반영되지 않습니다.
