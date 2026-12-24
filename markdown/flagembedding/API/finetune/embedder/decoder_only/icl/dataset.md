<!-- 원문: https://bge-model.com/API/finetune/embedder/decoder_only/icl/dataset.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터세트

## DecoderOnlyEmbedderICLSameDatasetTrainDataset

### `DecoderOnlyEmbedderICLSameDatasetTrainDataset` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLSameDatasetTrainDataset}

```python
class FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLSameDatasetTrainDataset(
    args: DecoderOnlyEmbedderICLDataArguments,
    default_batch_size: int,
    seed: int,
    tokenizer: PreTrainedTokenizer,
    process_index: int = 0,
    num_processes: int = 1,
)
```

기반 클래스: `AbsEmbedderSameDatasetTrainDataset`

icl 모델의 데이터세트 클래스입니다.

**매개변수**

- **`args`** (`DecoderOnlyEmbedderICLDataArguments`): icl 모델의 데이터 인수 클래스입니다.
- **`default_batch_size`** (`int`): 기본 배치 크기입니다.
- **`seed`** (`int`): 사용할 난수 시드입니다.
- **`tokenizer`** (`PreTrainedTokenizer`): 토크나이저입니다.
- **`process_index`** (`int, optional`): 현재 프로세스의 인덱스입니다. 기본값은 0입니다.
- **`num_processes`** (`int, optional`): 전체 프로세스 수입니다. 기본값은 1입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/dataset.py#L17-L197)

### 메서드

### `_create_batch_data` {#FlagEmbedding.finetune.embedder.decoder_only.icl.DecoderOnlyEmbedderICLSameDatasetTrainDataset._create_batch_data}

```python
_create_batch_data(batch_raw_data)
```

쿼리, 문서, 교사 점수를 갖춘 온전한 데이터 배치를 만듭니다.

**매개변수**

- **`batch_raw_data`** (`datasets.Dataset`): 원시 데이터의 한 배치입니다.

**반환값**

- (`List[str]`): 지시문 형식을 적용한 쿼리입니다. List[str]: 지시문 형식을 적용한 문서입니다. List[float]: 모델 증류를 위한 교사 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/dataset.py#L51-L197)

## AbsEmbedderSameDatasetCollator

### `AbsEmbedderSameDatasetCollator` {#FlagEmbedding.finetune.embedder.decoder_only.icl.AbsEmbedderSameDatasetCollator}

```python
class FlagEmbedding.finetune.embedder.decoder_only.icl.AbsEmbedderSameDatasetCollator(
    query_max_len: int = 32,
    passage_max_len: int = 128,
    sub_batch_size: int = -1,
)
```

기반 클래스: `DataCollatorWithPadding`

SameDataset용 EmbedCollator입니다. 이 콜레이터를 사용한 뒤에는 training_args를 다음과 같이 설정해야 합니다.

`training_args.per_device_train_batch_size = 1`

`training_args.dataloader_num_workers = 0    # avoid multi-processing`

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/finetune/embedder/decoder_only/icl/dataset.py#L200-L291)
