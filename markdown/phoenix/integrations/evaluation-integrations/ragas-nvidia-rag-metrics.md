<!-- 원문: https://arize.com/docs/phoenix/integrations/evaluation-integrations/ragas-nvidia-rag-metrics | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Ragas의 NVIDIA RAG 메트릭

Ragas에 있는 NVIDIA의 RAG 메트릭(Answer Accuracy, Context Relevance, Response Groundedness)을 사용해 Phoenix 트레이스를 채점하고 Phoenix 실험에 점수를 매깁니다.

| 언어 | Phoenix의 결과 | 라이브러리 |
| --- | --- | --- |
| Python | 스팬 주석 · 실험 평가 | [ragas](https://pypi.org/project/ragas/) |

NVIDIA의 RAG 평가 메트릭은 [Ragas](https://docs.ragas.io/en/stable/) 안에 전용 모음으로 제공됩니다. [`AnswerAccuracy`](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/nvidia_metrics/)(응답이 참조와 일치하는지), [`ContextRelevance`](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/nvidia_metrics/)(검색된 컨텍스트가 질문을 다루는지), [`ResponseGroundedness`](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/nvidia_metrics/)(응답이 컨텍스트로 뒷받침되는지)입니다. 이 메트릭은 NVIDIA가 공개한 RAG 품질 벤치마크를 따르며 Ragas의 프롬프팅 및 실행 구조를 재사용합니다.

Phoenix와 함께 두 가지 방법으로 사용할 수 있습니다.

- **흐름 1**은 `ResponseGroundedness`로 기존 Phoenix 트레이스를 채점하고 점수를 스팬 주석으로 다시 기록합니다.
- **흐름 2**는 작은 데이터셋을 업로드하고, 같은 메트릭을 평가자로 사용해 Phoenix 실험을 실행하고, 각 실행의 점수를 기록합니다.

도구 호출 정확도와 에이전트 목표 정확도 같은 표준 Ragas 메트릭은 [Ragas 평가 안내](ragas.md)를 참고하세요.

=== "Python"

    1. **설치**

        다음이 필요합니다.

        - Python 3.11 이상
        - [OpenAI Platform](https://platform.openai.com/api-keys)에서 얻은 `OPENAI_API_KEY`. 추적 대상 모델과 NVIDIA 메트릭의 심사 모델에 모두 사용됩니다.
        - 실행 중인 Phoenix 인스턴스. [Phoenix 설정](../../get-started.md)을 참고하세요.

        !!! note

            Ragas 0.4.3 이하는 `langchain-community` 0.4에서 제거된 `langchain_community.chat_models.vertexai`에서 `ChatVertexAI`를 임포트하므로 `import ragas`가 실패합니다. Ragas 0.4.4 이상을 설치하세요. 더 이전의 0.4.x 릴리스를 사용해야 한다면 `langchain-community<0.4`로 고정하세요.

        ```bash
        pip install ragas arize-phoenix-otel arize-phoenix-client openai openinference-instrumentation-openai pandas
        ```

        자격 증명을 설정합니다.

        ```bash
        export PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"
        export OPENAI_API_KEY="<your-openai-api-key>"

        # Only if your Phoenix instance has authentication enabled
        # export PHOENIX_API_KEY="<your-phoenix-api-key>"
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보내고, `auto_instrument=True`는 OpenInference OpenAI 계측기를 켭니다. `PHOENIX_PROJECT_NAME`을 설정하지 않으면 프로젝트 이름은 `nv-ragas-tracing-example-<timestamp>`입니다.

        ```python title="app.py"
        import os
        import time

        from phoenix.otel import register

        TIMESTAMP = int(time.time())
        PROJECT_NAME = os.environ.get("PHOENIX_PROJECT_NAME", f"nv-ragas-tracing-example-{TIMESTAMP}")

        # auto_instrument=True picks up the installed OpenInference OpenAI instrumentor.
        tracer_provider = register(project_name=PROJECT_NAME, auto_instrument=True)
        ```

    3. **앱 실행**

        두 흐름은 같은 설정을 공유합니다. 각 코드 블록은 같은 `app.py`의 한 부분입니다. 각 블록이 앞선 블록의 임포트와 변수를 사용하므로 하나의 Python 세션에서 블록을 순서대로 실행하세요.

        **메트릭을 정의합니다.** 공유 설정은 Ragas의 `llm_factory`를 통해 `gpt-4.1`을 사용하는 NVIDIA의 `ResponseGroundedness` 메트릭(`ragas.metrics.collections`에 있음), 두 흐름이 점수를 매기는 두 행짜리 데이터셋, Phoenix 클라이언트를 만듭니다. Ragas는 버전 이름에 점이 있는 GPT-5 추론 모델에서 `max_tokens`를 `max_completion_tokens`로 다시 매핑하지 않아 모델이 요청을 거부하므로 심사자를 `gpt-4.1`로 고정합니다. `gpt-4.1`은 추론 모델이 아니고, `max_tokens`를 받으며, `temperature=0`에서 결정적입니다.

        ```python title="app.py"
        import asyncio
        import json
        from typing import Any

        import pandas as pd
        from openai import AsyncOpenAI
        from phoenix.client import Client
        from ragas.llms import llm_factory
        from ragas.metrics.collections import ResponseGroundedness

        # NVIDIA ResponseGroundedness scores 0.0–1.0: 1.0 means the response is
        # fully supported by the retrieved context, 0.0 means it isn't.
        ragas_llm = llm_factory(
            "gpt-4.1",
            client=AsyncOpenAI(),
            temperature=0,  # gpt-4.1 is non-reasoning: deterministic judging, accepts max_tokens
        )
        response_groundedness = ResponseGroundedness(llm=ragas_llm)

        # Two-row dataset: row 0 is factual (the answer matches the reference),
        # row 1 is hallucinated. Both flows grade these same rows.
        ROWS = [
            {
                "input": "What is the capital of France?",
                "output": "Paris is the capital of France.",
                "reference": "Paris is the capital and most populous city of France.",
            },
            {
                "input": "What is the capital of France?",
                "output": "Berlin is the capital of France.",
                "reference": "Paris is the capital and most populous city of France.",
            },
        ]

        px_client = Client()
        ```

        흐름 1은 기존 트레이스를 평가합니다.

        **LLM 호출 몇 개를 추적합니다.** 트레이스에 예측 가능한 텍스트가 담기도록 알려진 답변을 그대로 따라 하는 호출을 두 번 수행한 다음, 이 실행에서 만들어진 스팬을 Phoenix에서 다시 가져옵니다.

        ```python title="app.py"
        from datetime import datetime, timezone

        from openai import OpenAI

        # Fetch only the spans of this run, even if the project already has spans.
        started_at = datetime.now(timezone.utc)

        oai = OpenAI()
        for row in ROWS:
            oai.chat.completions.create(
                model="gpt-5.4-mini",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a fact-recall assistant. The user states the "
                            "exact answer to use; reply with that verbatim."
                        ),
                    },
                    {
                        "role": "user",
                        "content": (f"Question: {row['input']}\nAnswer (reply verbatim): {row['output']}"),
                    },
                ],
            )

        tracer_provider.force_flush()
        print(f"Project: {PROJECT_NAME}")

        spans_df = pd.DataFrame()
        for _ in range(12):
            time.sleep(5)
            spans_df = px_client.spans.get_spans_dataframe(
                project_identifier=PROJECT_NAME, start_time=started_at
            )
            if len(spans_df) >= len(ROWS):
                break
        else:
            raise RuntimeError("Spans never appeared after 60s")

        spans_df = spans_df.sort_values("start_time").reset_index(drop=True)
        ```

        **메트릭을 실행합니다.** 메트릭은 `ascore(response=..., retrieved_contexts=[...])`를 직접 노출합니다. 비동기이므로 동기 코드에서는 각 호출을 `asyncio.run(...)`으로 감싸세요. OpenAI 계측기는 전체 응답을 `attributes.output.value`에 JSON으로 기록하므로 코드는 거기에서 메시지 텍스트를 읽습니다.

        ```python title="app.py"
        scores = []
        labels = []
        for i, output_value in enumerate(spans_df["attributes.output.value"]):
            response = json.loads(output_value)
            result = asyncio.run(
                response_groundedness.ascore(
                    response=response["choices"][0]["message"]["content"],
                    retrieved_contexts=[ROWS[i]["reference"]],
                )
            )
            score = float(result.value)
            scores.append(score)
            labels.append("grounded" if score >= 0.5 else "ungrounded")
        ```

        **Phoenix에 평가를 기록합니다.** `log_span_annotations_dataframe`은 스팬 ID를 인덱스로 하고 `score` 열과 `label` 열이 있는 데이터프레임을 읽어 각 행을 해당 스팬에 주석으로 연결합니다.

        ```python title="app.py"
        eval_df = pd.DataFrame(
            {
                "span_id": spans_df["context.span_id"],
                "score": scores,
                "label": labels,
            }
        ).set_index("span_id")

        px_client.spans.log_span_annotations_dataframe(
            dataframe=eval_df,
            annotation_name="nv_response_groundedness",
            annotator_kind="LLM",
        )

        flow1_display = pd.DataFrame(
            {
                "input": [r["input"] for r in ROWS],
                "output": [r["output"] for r in ROWS],
                "score": scores,
            }
        )
        print("Flow 1 results:")
        print(flow1_display.to_string())
        ```

        다음과 같은 출력이 보여야 합니다.

        ```text
        Flow 1 results:
                                    input                            output  score
        0  What is the capital of France?   Paris is the capital of France.    1.0
        1  What is the capital of France?  Berlin is the capital of France.    0.0
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트(위에 출력된 이름)를 여세요. 이제 추적된 각 `ChatCompletion` 스팬에 점수와 `grounded` 또는 `ungrounded` 레이블이 있는 `nv_response_groundedness` 주석이 있습니다.

        !!! note

            Ragas는 OpenAI SDK를 통해 심사 모델을 호출하므로 자동 계측이 심사자 호출도 같은 프로젝트에 추가 `ChatCompletion` 스팬으로 추적합니다. 평가 전에 가져온 두 스팬에만 주석이 달립니다.

    ### 실험 실행하기

    흐름 2는 같은 메트릭을 평가자로 사용해 Phoenix 실험을 실행합니다. 흐름 1 블록 뒤에 다음 블록을 같은 `app.py`에 추가하세요.

    **데이터셋을 만듭니다.**

    ```python title="app.py"
    DATASET_NAME = f"nv-ragas-experiment-example-ds-{TIMESTAMP}"
    dataset = px_client.datasets.create_dataset(
        name=DATASET_NAME,
        dataframe=pd.DataFrame(ROWS),
        input_keys=["input"],
        output_keys=["output"],
        metadata_keys=["reference"],
    )
    print(f"Dataset: {DATASET_NAME}")
    ```

    **태스크를 정의합니다.** 태스크는 각 예제에 저장된 답변을 반환하므로 실험은 흐름 1과 같은 두 응답을 채점합니다. 실제 실험에서는 태스크가 RAG 애플리케이션을 호출합니다.

    ```python title="app.py"
    def task(input: dict[str, Any], expected: dict[str, Any]) -> str:
        return expected["output"]
    ```

    **메트릭을 평가자로 감쌉니다.** Phoenix는 이름으로 평가자 인수를 바인딩합니다. `output`은 태스크의 결과이고 `metadata`는 예제의 메타데이터입니다. `run_experiment`는 평가자를 동기로 호출하므로 래퍼는 메트릭의 `ascore`를 `asyncio.run(...)`으로 감쌉니다. `score`와 `label`이 있는 딕셔너리를 반환하세요.

    ```python title="app.py"
    def nv_response_groundedness_eval(output: Any, metadata: dict[str, Any]) -> dict[str, Any]:
        result = asyncio.run(
            response_groundedness.ascore(
                response=output if isinstance(output, str) else str(output),
                retrieved_contexts=[metadata["reference"]],
            )
        )
        score = float(result.value)
        return {
            "score": score,
            "label": "grounded" if score >= 0.5 else "ungrounded",
        }
    ```

    **실험을 실행합니다.**

    ```python title="app.py"
    from phoenix.client.experiments import run_experiment

    EXPERIMENT_NAME = f"nv-ragas-experiment-example-{TIMESTAMP}"
    experiment = run_experiment(
        dataset=dataset,
        task=task,
        evaluators={"nv_response_groundedness": nv_response_groundedness_eval},
        experiment_name=EXPERIMENT_NAME,
    )
    print(f"Experiment: {EXPERIMENT_NAME}")

    outputs = {run["id"]: run["output"] for run in experiment["task_runs"]}
    flow2_display = pd.DataFrame(
        [
            {
                "output": outputs[ev.experiment_run_id],
                "score": ev.result.get("score"),
                "label": ev.result.get("label"),
            }
            for ev in experiment["evaluation_runs"]
            if isinstance(ev.result, dict)
        ]
    ).sort_values("score", ascending=False, ignore_index=True)
    print("Flow 2 results:")
    print(flow2_display.to_string())
    ```

    다음과 같은 출력이 보여야 합니다.

    ```text
    Flow 2 results:
                                 output  score       label
    0   Paris is the capital of France.    1.0    grounded
    1  Berlin is the capital of France.    0.0  ungrounded
    ```

    Phoenix에서 **Datasets**를 열고 `nv-ragas-experiment-example-ds-<timestamp>`를 선택합니다. 실험 `nv-ragas-experiment-example-<timestamp>`에는 예제마다 실행이 하나씩 나열되며, 각 실행에 `nv_response_groundedness` 점수와 레이블이 있습니다.

