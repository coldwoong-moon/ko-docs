<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/langflow | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Langflow

플로에 코드를 추가하지 않고 Langflow 플로의 내장 Phoenix 트레이스를 Phoenix로 보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| 코드 없음 | 플로 및 컴포넌트 스팬과, LangChain을 실행하는 컴포넌트의 LangChain 스팬 | Langflow의 [내장 Phoenix 트레이서](https://github.com/langflow-ai/langflow/blob/main/src/backend/base/langflow/services/tracing/arize_phoenix.py)와 [LangChain용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-langchain) |

=== "Docker"

    1. **설치**

        [Langflow](https://www.langflow.org/)는 LLM 기반 애플리케이션을 설계하고, 프로토타입을 만들고, 배포하기 위한 오픈 소스 시각적 프레임워크입니다. Phoenix 트레이서가 내장되어 있으며 환경 변수로 켭니다.

        [Langflow 저장소](https://github.com/langflow-ai/langflow)를 복제하세요.

        ```bash
        git clone https://github.com/langflow-ai/langflow.git
        cd langflow
        ```

    2. **Phoenix에 연결**

        저장소에 `.env` 파일을 만드세요. `.env.example`을 템플릿으로 사용할 수 있습니다. Phoenix 환경 변수를 추가하세요.

        ```bash title=".env"
        # Arize Phoenix Env Variables
        PHOENIX_COLLECTOR_ENDPOINT=https://phoenix.example.com
        PHOENIX_API_KEY="YOUR_PHOENIX_KEY_HERE"
        ```

        `PHOENIX_COLLECTOR_ENDPOINT`는 Phoenix의 기본 URL입니다. Langflow가 `/v1/traces`를 추가합니다. 기본값이 사용자의 Phoenix가 아니므로 항상 설정하세요. Langflow는 `PHOENIX_API_KEY`가 설정되어 있거나 엔드포인트에 `localhost` 또는 `127.0.0.1`이 포함된 경우에만 Phoenix 추적을 켭니다. Phoenix에 인증이 없고 Langflow가 다른 호스트 이름으로 접근한다면 `PHOENIX_API_KEY`를 아무 값으로나 설정하세요.

        !!! note

            컨테이너에서 `localhost`는 컨테이너 자신입니다. Phoenix가 사용자의 컴퓨터에서 실행된다면 `PHOENIX_COLLECTOR_ENDPOINT`를 `http://host.docker.internal:6006`처럼 컨테이너가 접근할 수 있는 주소로 설정하고 `PHOENIX_API_KEY`를 설정하세요.

    3. **앱 실행**

        Docker Desktop을 시작하세요. Langflow 디렉터리에서 이미지를 빌드하고 컨테이너를 실행하세요. 첫 빌드에는 약 10분이 걸립니다.

        ```bash hl_lines="1"
        docker compose -f docker/dev.docker-compose.yml down || true
        docker compose -f docker/dev.docker-compose.yml up --remove-orphans
        ```

        [http://localhost:3000](http://localhost:3000)에서 Langflow UI를 여세요. **Simple Agent** 템플릿으로 플로를 만들고 **Agent** 컴포넌트에 OpenAI 키를 추가하세요. **Playground**에서 에이전트를 실행하세요.

    4. **트레이스 확인**

        Phoenix를 열고, 공백을 하이픈으로 바꾼 Langflow 플로 이름의 프로젝트로 이동하세요. 플로의 각 실행은 트레이스 하나이며, 이름이 `Langflow`인 루트 스팬과 각 컴포넌트의 스팬이 있습니다. 에이전트처럼 LangChain을 실행하는 컴포넌트에는 LLM 호출과 도구 호출이 있는 OpenInference의 LangChain 스팬도 있습니다.

## 관련 문서

- **[LangChain](../agent-frameworks/langchain.md)**

- **[Dify](dify.md)**

- **[n8n](n8n.md)**
