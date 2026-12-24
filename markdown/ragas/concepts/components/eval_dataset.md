<!-- 원문: https://docs.ragas.io/en/stable/concepts/components/eval_dataset/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가 데이터셋

평가 데이터셋은 AI 애플리케이션의 성능과 역량을 평가하기 위해 설계된 동질적인 [데이터 샘플](eval_sample.md)의 모음입니다. Ragas에서 평가 데이터셋은 `EvaluationDataset` 클래스로 표현되며, 이 클래스는 평가를 위해 데이터 샘플을 구성하고 관리하는 구조화된 방법을 제공합니다.

- [개요](#overview)
- [SingleTurnSample로 평가 데이터셋 만들기](#creating-an-evaluation-dataset-from-singleturnsamples)
- [Hugging Face Datasets에서 평가 데이터셋 불러오기](#loading-an-evaluation-dataset-from-hugging-face-datasets)

## 개요

### 평가 데이터셋의 구조

평가 데이터셋은 다음으로 구성됩니다.

- **샘플**: [SingleTurnSample](eval_sample.md#singleturnsample) 또는 [MultiTurnSample](eval_sample.md#multiturnsample) 인스턴스의 모음입니다. 각 샘플은 고유한 상호 작용이나 시나리오를 나타냅니다.
- **일관성**: 평가의 일관성을 유지하려면 데이터셋 안의 모든 샘플이 같은 유형(모두 단일 턴 샘플이거나 모두 멀티턴 샘플)이어야 합니다.


### 효과적인 평가 데이터셋 선별 지침

- **명확한 목표 정의하기**: AI 애플리케이션에서 평가하려는 구체적인 측면과 테스트하려는 시나리오를 식별하세요. 이 목표를 반영하는 데이터 샘플을 수집하세요.

- **대표성 있는 데이터 수집하기**: AI 애플리케이션을 포괄적으로 평가할 수 있도록 데이터셋이 다양한 시나리오, 사용자 입력, 기대 응답을 다루게 하세요. 여러 출처에서 데이터를 수집하거나 [합성 데이터를 생성](../../howtos/customizations/index.md#testset-generation)하면 됩니다.

- **품질과 크기**: 의미 있는 통찰을 제공할 만큼 크되 다루기 어려울 정도로 크지는 않은 데이터셋을 목표로 하세요. 데이터가 고품질이며 평가하려는 실제 시나리오를 정확히 반영하도록 하세요.


## SingleTurnSample로 평가 데이터셋 만들기

이 예제에서는 여러 `SingleTurnSample` 인스턴스를 사용해 EvaluationDataset을 만드는 방법을 보여 줍니다. 개별 샘플을 만들고, 이를 데이터셋으로 조립하고, 데이터셋에 기본 작업을 수행하는 과정을 단계별로 살펴보겠습니다.


**1단계:** 필요한 클래스 임포트하기

먼저 모듈에서 SingleTurnSample과 EvaluationDataset 클래스를 임포트합니다.
```python
from ragas import SingleTurnSample, EvaluationDataset
```

**2단계:** 개별 샘플 만들기

개별 평가 샘플을 나타내는 SingleTurnSample 인스턴스를 여러 개 만듭니다.

```python
# Sample 1
sample1 = SingleTurnSample(
    user_input="What is the capital of Germany?",
    retrieved_contexts=["Berlin is the capital and largest city of Germany."],
    response="The capital of Germany is Berlin.",
    reference="Berlin",
)

# Sample 2
sample2 = SingleTurnSample(
    user_input="Who wrote 'Pride and Prejudice'?",
    retrieved_contexts=["'Pride and Prejudice' is a novel by Jane Austen."],
    response="'Pride and Prejudice' was written by Jane Austen.",
    reference="Jane Austen",
)

# Sample 3
sample3 = SingleTurnSample(
    user_input="What's the chemical formula for water?",
    retrieved_contexts=["Water has the chemical formula H2O."],
    response="The chemical formula for water is H2O.",
    reference="H2O",
)
```

**3단계:** EvaluationDataset 만들기

SingleTurnSample 인스턴스의 리스트를 전달해 EvaluationDataset을 만듭니다.

```python
dataset = EvaluationDataset(samples=[sample1, sample2, sample3])
``` 

## Hugging Face Datasets에서 평가 데이터셋 불러오기

실제로는 Hugging Face Datasets 라이브러리 같은 기존 데이터셋 출처에서 평가 데이터셋을 불러오고 싶을 수 있습니다. 다음 예제는 Hugging Face 데이터셋에서 평가 데이터셋을 불러와 EvaluationDataset 인스턴스로 변환하는 방법을 보여 줍니다.

사용자 입력, 검색된 컨텍스트, 응답, 참조처럼 평가에 필요한 필드가 데이터셋에 들어 있는지 확인하세요.

```python
from datasets import load_dataset

dataset = load_dataset("vibrantlabsai/amnesty_qa", "english_v3")
```

데이터셋을 Ragas EvaluationDataset 객체로 불러옵니다.

```python
from ragas import EvaluationDataset

eval_dataset = EvaluationDataset.from_hf_dataset(dataset["eval"])
```