## 문제 해결

- **`Skipping a sample by assigning it nan score`.** 심사자 호출이 실패했고(속도 제한, 모델 오류 등) Ragas가 예외를 삼켰습니다. 실제 오류는 이 메시지 위의 경고를 확인하세요.
- **`NotImplementedError: Async evaluator must use async_evaluate`.** `run_experiment`는 평가자를 동기로 실행합니다. 평가자를 `asyncio.run(...)`을 호출하는 일반 `def`로 유지하거나, `async def` 평가자와 함께 `async_run_experiment`를 사용하세요.
- **스팬이 나타나지 않습니다.** `PHOENIX_COLLECTOR_ENDPOINT`가 Phoenix 인스턴스를 가리키는지, 인증이 활성화되어 있다면 `PHOENIX_API_KEY`가 설정되어 있는지 확인하세요.
- **대신 `AnswerAccuracy`나 `ContextRelevance` 사용하기.** `ResponseGroundedness`를 `AnswerAccuracy`(참조 답변 필요)나 `ContextRelevance`(사용자 입력과 검색된 컨텍스트 필요)로 바꾸세요. 나머지 연결은 같습니다. 각 메트릭의 필수 필드는 [Ragas NVIDIA 메트릭 문서](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/nvidia_metrics/)를 참고하세요.

## 관련 문서

- **[Ragas](ragas.md)**
