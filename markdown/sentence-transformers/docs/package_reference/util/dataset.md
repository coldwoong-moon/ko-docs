<!-- 원문: https://www.sbert.net/docs/package_reference/util/dataset.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# dataset

#### `resolve_ids` {#sentence_transformers.util.dataset.resolve_ids}

```python
resolve_ids(
    lookups: dict[str, Dataset | tuple[Dataset, str] | tuple[Dataset, str, str]],
    keep_columns: list[str] | tuple[str, ...] = DEFAULT_LABEL_COLUMNS,
    max_list_length: int | None = None,
    output_format: Literal['columns', 'lists'] = 'columns',
) -> Callable[[dict[str, Any]], dict[str, Any]]
```

조회 데이터세트와의 조인을 통해 ID 열을 해당 값으로 바꾸는 배치 변환을 만듭니다. 쿼리/문서 ID를 별도의 텍스트(또는 이미지) 데이터세트와 함께 저장하는 IR 데이터세트에 유용합니다. 예: [lightonai/ms-marco-en-bge](https://huggingface.co/datasets/lightonai/ms-marco-en-bge).

입력 열은 행마다 ID 하나(예: `positive_id: str`) 또는 ID 리스트(예: `document_ids: list[str]`)를 가질 수 있으며, 어느 쪽인지는 행 값에서 감지합니다. 조회 데이터세트에 없는 ID가 있으면 배치를 읽을 때 `KeyError`가 발생합니다.

반환된 콜러블을 [`set_transform()`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.set_transform)(지연 실행, 캐싱 없음)에 전달하거나, `batched=True`를 지정한 [`map()`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.map)(즉시 실행, 캐시됨)에 전달하세요. `map`을 사용할 때는 원시 ID 열이 결과에서 제거되도록 `remove_columns=list(lookups)`도 전달하세요. `set_transform`과 달리 `map`은 변환 출력을 그대로 둔 입력 열과 병합하기 때문입니다. 또한 `map`은 데이터세트의 현재 형식으로 변환에 배치를 넘기므로, 먼저 `with_format(None)`으로 형식을 제거하세요.

**매개변수**

- **`lookups`**:

      값으로 바꿀 모든 입력 열에 대한 `{input_col: lookup}`입니다. 여기서 `lookup`은 다음 중 하나입니다.

    - [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset): ID 열(이름이 `id`이거나 `_id`로 끝나는 유일한 열)과 값 열(남은 유일한 열)을 추론합니다. 모호하면 생성 시점에 예외가 발생합니다.
    - `(dataset, id_col)`: ID 열을 명시하고 값 열은 추론합니다.
    - `(dataset, id_col, value_col)`: 모두 명시합니다.

      손실은 배치 열을 위치로 읽으므로 다른 모든 입력 열은 제거합니다(`keep_columns` 제외). 삽입 순서가 출력 열 순서를 결정하므로 앵커(쿼리) 열을 가장 먼저 나열하세요.

- **`keep_columns`**: 값으로 바꾸지 않고 그대로 통과시킬 입력 열입니다. 기본값은 데이터 콜레이터가 기본적으로 인식하는 레이블 열(`label`, `labels`, `score`, `scores`)입니다. 콜레이터의 `valid_label_columns`를 사용자 지정했다면 그에 맞추세요. 없는 열은 무시합니다.
- **`max_list_length`**: 행마다 리스트를 가진 모든 열(ID 리스트와 유지하는 리스트 값 열)을 처음 `max_list_length`개 항목으로 자릅니다. 양의 정수이거나 `None`(기본값, 모두 유지)이어야 합니다. 교사 점수 기준 상위 N개가 아니라 저장된 순서대로 처음 N개를 가져온다는 점에 유의하세요.
- **`output_format`**:

      `"columns"`(기본값)는 각 리스트 열을 번호가 붙은 열(`document_1`, ..., `document_N`)로 펼치며, 행마다 리스트 길이가 같아야 합니다. `"lists"`는 리스트 열을 복수형 이름(`documents: list`) 아래에 중첩된 상태로 유지하며, 행마다 길이가 달라도 됩니다. CrossEncoder 리스트별 학습에는 `"lists"`를 사용하세요.


**반환값**

- ID 열의 배치 딕셔너리를 값으로 바꾼 열의 배치 딕셔너리에 매핑하는 피클 가능한 배치 변환입니다. [`set_transform()`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.set_transform) 또는 `batched=True`를 지정한 [`map()`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.map)에 사용합니다.

예제(KD, LightOn ms-marco-en-bge):

```python
from datasets import load_dataset
from sentence_transformers.util import resolve_ids

train = load_dataset("lightonai/ms-marco-en-bge", "train", split="train")
queries = load_dataset("lightonai/ms-marco-en-bge", "queries", split="train")
documents = load_dataset("lightonai/ms-marco-en-bge", "documents", split="train")

train.set_transform(resolve_ids({
    "query_id": queries,
    "document_ids": documents,
}, max_list_length=32))
# -> rows of {"query": str, "document_1": str, ..., "document_32": str, "scores": list[float]}
```

예제(ID가 있는 트리플렛):

```python
train.set_transform(resolve_ids({
    "query_id": queries,
    "positive_id": documents,
    "negative_id": documents,
}))
# -> rows of {"query": str, "positive": str, "negative": str}
```

예제(CrossEncoder 리스트별 학습, 중첩 리스트):

```python
train.set_transform(resolve_ids({
    "query_id": queries,
    "document_ids": documents,
}, output_format="lists"))
# -> rows of {"query": str, "documents": list[str], "scores": list[float]}
```

예제(스트리밍):

```python
from datasets import Features, Sequence, Value

# Only the train split streams. The lookup datasets are random-access joins, so they
# must stay regular (materialized) Datasets.
train = load_dataset("lightonai/ms-marco-en-bge", "train", split="train", streaming=True)
train = train.map(
    resolve_ids({"query_id": queries, "document_ids": documents}, max_list_length=32),
    batched=True,
    remove_columns=["query_id", "document_ids"],
    features=Features({
        "query": Value("string"),
        **{f"document_{i}": Value("string") for i in range(1, 33)},
        "scores": Sequence(Value("float32")),
    }),
)
# Streaming map cannot infer the output schema, and the trainers require it, so pass
# ``features=`` explicitly.
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/dataset.py#L240-L445)
