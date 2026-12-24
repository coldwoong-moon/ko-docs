<!-- 원문: https://docs.ragas.io/en/stable/howtos/migrations/migrate_from_v01_to_v02/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# v0.1에서 v0.2로 마이그레이션

v0.2는 Ragas가 RAG 파이프라인용 평가 라이브러리에서, 직접 만드는 모든 LLM 애플리케이션을 평가하는 데 사용할 수 있는 더 일반적인 라이브러리로 전환하는 출발점입니다. 그래서 기존 워크플로를 깨뜨리는 근본적인 변경을 라이브러리에 적용해야 했습니다. 이 안내서가 전환을 가능한 한 쉽게 만들어 주기를 바랍니다.

## 개요

1. 평가 데이터셋
2. 지표
3. 테스트셋 생성
4. 프롬프트 객체

## 평가 데이터셋

HuggingFace [`Datasets`](https://huggingface.co/docs/datasets/v3.0.1/en/package_reference/main_classes#datasets.Dataset)를 사용하던 방식에서 자체 [`EvaluationDataset`](https://docs.ragas.io/en/stable/references/evaluation_schema/#ragas.dataset_schema.EvaluationDataset)으로 옮겼습니다. 핵심 개념 섹션의 [EvaluationDataset](../../concepts/components/eval_dataset.md)과 [EvaluationSample](../../concepts/components/eval_sample.md)에서 자세한 내용을 읽을 수 있습니다.

다음과 같이 쉽게 변환할 수 있습니다.

```python
from ragas import EvaluationDataset, SingleTurnSample

hf_dataset = ...  # your huggingface evaluation dataset
eval_dataset = EvaluationDataset.from_hf_dataset(hf_dataset)

# save eval dataset
eval_dataset.to_csv("path/to/save/dataset.csv")

# load eva dataset
eval_dataset = EvaluationDataset.from_csv("path/to/save/dataset.csv")
```

## 지표

모든 기본 지표가 여전히 지원되며, 많은 새 지표가 추가되었습니다. 전체 목록은 [문서 페이지](../../concepts/metrics/available_metrics/index.md)를 살펴보세요.

그러나 지표를 사용하는 방법에는 몇 가지 변경 사항이 있습니다.

첫째, 이제 초기화된 버전의 지표를 [`evaluate()`](https://docs.ragas.io/en/stable/references/evaluate/#ragas.evaluation.evaluate)에 사용하는 대신, 원하는 평가자 LLM으로 지표를 초기화하는 것이 좋습니다. 이렇게 하면 어떤 LLM이 어디에 사용되는지에 관한 많은 혼란을 피할 수 있습니다.

```python
from ragas.metrics import (
    faithfullness,
)  # old way, not recommended but still supported till v0.3
from ragas.metrics import Faithfulness

# preffered way
faithfulness_metric = Faithfulness(llm=your_evaluator_llm)
```
둘째, [`metrics.ascore`](https://docs.ragas.io/en/stable/references/metrics/#ragas.metrics.base.Metric.ascore)는 이제 사용 중단되고 [`metrics.single_score`](https://docs.ragas.io/en/stable/references/metrics/#ragas.metrics.base.SingleTurnMetric.single_turn_ascore)로 대체됩니다. 다음과 같이 전환할 수 있습니다.

```python
# create a Single Turn Sample
from ragas import SingleTurnSample

sample = SingleTurnSample(
    user_input="user query",
    response="response from your pipeline",
    retrieved_contexts=["retrieved", "contexts", "from your pipeline"],
)

# Init the metric
from ragas.metrics import Faithfulness

faithfulness_metric = Faithfulness(llm=your_evaluator_llm)
await faithfulness_metric.single_turn_ascore(sample)
```
출력
```
1
```

## 테스트셋 생성

[테스트셋 생성](../../concepts/test_data_generation/rag.md)은 비용 효율이 훨씬 높아지도록 다시 설계되었습니다. 종단 간 워크플로를 사용하고 있었다면 [시작하기](../../getstarted/rag_testset_generation.md)를 확인하세요.

**주목할 만한 변경 사항**

- 새로운 `Knowledge Graph`를 위해 `Docstore`를 제거했습니다
- 전달된 문서를 풍부한 지식 그래프로 변환하는 `Transforms`를 추가했습니다
- `Synthesizer` 객체로 더 다양하게 사용자 지정할 수 있습니다. 문서도 참고하세요.
- 새 워크플로는 비용이 훨씬 저렴하며 중간 상태를 쉽게 저장할 수 있습니다

조금 까다로울 수 있지만, 도움이 필요하면 편하게 채팅하거나 여기에 언급해 주세요. 기꺼이 도와드리겠습니다 🙂

## 프롬프트 객체

모든 프롬프트는 [`BasePrompt`](https://docs.ragas.io/en/stable/references/prompt/#ragas.prompt.base.BasePrompt) 객체를 기반으로 하는 [`PydanticPrompts`](https://docs.ragas.io/en/stable/references/prompt/#ragas.prompt.pydantic_prompt.PydanticPrompt)를 사용하도록 다시 작성되었습니다. 기존 `Prompt` 객체를 사용하고 있다면 새 객체로 업그레이드해야 합니다. 방법은 문서를 확인하세요.

- [새 프롬프트를 만드는 방법에 대한 사용 안내](../customizations/metrics/modifying-prompts-metrics.md)
- [변경 사항에 대한 GitHub PR](https://github.com/vibrantlabsai/ragas/pull/1462)

!!! note "도움이 더 필요하신가요?"

    추가 질문이 있으면 이 [github 이슈](https://github.com/vibrantlabsai/ragas/issues/1486)에 자유롭게 올리거나 [cal.com](https://cal.com/shahul-ragas/30min)으로 연락해 주세요
