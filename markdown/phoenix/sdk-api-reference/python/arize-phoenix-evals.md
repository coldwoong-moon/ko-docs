<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# arize-phoenix-evals

충실도, 정확성, 관련성 등으로 LLM 애플리케이션을 평가하는 도구입니다.

[![PyPI Version](https://img.shields.io/pypi/v/arize-phoenix-evals)](https://pypi.org/project/arize-phoenix-evals/)

Phoenix Evals는 다음을 제공합니다.

* 일반적인 작업(충실도, 정확성, 관련성, 간결성 등)을 위한 내장 평가자
* OpenAI, Anthropic, Google, LiteLLM과 다른 제공자를 지원하는 통합 `LLM` 래퍼
* `async_evaluate_dataframe`(또는 동기 `evaluate_dataframe`)을 사용한 pandas DataFrame 배치 평가
* `create_evaluator` 데코레이터나 `ClassificationEvaluator`를 통한 사용자 지정 평가자 생성
* 평가자 정확도를 테스트하기 위한 벤치마크 데이터셋

## 설치

```sh
pip install arize-phoenix-evals
```

선택한 제공자의 LLM 벤더 SDK를 설치하세요.

```sh
pip install openai  # or anthropic, google-genai, litellm, etc.
```

## 빠른 예제

```python
import os
from phoenix.evals import LLM, async_evaluate_dataframe
from phoenix.evals.metrics import RetrievalRelevanceEvaluator

os.environ["OPENAI_API_KEY"] = "<your-openai-key>"

llm = LLM(provider="openai", model="gpt-4o")
relevance_evaluator = RetrievalRelevanceEvaluator(llm=llm)

# DataFrame must have columns matching the evaluator's input fields: 'input' and 'context'
results_df = await async_evaluate_dataframe(
    dataframe=df,
    evaluators=[relevance_evaluator],
    concurrency=10,
)
```

## 핵심 API

| 심볼 | 설명 |
| :----- | :---------- |
| `LLM(provider=..., model=...)` | 지원되는 모든 제공자를 위한 통합 LLM 래퍼 |
| `DecisionModel(provider=..., model=...)` | 분류를 위한 OpenAI 또는 TypeSafe AI 결정 모델. [제공자 설정](../../evaluation/how-to-evals/configuring-the-decision-model.md#python-configuration)을 참고하세요. |
| `evaluate_dataframe(dataframe, evaluators)` | DataFrame에 대해 평가자를 실행합니다(동기) |
| `async_evaluate_dataframe(dataframe, evaluators)` | 동시성을 제어하는 비동기 변형 |
| `create_evaluator(name, kind=...)` | 함수를 `Evaluator`로 바꾸는 데코레이터 |
| `ClassificationEvaluator(name, prompt_template, llm, choices)` | LLM 심사자 작업을 위한 사용자 지정 분류 평가자 |
| `bind_evaluator(evaluator, input_mapping)` | 필드 매핑을 평가자에 바인딩합니다 |

같은 입력에 대해 여러 분류 질문을 하려면 `Criterion` 정의의 리스트를 `choices`로 전달하세요. 예제와 결과 처리 방법은 [여러 기준 평가하기](../../evaluation/how-to-evals/multiple-criteria.md)를 참고하세요.

## 내장 평가자

내장 평가자는 `phoenix.evals.metrics`에 있습니다. 분류 평가자는 `LLM` 또는 `DecisionModel`을 `llm`으로 받습니다. 코드 기반 평가자는 모델 없이 실행됩니다.

| 평가자 | 입력 필드 | 레이블 |
| :-------- | :----------- | :----- |
| `FaithfulnessEvaluator` | `input`, `output`, `context` | faithful / unfaithful |
| `CorrectnessEvaluator` | `input`, `output` | correct / incorrect |
| `RetrievalRelevanceEvaluator` | `input`, `context` | relevant / irrelevant |
| `ConcisenessEvaluator` | `input`, `output` | concise / verbose / too_concise |
| `RefusalEvaluator` | `input`, `output` | refusal / no_refusal |
| `ToolSelectionEvaluator` | `input`, `output`, `tool_name`, `expected_tool` | correct / incorrect |
| `ToolInvocationEvaluator` | `input`, `tool_name`, `tool_call_args` | correct / incorrect |
| `ToolResponseHandlingEvaluator` | `input`, `tool_response`, `output` | good / bad |
| `exact_match` | `output`, `expected` | (코드 기반, LLM 없음) |
| `MatchesRegex(pattern=...)` | `output` | (코드 기반, LLM 없음) |

LLM 평가에 대해 더 알아보려면 [평가 빠른 시작](https://arize.com/docs/phoenix/evaluation/evals)을 참고하세요.

---

## 레퍼런스 문서

- **[전체 API 레퍼런스](https://arize-phoenix.readthedocs.io/projects/evals/)**

    평가자, 지표, LLM 분류에 대한 전체 API 문서
