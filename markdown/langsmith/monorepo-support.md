<!-- 원문: https://docs.langchain.com/langsmith/monorepo-support | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 모노레포 지원

LangSmith는 에이전트 코드가 저장소의 다른 위치에 있는 공유 패키지에 의존할 수 있는 모노레포 구성에서 에이전트를 배포하는 것을 지원합니다. 이 안내에서는 모노레포를 구성하는 방법과 공유 의존성과 함께 동작하도록 `langgraph.json` 파일을 설정하는 방법을 보여 줍니다.

## 저장소 구조

동작하는 전체 예제는 다음을 참고하세요.

- [Python 모노레포 예제](https://github.com/langchain-ai/python-langraph-monorepo-example)
- [JS 모노레포 예제](https://github.com/langchain-ai/js-langgraph-monorepo-example)

=== "Python"

    ```text
    my-monorepo/
    ├── shared-utils/           # Shared Python package
    │   ├── __init__.py
    │   ├── common.py
    │   └── pyproject.toml      # Or setup.py
    ├── agents/
    │   └── customer-support/   # Agent directory
    │       ├── agent/
    │       │   ├── __init__.py
    │       │   └── graph.py
    │       ├── langgraph.json  # Config file in agent directory
    │       ├── .env
    │       └── pyproject.toml  # Agent dependencies
    └── other-service/
        └── ...
    ```

## LangGraph.json 설정

langgraph.json 파일은 (모노레포 루트가 아니라) 에이전트의 디렉터리에 둡니다. 파일이 필요한 구조를 따르는지 확인하세요.

=== "Python"

    ```json
    {
      "dependencies": [
        ".",
        "../../shared-utils"
      ],
      "graphs": {
        "customer_support": "./agent/graph.py:graph"
      },
      "env": ".env"
    }
    ```

Python 예제에서 `"."`는 현재 에이전트 패키지이고 `"../../shared-utils"`는 공유 패키지의 상대 경로입니다.

Python 구현은 다음과 같이 상위 디렉터리의 패키지를 자동으로 처리합니다.

- `"."`로 시작하는 상대 경로를 감지합니다.
- 필요에 따라 상위 디렉터리를 Docker 빌드 컨텍스트에 추가합니다.
- 실제 패키지(`pyproject.toml`/`setup.py`가 있는 것)와 단순한 Python 모듈을 모두 지원합니다.

JavaScript 모노레포의 경우는 다음과 같습니다.

- 공유 워크스페이스 의존성은 패키지 관리자가 자동으로 확인합니다.
- `package.json`에서 워크스페이스 구문을 사용해 공유 패키지를 참조해야 합니다.

에이전트 디렉터리의 `package.json` 예제:

```json
{
  "name": "customer-support-agent",
  "dependencies": {
    "@company/shared-utils": "workspace:*",
    "@langchain/langgraph": "^0.2.0"
  }
}
```

## 애플리케이션 빌드하기

`langgraph build`를 실행합니다.

=== "Python"

    ```bash
    cd agents/customer-support
    langgraph build -t my-customer-support-agent
    ```

Python 빌드 과정은 다음과 같습니다.

1. 상대 의존성 경로를 자동으로 감지합니다.
2. 공유 패키지를 Docker 빌드 컨텍스트로 복사합니다.
3. 모든 의존성을 올바른 순서로 설치합니다.
4. 특별한 플래그나 명령이 필요하지 않습니다.

JavaScript 빌드 과정은 다음과 같습니다.

1. `langgraph build`를 호출한 디렉터리(이 경우 모노레포 루트)를 빌드 컨텍스트로 사용합니다.
2. 패키지 관리자(yarn, npm, pnpm, bun)를 자동으로 감지합니다.
3. 프로젝트 설정에 따라 적절한 설치 흐름을 실행합니다.
4. `langgraph.json`이 있는 디렉터리를 사용해 빌드할 앱을 찾습니다.

## 요령과 모범 사례

1. **에이전트 설정을 에이전트 디렉터리에 두기**: `langgraph.json` 파일을 모노레포 루트가 아니라 해당 에이전트 디렉터리에 두세요. 이렇게 하면 여러 에이전트를 모두 같은 LangSmith 배포에 배포하지 않고도 같은 모노레포에서 지원할 수 있습니다.

2. **Python에는 상대 경로 사용하기**: Python 모노레포에서는 `dependencies` 배열에 `"../../shared-package"` 같은 상대 경로를 사용하세요.

3. **JS에는 워크스페이스 기능 활용하기**: JavaScript/TypeScript에서는 패키지 관리자의 워크스페이스 기능을 사용해 패키지 간 의존성을 관리하세요.

4. **먼저 로컬에서 테스트하기**: 모든 의존성이 올바르게 확인되는지 배포하기 전에 항상 로컬에서 빌드를 테스트하세요.

5. **환경 변수**: 환경별 설정을 위해 환경 파일(`.env`)을 에이전트 디렉터리에 보관하세요.
