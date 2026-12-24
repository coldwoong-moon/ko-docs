<!-- 원문: https://docs.ragas.io/en/stable/concepts/datasets/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터셋과 실험 결과

AI 시스템을 평가할 때는 보통 두 가지 주요 유형의 데이터를 다룹니다.

1. **평가 데이터셋**: `datasets` 디렉터리 아래에 저장됩니다.
2. **평가 결과**: `experiments` 디렉터리 아래에 저장됩니다.

## 평가 데이터셋

평가용 데이터셋에는 다음이 들어 있습니다.

1. 입력: 시스템이 처리할 입력의 집합입니다.
2. 기대 출력(선택 사항): 주어진 입력에 대해 시스템에서 기대하는 출력 또는 응답입니다.
3. 메타데이터(선택 사항): 데이터셋과 함께 저장할 수 있는 추가 정보입니다.

예를 들어 검색 증강 생성(RAG) 시스템에서는 쿼리(시스템의 입력), 채점 기준(시스템의 출력을 채점하기 위한 것), 쿼리 복잡도 같은 메타데이터가 포함될 수 있습니다.

메타데이터는 데이터셋을 여러 방식으로 잘라 볼 때 특히 유용하며, 다양한 측면에 걸쳐 결과를 분석할 수 있게 해 줍니다. 예를 들어 복잡한 쿼리와 간단한 쿼리에서 시스템의 성능이 어떻게 다른지, 또는 여러 언어를 어떻게 처리하는지 확인하고 싶을 수 있습니다.

## 실험 결과

실험 결과에는 다음이 포함됩니다.

1. 데이터셋의 모든 어트리뷰트.
2. 평가 대상 시스템의 응답.
3. 지표의 결과.
4. 주어진 입력에 대한 시스템 추적을 가리키는 URI 같은 선택적 메타데이터.

예를 들어 RAG 시스템에서는 결과에 쿼리, 채점 기준, 응답, 정확도 점수(지표), 시스템 추적 링크 등이 포함될 수 있습니다.

## Ragas에서 데이터셋 다루기

Ragas는 평가 데이터셋을 다루기 위한 `Dataset` 클래스를 제공합니다. 사용 방법은 다음과 같습니다.

### 데이터셋 만들기

```python
from ragas import Dataset

# Create a new dataset
dataset = Dataset(name="my_evaluation", backend="local/csv", root_dir="./data")

# Add a sample to the dataset
dataset.append(
    {
        "id": "sample_1",
        "query": "What is the capital of France?",
        "expected_answer": "Paris",
        "metadata": {"complexity": "simple", "language": "en"},
    }
)
```

### 기존 데이터셋 불러오기

```python
# Load an existing dataset
dataset = Dataset.load(name="my_evaluation", backend="local/csv", root_dir="./data")
```

### 데이터셋 구조

Ragas의 데이터셋은 유연하며 평가에 필요한 어떤 필드든 담을 수 있습니다. 흔히 쓰는 필드는 다음과 같습니다.

- `id`: 각 샘플의 고유 식별자
- `query` 또는 `input`: AI 시스템의 입력
- `expected_output` 또는 `ground_truth`: 기대 응답(있는 경우)
- `metadata`: 샘플에 대한 추가 정보

### 데이터셋 작성 모범 사례

1. **대표성 있는 샘플**: 데이터셋이 AI 시스템이 마주할 실제 상황을 대표하도록 하세요.

2. **균형 잡힌 분포**: 다양한 난이도, 주제, 엣지 케이스에 걸친 샘플을 포함하세요.

3. **양보다 질**: 품질이 낮은 샘플이 많은 것보다 잘 선별된 고품질 샘플이 적은 편이 낫습니다.

4. **풍부한 메타데이터**: 여러 차원에서 성능을 분석할 수 있도록 관련 메타데이터를 포함하세요.

5. **버전 관리**: 재현성을 보장하기 위해 시간에 따른 데이터셋의 변경을 추적하세요.

## 데이터셋 저장과 관리

### 로컬 저장소

로컬 개발과 작은 데이터셋에는 CSV 파일을 사용할 수 있습니다.

```python
dataset = Dataset(name="my_eval", backend="local/csv", root_dir="./datasets")
```

### 클라우드 저장소

더 큰 데이터셋이나 팀 협업에는 클라우드 백엔드를 고려하세요.

```python
# Google Drive (experimental)
dataset = Dataset(name="my_eval", backend="gdrive", root_dir="folder_id")

# Other backends can be added as needed
```

### 데이터셋 버전 관리

재현 가능한 실험을 위해 데이터셋 버전을 추적하세요.

```python
# Include version in dataset name
dataset = Dataset(name="my_eval_v1.2", backend="local/csv", root_dir="./datasets")
```

## 평가 워크플로와 통합하기

데이터셋은 Ragas 평가 워크플로와 매끄럽게 통합됩니다.

```python
from ragas import experiment, Dataset

# Load your dataset
dataset = Dataset.load(name="my_evaluation", backend="local/csv", root_dir="./data")


# Define your experiment
@experiment()
async def my_experiment(row):
    # Process the input through your AI system
    response = await my_ai_system(row["query"])

    # Return results for metric evaluation
    return {
        **row,  # Include original data
        "response": response,
        "experiment_name": "baseline_v1",
    }


# Run evaluation on the dataset
results = await my_experiment.arun(dataset)
```

이 통합을 사용하면 테스트 데이터(데이터셋)와 평가 결과(실험)를 명확히 분리해 유지할 수 있어, 진행 상황을 추적하고 여러 접근 방식을 비교하기가 쉬워집니다.
