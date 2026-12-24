<!-- 원문: https://arize.com/docs/phoenix/get-started/get-started-tracing | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 추적 설정하기

고객 지원 에이전트의 OpenAI 호출을 추적하고 Arize Phoenix로 보냅니다. 배경 지식: [트레이스란?](../tracing/concepts-tracing/what-are-traces.md).

실행 중인 Phoenix가 필요합니다. [Phoenix 시작하기](../get-started.md)를 참고하세요. 예제는 OpenAI를 호출하므로 `OPENAI_API_KEY`도 설정하세요.

## 지원 에이전트 작성하기

가장 단순한 형태의 지원 에이전트는 고객 질문마다 OpenAI를 한 번 호출합니다.

=== "Python"

    ```bash
    pip install -U openai
    ```

    다음을 `observe.py`로 저장하세요.

    ```python
    from openai import OpenAI

    client = OpenAI()

    questions = [
        "Where is my order #48213? The tracking page hasn't updated in four days.",
        "I was charged twice for order #51877. Can you refund the second charge?",
        "How do I return a jacket that doesn't fit?",
        "Can I change the delivery address on an order I placed this morning?",
        "My discount code SPRING20 says it has expired, but your email said it is valid until Sunday.",
        "How long does a refund take to reach my credit card?",
        "Do you ship to Canada, and will I pay customs fees?",
        "I cancelled my order an hour after placing it. Why was my card still charged?",
    ]

    for question in questions:
        client.chat.completions.create(
            model="gpt-5-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a customer support agent for an online store. Answer the customer's question.",
                },
                {"role": "user", "content": question},
            ],
        )
    ```

## OpenAI 계측하기

Phoenix를 트레이스 대상으로 등록하고 자동 계측을 켭니다. 직접 하거나 코딩 에이전트에 맡기세요.

=== "Manual"

    Python에서 `auto_instrument=True`는 설치된 모든 [OpenInference](../integrations.md) 패키지를 계측하며, 여기서는 OpenAI입니다. TypeScript에서는 OpenAI 계측을 직접 등록합니다. 트레이스는 OTLP HTTP로 `http://localhost:6006/v1/traces`에 전송됩니다. Phoenix가 다른 곳에서 실행된다면 이 URL을 Phoenix 주소 뒤에 `/v1/traces`를 붙인 값으로 바꾸세요. 로컬 Phoenix에는 API 키가 필요하지 않습니다. Phoenix에 [인증](https://arize.com/docs/phoenix/self-hosting/features/authentication)이 켜져 있다면 **Settings** 페이지에서 키를 만들고 API 키 줄의 주석 처리를 해제하거나, 대신 `PHOENIX_API_KEY`를 설정하세요. 키를 전달하지 않으면 `register`가 이 변수를 읽습니다.

    === "Python"

        ```bash
        pip install -U arize-phoenix-otel openinference-instrumentation-openai
        ```

        다음을 `observe.py`의 맨 위에 추가하세요.

        ```python
        from phoenix.otel import register

        register(
            project_name="support-agent",
            endpoint="http://localhost:6006/v1/traces",
            # api_key="<your-api-key>",  # only if Phoenix has authentication on
            protocol="http/protobuf",
            auto_instrument=True,
        )
        ```

=== "With your coding agent"

    `px setup`은 이 단계를 Claude Code, Codex, Cursor, OpenCode에 넘깁니다. `observe.py` 또는 `app.ts`가 있는 디렉터리에서 실행하세요.

    ```bash
    npx -y @arizeai/phoenix-cli setup \
      --endpoint http://localhost:6006 \
      --project support-agent
    ```

    1. 디렉터리에 커밋하지 않은 변경 사항이 있거나 git 저장소가 아니면 setup이 확인을 요청합니다.
    2. Phoenix에 인증이 켜져 있으면 setup이 API 키를 요청합니다.
    3. Setup이 연결 정보를 `.env.phoenix`에 저장합니다. git 저장소에서는 이 파일을 `.gitignore`에도 추가합니다.
    4. 사용하는 에이전트의 **Hand off to** 항목을 선택합니다. Setup은 `PATH`에서 찾은 에이전트를 나열합니다.
    5. 에이전트가 패키지를 설치하고, 코드에 Phoenix를 등록하고, 코드를 한 번 실행합니다. 이 실행은 OpenAI를 호출합니다.
    6. Phoenix가 트레이스를 받으면 setup이 끝납니다. 1분 안에 트레이스가 도착하지 않으면 setup이 계속 기다릴지 묻습니다.

    계속하기 전에 에이전트가 변경한 내용을 검토하세요. 자체 앱에서는 프로젝트 이름을 지정해 같은 명령을 실행하세요. 다른 선택지, CI에서의 사용, 종료 코드는 [px setup으로 프로젝트 연결하기](../integrations/developer-tools/cli.md#connect-a-project-with-px-setup)를 참고하세요.

## 지원 에이전트 실행하기

코드를 실행하세요. 고객 질문마다 트레이스가 하나씩 생성됩니다.

=== "Python"

    ```bash
    python observe.py
    ```

## 트레이스 살펴보기

Phoenix에서 `support-agent` 프로젝트를 여세요. 질문마다 트레이스가 하나씩 있습니다. 트레이스를 선택하면 스팬에서 프롬프트, 응답, 토큰, 지연 시간을 볼 수 있습니다. LLM 호출 주변의 자체 코드를 추적하려면 [데코레이터](../tracing/how-to-tracing/setup-tracing/instrument.md#1-tracing-a-function) 또는 [`traceChain`](../tracing/how-to-tracing/setup-tracing/instrument.md#1-tracing-a-function)으로 감싸세요.

## 다음 단계

- [실시간 트레이스 평가하기](get-started-project-evaluators.md): 지원 에이전트의 새 답변을 각각 확인하는 평가자를 추가합니다.
- [프로젝트](../tracing/llm-traces/projects.md): 프로젝트의 탭과 각 탭이 보여 주는 내용입니다.
- [빠른 시작 코드](https://github.com/Arize-ai/phoenix/tree/main/examples/docs): 바로 실행할 수 있는 전체 빠른 시작 코드입니다.
