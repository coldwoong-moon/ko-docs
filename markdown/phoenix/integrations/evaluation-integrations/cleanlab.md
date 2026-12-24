<!-- 원문: https://arize.com/docs/phoenix/integrations/evaluation-integrations/cleanlab | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Cleanlab

Cleanlab TLM으로 추적된 LLM 응답의 신뢰성에 점수를 매기고, 점수를 스팬 주석으로 Phoenix에 기록합니다.

| 언어 | Phoenix의 결과 | 라이브러리 |
| --- | --- | --- |
| Python | 스팬 주석 | [cleanlab-tlm](https://pypi.org/project/cleanlab-tlm/) |

LLM이 생성한 응답의 신뢰성과 정확성을 보장하는 일은 프로덕션 AI 시스템의 중요한 과제입니다. 품질이 낮은 훈련 데이터, 모호한 레이블, 신뢰할 수 없는 출력은 모델 성능을 떨어뜨리고 신뢰할 수 없는 결과로 이어질 수 있습니다.

[Cleanlab TLM](https://cleanlab.ai/tlm/)은 LLM 응답의 신뢰성을 추정하는 도구입니다. 환각, 모호한 응답, 잠재적인 오해를 감지하는 데 도움이 되는 신뢰도 점수를 제공합니다. 이를 통해 팀은 신뢰할 수 없는 출력에 플래그를 지정하고 AI 시스템의 견고성을 높일 수 있습니다.

Cleanlab의 Trustworthy Language Model(TLM)을 Phoenix와 함께 사용해 품질이 낮은 LLM 응답을 체계적으로 찾고 개선하세요. 자동화된 데이터 품질 평가에 TLM을, 응답 분석에 Phoenix를 활용하면 더 견고하고 신뢰할 수 있는 AI 애플리케이션을 만들 수 있습니다.

워크플로는 세 부분으로 구성됩니다.

* LLM이 생성한 응답의 신뢰성 평가하기.

* Cleanlab TLM으로 신뢰할 수 없는 응답에 점수를 매기고 플래그 지정하기.

* Phoenix를 활용해 응답 평가를 추적하고 시각화하기.

## TLM으로 평가를 생성하는 핵심 구현 단계

아래 코드 블록은 하나의 스크립트 `app.py`의 부분입니다. 순서대로 실행하세요.

1. **의존성 설치, API 키 설정, Phoenix에서 LLM 응답 추적**

    ```bash
    pip install arize-phoenix-client cleanlab-tlm pandas
    ```

    TLM은 환경에서 `CLEANLAB_TLM_API_KEY`를 읽습니다. Phoenix 클라이언트는 `PHOENIX_COLLECTOR_ENDPOINT`를 읽고, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`도 읽습니다.

    ```bash
    export CLEANLAB_TLM_API_KEY="<your-cleanlab-tlm-api-key>"
    export PHOENIX_COLLECTOR_ENDPOINT="http://localhost:6006"
    export PHOENIX_PROJECT_NAME="<your-project-name>"
    ```

    [OpenAI 통합](../llm-providers/openai.md) 등을 사용해 점수를 매길 LLM 호출을 그 프로젝트로 추적하세요.

2. **트레이스 데이터셋 다운로드**

    ```python title="app.py"
    import os

    from phoenix.client import Client

    client = Client()
    spans_df = client.spans.get_spans_dataframe(
        project_identifier=os.environ.get("PHOENIX_PROJECT_NAME", "default")
    )
    spans_df.head()
    ```

3. **트레이스 데이터셋에서 데이터 준비**

    코드는 OpenAI 채팅 완성 스팬을 읽습니다. 첫 번째 입력 메시지는 시스템 프롬프트, 두 번째는 사용자 프롬프트이며, 응답은 첫 번째 선택지입니다.

    ```python title="app.py"
    import json
    from typing import Any

    # Create a new DataFrame with input and output columns
    eval_df = spans_df[["context.span_id", "attributes.input.value", "attributes.output.value"]]
    eval_df = eval_df.set_index("context.span_id")

    # Combine system and user prompts from the traces
    def get_prompt(input_value: Any) -> str:
        if isinstance(input_value, str):
            input_value = json.loads(input_value)
        system_prompt = input_value["messages"][0]["content"]
        user_prompt = input_value["messages"][1]["content"]
        return system_prompt + "\n" + user_prompt

    # Get the responses from the traces
    def get_response(output_value: Any) -> str:
        if isinstance(output_value, str):
            output_value = json.loads(output_value)
        return output_value["choices"][0]["message"]["content"]

    # Create a list of prompts and associated responses
    prompts = [get_prompt(input_value) for input_value in eval_df["attributes.input.value"]]
    responses = [get_response(output_value) for output_value in eval_df["attributes.output.value"]]

    eval_df["prompt"] = prompts
    eval_df["response"] = responses
    ```

4. **TLM 설정과 각 쌍 평가**

    ```python title="app.py"
    from cleanlab_tlm import TLM

    tlm = TLM(options={"log": ["explanation"]})

    # Evaluate each of the prompt, response pairs using TLM
    evaluations = tlm.get_trustworthiness_score(prompts, responses)
    # A list of prompts returns a list of scores
    assert isinstance(evaluations, list)

    # Extract the trustworthiness scores and explanations from the evaluations
    trust_scores = [entry["trustworthiness_score"] for entry in evaluations]
    explanations = [entry.get("log", {}).get("explanation") for entry in evaluations]

    # Add the trust scores and explanations to the DataFrame
    eval_df["score"] = trust_scores
    eval_df["explanation"] = explanations
    ```

5. **Phoenix에 평가 업로드**

    ```python title="app.py"
    eval_df["score"] = eval_df["score"].astype(float)
    eval_df["explanation"] = eval_df["explanation"].astype(str)

    client.spans.log_span_annotations_dataframe(
        dataframe=eval_df,
        annotation_name="Trustworthiness",
        annotator_kind="LLM",
    )
    ```

<iframe src="https://cdn.iframe.ly/OZSLW7W" title=""></iframe>

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[Ragas](ragas.md)**
