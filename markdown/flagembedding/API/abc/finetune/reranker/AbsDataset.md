<!-- 원문: https://bge-model.com/API/abc/finetune/reranker/AbsDataset.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsDataset

## AbsRerankerTrainDataset

### `AbsRerankerTrainDataset` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerTrainDataset}

```python
class FlagEmbedding.abc.finetune.reranker.AbsRerankerTrainDataset(
    args: AbsRerankerDataArguments,
    tokenizer: PreTrainedTokenizer,
)
```

기반 클래스: `Dataset`

리랭커 학습 데이터세트의 추상 클래스입니다.

**매개변수**

- **`args`** (`AbsRerankerDataArguments`): 데이터 인수입니다.
- **`tokenizer`** (`PreTrainedTokenizer`): 사용할 토크나이저입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L24-L179)

### 메서드

### `create_one_example` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerTrainDataset.create_one_example}

```python
create_one_example(qry_encoding: str, doc_encoding: str)
```

쿼리와 문서 쌍을 인코딩하고 모델에 맞게 준비해 입력 예제 하나를 만듭니다.

**매개변수**

- **`qry_encoding`** (`str`): 인코딩할 쿼리입니다.
- **`doc_encoding`** (`str`): 인코딩할 문서입니다.

**반환값**

- (`dict`): 토큰화하고 준비를 마쳐 모델이 바로 사용할 수 있는 입력을 담은 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L107-L127)

### `_load_dataset` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerTrainDataset._load_dataset}

```python
_load_dataset(file_path: str)
```

경로에서 데이터세트를 로드합니다.

**매개변수**

- **`file_path`** (`str`): 데이터세트를 로드할 경로입니다.

**예외**

- **`ValueError`**:

      학습 데이터의 특성에서 `pos_scores`와 `neg_scores`를 찾을 수 없습니다.


**반환값**

- (`datasets.Dataset`): 로드한 HF 데이터세트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L56-L83)

### `_shuffle_text` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerTrainDataset._shuffle_text}

```python
_shuffle_text(text)
```

입력 텍스트를 섞습니다.

**매개변수**

- **`text`** (`str`): 입력 텍스트입니다.

**반환값**

- (`str`): 섞은 텍스트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L85-L102)

## AbsRerankerCollator

### `AbsRerankerCollator` {#FlagEmbedding.abc.finetune.reranker.AbsRerankerCollator}

```python
class FlagEmbedding.abc.finetune.reranker.AbsRerankerCollator(
    query_max_len: int = 32,
    passage_max_len: int = 128,
)
```

기반 클래스: `DataCollatorWithPadding`

추상 리랭커 콜레이터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L181-L212)

## AbsLLMRerankerTrainDataset

### `AbsLLMRerankerTrainDataset` {#FlagEmbedding.abc.finetune.reranker.AbsLLMRerankerTrainDataset}

```python
class FlagEmbedding.abc.finetune.reranker.AbsLLMRerankerTrainDataset(
    args: AbsRerankerDataArguments,
    tokenizer: PreTrainedTokenizer,
)
```

기반 클래스: `AbsRerankerTrainDataset`

LLM 리랭커 학습 데이터세트의 추상 클래스입니다.

**매개변수**

- **`args`** (`AbsRerankerDataArguments`): 데이터 인수입니다.
- **`tokenizer`** (`PreTrainedTokenizer`): 사용할 토크나이저입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L214-L342)

## AbsLLMRerankerCollator

### `AbsLLMRerankerCollator` {#FlagEmbedding.abc.finetune.reranker.AbsLLMRerankerCollator}

```python
class FlagEmbedding.abc.finetune.reranker.AbsLLMRerankerCollator(
    query_max_len: int = 32,
    passage_max_len: int = 128,
)
```

기반 클래스: `DataCollatorForSeq2Seq`

List[Tuple[encode_qry, encode_psg]]를 List[qry], List[psg]로 변환해 배치를 실제 콜레이터에 따로 전달하는 래퍼입니다. 데이터의 세부 사항을 모델이 신경 쓰지 않도록 추상화합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/reranker/AbsDataset.py#L345-L407)
