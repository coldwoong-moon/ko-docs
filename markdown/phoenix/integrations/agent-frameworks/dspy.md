<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/dspy | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# DSPy

DSPy 모듈과 예측기에 대한 각 호출, 그리고 이들이 LiteLLM을 통해 수행하는 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 체인 및 LLM 스팬 | [DSPy](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-dspy)와 [LiteLLM](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-litellm)용 OpenInference |

[DSPy](https://dspy.ai/)는 모듈식 LLM 파이프라인을 프로그래밍하고 프롬프트와 모델 가중치를 최적화하기 위한 오픈 소스 프레임워크입니다. PyTorch의 `nn.Module`과 같은 방식으로 앱을 모듈로 기술하면, DSPy가 퓨샷 예제를 선택하거나 프롬프트를 생성하거나 모델을 파인튜닝하는 옵티마이저로 모듈을 컴파일합니다. Phoenix는 컴파일된 모듈에 대한 각 호출의 구조를 보여 줍니다.

=== "Python"

    1. **설치**

        !!! info

            DSPy는 일부 모델 호출에 LiteLLM을 사용합니다. LiteLLM용 OpenInference 계측기는 토큰 수 같은 세부 정보를 트레이스에 추가합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-dspy openinference-instrumentation-litellm dspy litellm
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 DSPy와 LiteLLM입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "dspy-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 DSPy 모듈을 호출하세요. `dspy.LM("openai/...")`은 환경에서 `OPENAI_API_KEY`를 읽는 LiteLLM을 통해 OpenAI를 호출합니다. `using_attributes`는 블록 안의 모든 스팬에 세션 ID, 사용자 ID, 메타데이터, 태그, 프롬프트 템플릿 세부 정보를 추가합니다.

        ```python title="app.py"
        import dspy
        from phoenix.otel import using_attributes

        class BasicQA(dspy.Signature):
            """Answer questions with short factoid answers."""

            question = dspy.InputField()
            answer = dspy.OutputField(desc="often between 1 and 5 words")

        lm = dspy.LM("openai/gpt-5.6-terra")
        dspy.configure(lm=lm)

        with using_attributes(
            session_id="my-test-session",
            user_id="my-test-user",
            metadata={
                "test-int": 1,
                "test-str": "string",
                "test-list": [1, 2, 3],
                "test-dict": {
                    "key-1": "val-1",
                    "key-2": "val-2",
                },
            },
            tags=["tag-1", "tag-2"],
            prompt_template_version="v1.0",
            prompt_template_variables={
                "city": "Johannesburg",
                "date": "July 11th",
            },
        ):
            # Define the predictor.
            generate_answer = dspy.Predict(BasicQA)

            # Call the predictor on a particular input.
            pred = generate_answer(question="What is the capital of the united states?")
            print(f"Predicted Answer: {pred.answer}")
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 예측기에 대한 각 호출은 트레이스 하나이며, 예측기와 그 단계에 대한 CHAIN 스팬과 모델 호출에 대한 LLM 스팬이 있습니다. 추적되는 RAG 앱은 [DSPy RAG FastAPI 예제](https://github.com/Arize-ai/openinference/tree/main/python/examples/dspy-rag-fastapi)를 참고하세요.

        [동영상: 계측된 DSPy 사용자 지정 모듈의 트레이스와 스팬.](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/dspy_spans_and_traces.mp4)

## 관련 문서

- **[LiteLLM](../llm-providers/litellm.md)**

- **[OpenAI](../llm-providers/openai.md)**
