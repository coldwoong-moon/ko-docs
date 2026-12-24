<!-- 원문: https://arize.com/docs/phoenix/learn/capture-first-run | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 첫 에이전트 실행 기록하기

Wonder Toys 에이전트에 자동 계측을 추가하고, 쇼핑 요청을 보내고, 첫 Phoenix 트레이스에서 모델 호출과 도구 호출을 찾습니다.

[Wonder Toys](https://github.com/Arize-ai/project-rosetta-stone) 쇼핑 에이전트에 장난감을 찾아 달라고 하면 채팅에 답변이 표시됩니다. 에이전트가 그 답변에 어떻게 도달했는지 이해하려면 [**계측**](../tracing/how-to-tracing/setup-tracing/instrument.md)을 추가합니다. 계측은 모델 호출과 도구 호출을 기록해 Phoenix에서 살펴볼 수 있게 하는 코드입니다.

[계측되지 않은 Wonder Toys 에이전트](https://github.com/Arize-ai/project-rosetta-stone/tree/main/no-observability/langchain-py)로 시작해 추적을 추가하고 쇼핑 요청을 보냅니다. 그런 다음 Phoenix에서 그 트레이스를 열어 무슨 일이 있었는지 확인합니다.

!!! note

    Wonder Toys로 따라 하거나 자신의 에이전트를 사용하세요. 자신의 에이전트라면 [프레임워크에 맞는 통합 안내](../integrations.md)로 추적을 활성화한 다음, 요청을 보내고 Phoenix에서 트레이스를 살펴보세요. 아래의 설정 명령과 파일 경로는 Wonder Toys용입니다.

## 시작하기 전에

Wonder Toys를 따라 하려면 다음이 필요합니다.

- 설치된 [Git](https://git-scm.com/downloads)과 [Node.js 22](https://nodejs.org/en/download).
- Phoenix와 Python 백엔드를 실행하기 위한 [uv](https://docs.astral.sh/uv/getting-started/installation/).
- 기본 모델을 위한 [Anthropic API 키](https://console.anthropic.com/). OpenAI를 사용하는 방법은 2단계에 나옵니다.

여기서는 [Wonder Toys의 LangChain Python 버전](../integrations/agent-frameworks/langchain.md)을 사용하지만, Phoenix는 [다른 프레임워크](../integrations.md)도 지원합니다. 터미널 2개를 열어 두세요. 하나는 Phoenix용, 하나는 앱용입니다.

## 1단계: Phoenix 시작하기

Phoenix가 이미 실행 중이면 그 인스턴스를 사용하세요. 그렇지 않으면 첫 번째 터미널에서 [로컬로 Phoenix](../self-hosting/deployment-options/terminal.md)를 시작하세요.

```bash
uvx --python 3.11 arize-phoenix serve
```

터미널에 표시된 **Web UI** 주소를 여세요. Phoenix는 기본적으로 `http://localhost:6006`을 사용합니다. 다음 단계를 위해 Phoenix를 실행된 상태로 두세요.

<span id="step-2-set-up-wonder-toys" />

## 2단계: 연습용 앱 준비하기

Phoenix가 실행되고 있으니 트레이스를 보낼 앱을 준비합니다. 두 번째 터미널에서 계측되지 않은 Wonder Toys 앱을 가져오고 프런트엔드 의존성을 설치하세요.

```bash
git clone https://github.com/Arize-ai/project-rosetta-stone.git
cd project-rosetta-stone/no-observability/langchain-py
npm install
cp env.example .env.local
```

다음으로 `.env.local`을 열어 앱을 설정하고 Phoenix가 어디서 실행되는지 알려 주세요. 키 자리 표시자를 자신의 Anthropic 키로 바꿔 다음 값을 설정하세요.

```dotenv
ANTHROPIC_API_KEY=your-anthropic-api-key
ANTHROPIC_OPEN_TELEMETRY=false
BACKEND_SECRET=academy-local-demo
BACKEND_URL=http://localhost:8001
CHROMA_URL=http://localhost:8000
PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
PHOENIX_PROJECT_NAME=wonder-toys
```

Phoenix 주소가 예와 다르면 그 주소를 `PHOENIX_COLLECTOR_ENDPOINT`에 사용하세요.

모델 호출은 3단계에서 LangChain이 기록합니다. [Anthropic 설정](https://platform.claude.com/docs/en/manage-claude/opentelemetry/sdk)은 SDK가 두 번째 사본을 기록하지 않게 합니다.

계속 `no-observability/langchain-py`에서 작업하세요. 아래의 파일 경로는 이 폴더를 기준으로 합니다.

??? note "대신 OpenAI 사용하기"

    원한다면 여기서 OpenAI를 사용할 수 있습니다. Phoenix Academy의 이후 단계는 Anthropic을 사용하므로, 그 명령을 그대로 따라 하려면 기본 모델을 유지하세요.

    같은 LangChain 계측으로 [ChatOpenAI](https://docs.langchain.com/oss/python/integrations/chat/openai)를 사용할 수 있습니다. `backend/requirements.txt`에 `langchain-openai`를 추가한 다음, `.env.local`의 Anthropic 키를 [OpenAI API 키](https://platform.openai.com/api-keys)로 바꾸세요.

    ```dotenv
    OPENAI_API_KEY=your-openai-api-key
    ```

    `backend/agent.py`에서 `ChatAnthropic` 임포트를 다음으로 바꾸세요.

    ```python
    from langchain_openai import ChatOpenAI
    ```

    Anthropic 키 확인을 포함한 `_build_agent` 함수 전체를 다음으로 바꾸세요.

    ```python
    def _build_agent():
        model = ChatOpenAI(model="gpt-4.1-mini")
        return create_react_agent(model, all_tools, prompt=SYSTEM_PROMPT)
    ```

    `ChatOpenAI`는 `OPENAI_API_KEY`를 자동으로 읽습니다.

## 3단계: 모델 호출과 도구 호출 기록하기

앱을 설정했으니 [**자동 계측**](../integrations/agent-frameworks/langchain.md)을 활성화해 모델 호출과 도구 호출을 기록합니다. 설정 코드를 직접 추가하거나 코딩 에이전트에게 맡길 수 있습니다.

=== "Manual"

    호출을 기록해 Phoenix로 보내려면 [`backend/requirements.txt`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/backend/requirements.txt)에 다음 패키지를 추가하세요.

    ```text
    arize-phoenix-otel
    openinference-instrumentation-langchain
    ```

    그런 다음 Phoenix에 연결하고 자동 계측을 활성화하는 `backend/tracing.py`를 만드세요.

    ```python
    from phoenix.otel import register
    from openinference.instrumentation.langchain import LangChainInstrumentor

    _tracer_provider = register(protocol="http/protobuf")
    LangChainInstrumentor().instrument(tracer_provider=_tracer_provider)
    ```

    [`register`](../tracing/how-to-tracing/setup-tracing/setup-using-phoenix-otel.md#register)는 2단계에서 설정한 Phoenix 주소와 프로젝트 이름을 사용합니다.

    에이전트가 시작되기 전에 이 설정을 불러오려면 [`backend/main.py`](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/backend/main.py)의 다른 모든 임포트 앞에 다음 임포트를 추가하세요.

    ```python
    import backend.tracing
    ```

=== "With your coding agent"

    Claude Code나 Codex 같은 코딩 에이전트가 설치되어 있다면 Phoenix의 [설정 명령](../integrations/developer-tools/cli.md#connect-a-project-with-px-setup)으로 추적을 추가할 수 있습니다. `no-observability/langchain-py`에서 실행하세요.

    ```bash
    npx -y @arizeai/phoenix-cli setup \
      --endpoint http://localhost:6006 \
      --project wonder-toys \
      --language python
    ```

    Phoenix 주소가 예와 다르면 그 주소를 `--endpoint`에 사용하세요.

    - 에이전트를 선택하고 안내에 따라 추적을 추가하세요. 설정 과정은 트레이스가 도착하는지 확인하며, 모델 API 키를 사용해 테스트 요청을 보낼 수 있습니다.
    - 등록 코드를 `backend/tracing.py`에 두고 프로바이더 이름을 `_tracer_provider`로 하도록 요청하세요.
    - 변경 사항을 검토하세요. 이 이름들을 확인하고, 추적이 에이전트보다 먼저 시작되는지 확인하고, 프로젝트가 **wonder-toys**인지 확인하세요.

`tracing.py`와 `_tracer_provider`라는 이름을 유지하세요. [에이전트 스팬을 추가](add-context-to-traces.md)할 때 다시 사용합니다.

## 4단계: 쇼핑 요청 보내기

추적이 준비되었으니 두 번째 터미널의 `no-observability/langchain-py`에서 앱을 시작하세요. 코딩 에이전트가 이미 앱을 시작했다면, 변경 사항을 불러오도록 이 명령을 실행하기 전에 앱을 중지하세요.

```bash
UV_PYTHON=3.11 npm run dev
```

이 명령은 Python 의존성을 설치하고 앱을 시작하는 [시작 스크립트](https://github.com/Arize-ai/project-rosetta-stone/blob/main/no-observability/langchain-py/scripts/start.sh)를 실행합니다. 처음 실행할 때는 상품 검색 모델도 다운로드합니다.

앱이 준비되면 터미널의 **Local** 옆에 주소가 표시됩니다. 브라우저에서 그 주소를 열고 다음 요청을 보내세요.

```text
Find dinosaur toys for a 6-year-old under $25. Recommend at most 3 options.
```

![채팅 상자에 공룡 장난감 요청이 입력되어 있고 그 옆에 보라색 Send 버튼이 있는 Wonder Toys.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_wonder-toys-request-ready-2026-12.webp)

*Wonder Toys 채팅 상자의 공룡 장난감 요청.*

답변을 기다린 다음 Phoenix로 돌아가세요. 두 터미널을 모두 실행된 상태로 두세요.

## 5단계: 첫 트레이스 찾기

이제 에이전트가 요청을 처리할 때 무슨 일이 있었는지 살펴봅니다. [**트레이스**](../tracing/concepts-tracing/what-are-traces.md#traces)는 요청 하나를 처음부터 끝까지 기록한 것입니다. 각 [**스팬**](../tracing/concepts-tracing/what-are-traces.md#spans)은 모델 호출이나 도구 호출처럼 그 트레이스 안의 단계 하나를 기록합니다.

Phoenix에서 다음을 수행하세요.

- **wonder-toys → Traces**를 열고 방금 보낸 채팅 요청을 선택하세요. 보통 이름은 **POST /chat** 또는 **LangGraph**입니다.
- 스팬 트리를 펼치고 에이전트의 워크플로가 담긴 **LangGraph**를 찾으세요.
- **ChatAnthropic** 모델 스팬을 선택하세요(OpenAI 옵션을 사용했다면 **ChatOpenAI**). **Info**에서 **Input**의 쇼핑 요청과 **Output**의 모델 답변을 찾으세요.
- 에이전트가 상품을 검색했다면 **search-products**를 선택해 인수와 반환된 상품을 확인하세요.

![스팬 트리에서 ChatAnthropic이 선택되어 있고 오른쪽의 Info와 Input 아래에 쇼핑객의 공룡 장난감 요청이 표시된 Phoenix 트레이스.](../../../phoenix/img/assets_images_phoenix-docs-images_learn_capture-model-span-input-2026-12.webp)

*스팬 트리에서 ChatAnthropic을 선택하면 Info → Input에서 쇼핑객의 요청을 볼 수 있습니다.*

모델 스팬에서 요청을 찾고 기록된 호출을 살펴볼 수 있으면 완료된 것입니다.

## 다음: 전체 상호작용을 검토하기 쉽게 만들기

이제 개별 모델 호출과 도구 호출을 살펴볼 수 있습니다. [에이전트 스팬 추가하기](add-context-to-traces.md)에서는 쇼핑객의 요청과 전체 답변을 한곳에 모아, 에이전트가 질문에 제대로 답했는지 확인하기 쉽게 만듭니다.
