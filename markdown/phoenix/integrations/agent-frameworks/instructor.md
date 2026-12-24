<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/instructor | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Instructor

Instructor가 수행하는 구조화된 출력 호출을 그 아래의 제공자 SDK 모델 호출과 함께 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | Instructor 및 LLM 스팬 | [Instructor](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-instructor)와 [OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai)용 OpenInference |

=== "Python"

    1. **설치**

        [Instructor](https://python.useinstructor.com/)는 Pydantic 모델로 검증된 구조화된 출력을 LLM에서 얻는 라이브러리입니다. Instructor가 호출하는 모델 SDK의 OpenInference 계측기도 설치하세요. 이 예제는 OpenAI를 사용하므로 `openinference-instrumentation-openai`를 설치합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-instructor openinference-instrumentation-openai instructor openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Instructor와 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "my-llm-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 Instructor를 사용하세요. OpenAI 클라이언트는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        import instructor
        from openai import OpenAI
        from pydantic import BaseModel

        # Define your desired output structure
        class UserInfo(BaseModel):
            name: str
            age: int

        # Patch the OpenAI client
        client = instructor.from_openai(OpenAI())

        # Extract structured data from natural language
        user_info = client.chat.completions.create(
            model="gpt-5.6-terra",
            reasoning_effort="none",
            response_model=UserInfo,
            messages=[{"role": "user", "content": "John Doe is 30 years old."}],
        )

        print(user_info.name)
        # > John Doe
        print(user_info.age)
        # > 30
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 Instructor 호출은 트레이스 하나이며 그 아래에 모델 호출의 LLM 스팬이 있습니다. 기반 모델의 모든 호출(완성, 채팅 완성, 임베딩)이 Phoenix에 나타납니다.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**
