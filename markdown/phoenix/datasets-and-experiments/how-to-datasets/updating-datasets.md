<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-datasets/updating-datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 업데이트하기

arize-phoenix-client에서 안정적인 ID를 사용해 기존 데이터셋 예제를 업데이트합니다

Phoenix가 안정적인 ID로 들어오는 행을 기존 예제와 일치시키게 하려면 `create_dataset`에 `example_id_key`를 전달하세요. Phoenix는 행을 최신 데이터셋 버전과 비교하고 최소한의 추가, 편집, 삭제만 적용합니다.

## 안정적인 ID를 사용하는 경우

다음과 같은 경우 `example_id_key`를 사용하세요.

- 예제에 안정적인 ID가 있습니다(예: 데이터베이스의 기본 키나 콘텐츠 해시).
- 기존 예제에 연결된 실험이나 평가의 링크를 잃지 않고 프로덕션 데이터셋을 업데이트하려고 합니다.
- 새 데이터셋 버전이 삭제를 포함해 진실의 원천을 정확히 반영해야 합니다.

예제에 안정적인 ID가 없으면 `example_id_key`를 생략하세요. Phoenix는 각 새 행에 서버가 생성한 ID를 지정합니다. 그런 다음 기존 데이터셋에서 `create_dataset`은 콘텐츠로 행을 일치시킵니다. 행을 편집하면 Phoenix는 새 예제를 만들고 이전 예제를 삭제합니다.

## 기존 데이터셋과 비교하기

`create_dataset`에 `example_id_key`를 전달합니다. Phoenix는 첫 번째 호출에서 데이터셋을 만들고, 이후 호출에서는 들어오는 행을 현재 버전과 비교합니다.

```python
import pandas as pd
from phoenix.client import Client

client = Client()

df = pd.DataFrame([
    {"example_id": "ex-001", "question": "What is 2+2?", "answer": "4"},
    {"example_id": "ex-002", "question": "Name a prime number.", "answer": "7"},
])

dataset = client.datasets.create_dataset(
    name="my-eval-dataset",
    dataframe=df,
    input_keys=["question"],
    output_keys=["answer"],
    example_id_key="example_id",
)

print(dataset.name)           # "my-eval-dataset"
print(dataset.version_id)     # ID of the new version
print(dataset.example_count)  # number of examples in this version
```

`example_id_key`는 `input_keys`, `output_keys`, `metadata_keys`, `split_key`와 겹치면 안 됩니다. 겹치면 Phoenix가 `ValueError`를 발생시킵니다.

## 삭제하지 않고 추가하기

행을 추가하거나 업데이트하되 업로드에 없는 기존 예제는 그대로 두려면 `add_examples_to_dataset`을 사용하세요. `example_id_key`를 사용하면 ID가 기존 예제와 일치하는 들어오는 행이 여전히 그 예제를 업데이트하지만, `create_dataset`과 달리 업로드에 ID가 없다는 이유만으로 행이 삭제되지는 않습니다.

```python
from phoenix.client import Client

client = Client()

new_examples = [
    {"example_id": "ex-003", "question": "What color is the sky?", "answer": "Blue"},
]

dataset = client.datasets.add_examples_to_dataset(
    dataset={"name": "my-eval-dataset"},
    examples=new_examples,
    input_keys=["question"],
    output_keys=["answer"],
    example_id_key="example_id",
)

print(dataset.example_count)
```

## 비교의 의미 체계

기존 데이터셋에 대해 `example_id_key`와 함께 `create_dataset`을 호출하면 Phoenix는 ID로 행을 일치시키고 업로드를 정확히 반영하는 새 버전을 생성합니다.

[다이어그램: example_id_key를 사용한 업로드가 다음 데이터셋 버전을 만드는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/dataset-upsert.html?theme=light&layout=wide&v=2fce2acaf0bdd1db)

각 ID에 대해 다음과 같이 처리합니다.

- **들어오는 ID가 데이터셋에 없음**: 예제가 **생성**됩니다.
- **들어오는 ID가 기존 예제와 일치함**: 콘텐츠가 바뀌었으면 예제가 **업데이트**되고, 그렇지 않으면 기존 예제가 변경 없이 이어집니다.
- **기존 예제가 업로드에 없음**: 새 버전에서 예제가 **삭제**됩니다.

생성, 업데이트, 삭제된 예제만 새 리비전을 받습니다. 변경되지 않은 예제는 이전 버전의 리비전을 유지합니다. 생성, 업데이트, 삭제된 예제가 없으면 Phoenix는 새 버전을 만들지 않으며 호출은 최신 버전을 반환합니다.

비교 후 교체할지 추가만 할지는 호출하는 메서드에 따라 결정됩니다.

| 메서드 | 동작 |
|--------|----------|
| `example_id_key`가 있는 `create_dataset` | 전체 교체 비교. 새 버전이 업로드와 정확히 일치합니다. |
| `example_id_key`가 없는 `create_dataset` | 콘텐츠를 기준으로 한 전체 교체 비교. 기존 예제의 입력, 출력, 메타데이터와 일치하는 행은 그 예제를 유지합니다. 다른 행은 생성되고 업로드에 없는 예제는 삭제됩니다. Phoenix가 새 행의 ID를 생성합니다. |
| `example_id_key`가 있는 `add_examples_to_dataset` | 새 행을 추가하고 ID가 일치하는 행을 업데이트합니다. 업로드에 없는 예제는 보존됩니다. |
| `example_id_key`가 없는 `add_examples_to_dataset` | 콘텐츠가 기존 예제와 일치하지 않는 각 행을 추가하며 Phoenix가 ID를 생성합니다. 기존 예제는 보존됩니다. |

## 이전 서버와의 호환성

비교에는 Phoenix `>= 15.0.0`이 필요합니다. 이전 서버에서는 클라이언트가 일반 생성으로 폴백하고 `UserWarning`을 내보냅니다. 데이터셋이 아직 없으면 폴백이 성공하지만, 같은 이름의 데이터셋이 이미 서버에 있으면 이름 충돌로 생성이 거부됩니다. 비교 후 업데이트 워크플로를 사용하려면 Phoenix `>= 15.0.0`을 실행해야 합니다.

## 반환 값

`create_dataset`과 `add_examples_to_dataset`은 모두 새 버전을 나타내는 `Dataset` 객체를 반환합니다.

| 속성 | 설명 |
|-----------|-------------|
| `id` | 데이터셋 ID. |
| `name` | 데이터셋 이름. |
| `description` | 데이터셋 설명 또는 `None`. |
| `version_id` | 이 호출이 생성한 버전의 ID, 또는 호출이 예제를 변경하지 않았으면 최신 버전의 ID. |
| `example_count` | 이 버전의 예제 수. |
| `examples` | 이 버전에 있는 `DatasetExample` 객체의 목록. |
| `metadata` | 데이터셋 수준의 메타데이터. |
| `created_at` | 데이터셋이 처음 만들어진 시각. |
| `updated_at` | 데이터셋이 마지막으로 업데이트된 시각. |

업로드로 데이터셋이 어떻게 바뀌었는지 계산하려면 `example_count`(또는 `examples`의 ID)를 호출 전에 `client.datasets.get_dataset(dataset="my-eval-dataset")`이 반환한 이전 버전과 비교하세요.

## 다음 단계

- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전으로 관리하고, 테스트하고, 개선합니다.
- [SDK로 실험 실행하기](../how-to-experiments/running-experiments.md): 코드에서 새 버전에 작업과 평가자를 실행합니다.
