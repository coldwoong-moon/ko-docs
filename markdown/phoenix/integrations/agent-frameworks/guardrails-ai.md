<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/guardrails-ai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Guardrails AI

Guardrails AI로 LLM 호출을 검증하는 가드와 그 아래의 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 가드 스팬, 그리고 모델 호출에 대한 LLM 스팬 | Guardrails AI 자체의 OpenInference 스팬, 또는 0.5.1보다 이전의 `guardrails-ai`에는 [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-guardrails) |

=== "Python"

    1. **설치**

        [Guardrails AI](https://www.guardrailsai.com/)는 LLM 애플리케이션에 프로그래밍 가능한 입력 및 출력 검증기를 추가해 모델 상호작용을 안전하고, 구조화되고, 규정을 준수하도록 유지하는 오픈 소스 Python 프레임워크입니다.

        `guardrails-ai` 0.5.1부터 Guardrails는 전역 트레이서 제공자를 통해 OpenInference 어트리뷰트가 있는 자체 가드 스팬을 기록합니다. `openinference-instrumentation-guardrails`는 `guardrails-ai` 0.4.5~0.5.0만 지원합니다. 이 버전 중 하나를 사용한다면 함께 설치하세요. 그러면 `auto_instrument=True`가 켭니다. OpenAI 계측기는 가드가 수행하는 모델 호출을 기록합니다.

        Guardrails Hub 검증기는 `guardrails-ai-<name>`이라는 이름의 PyPI 패키지입니다. 예제는 `TwoWords` 검증기를 `guardrails-ai-two-words`로 설치합니다. `guardrails hub install` 명령은 사용 중단되었습니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai guardrails-ai guardrails-ai-two-words openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `register`는 Guardrails가 스팬을 보내는 전역 트레이서 제공자도 설정합니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "guardrails-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 가드를 실행하세요. 현재 Guardrails 버전은 프롬프트를 `prompt`가 아니라 `messages`로 받습니다. 각 검증기는 `guardrails.hub`가 아니라 해당 `guardrails_ai.<name>` 패키지에서 임포트하세요. 검증기의 `on_fail` 동작을 설정하지 않으면 확인에 실패할 때 `ValidationError`가 발생합니다. OpenAI 클라이언트는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import openai
        from guardrails import Guard, OnFailAction
        from guardrails_ai.two_words import TwoWords

        # A validator raises ValidationError on a failed check unless you set on_fail.
        # FIX replaces the reply with its first two words.
        guard = Guard().use(
            TwoWords(on_fail=OnFailAction.FIX),
        )
        response = guard(
            llm_api=openai.chat.completions.create,
            messages=[{"role": "user", "content": "What is another name for America?"}],
            model="gpt-5.6-terra",
        )

        print(response)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 가드 호출은 트레이스 하나입니다. `guard` 스팬의 스팬 종류는 GUARDRAIL이며, 실행되는 각 단계와 각 검증기에 대한 GUARDRAIL 스팬이 있습니다. OpenAI 계측기는 가드가 수행하는 모델 호출(완성, 채팅 완성, 임베딩)에 대한 LLM 스팬을 추가합니다. 전체 과정은 [Combining Guardrails and Phoenix](https://www.youtube.com/watch?v=gXdBwgVZ_Ho) 동영상을 참고하세요.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Instructor](instructor.md)**
