<!-- 원문: https://bge-model.com/API/evaluation/mkqa/evaluator.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가기

### `MKQAEvaluator` {#FlagEmbedding.evaluation.mkqa.MKQAEvaluator}

```python
class FlagEmbedding.evaluation.mkqa.MKQAEvaluator(
    eval_name: str,
    data_loader: AbsEvalDataLoader,
    overwrite: bool = False,
)
```

기반 클래스: `AbsEvaluator`

MKQA의 평가기 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/evaluator.py#L10-L116)

#### `compute_metrics` {#FlagEmbedding.evaluation.mkqa.MKQAEvaluator.compute_metrics}

```python
@staticmethod
compute_metrics(
    corpus_dict: Dict[str, str],
    qrels: Dict[str, List[str]],
    search_results: Dict[str, Dict[str, float]],
    k_values: List[int],
)
```

QA 태스크의 Recall@k를 계산합니다. QA 태스크에서 재현율의 정의는 IR 태스크에서의 정의와 다릅니다. RocketQA 논문을 참고하세요: https://aclanthology.org/2021.naacl-main.466.pdf

**매개변수**

- **`corpus_dict`** (`Dict[str, str]`): 문서 id와 내용을 담은 말뭉치 딕셔너리입니다.
- **`qrels`** (`Dict[str, List[str]]`): 쿼리와 구절의 관련성입니다.
- **`search_results`** (`Dict[str, Dict[str, float]]`): 평가할 모델의 검색 결과입니다.

**반환값**

- (`dict`): 지표에 대한 모델의 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/evaluator.py#L86-L116)

#### `evaluate_results` {#FlagEmbedding.evaluation.mkqa.MKQAEvaluator.evaluate_results}

```python
evaluate_results(
    search_results_save_dir: str,
    k_values: List[int] = [1, 3, 5, 10, 100, 1000],
)
```

지표를 계산하고 평가 결과를 구합니다.

**매개변수**

- **`search_results_save_dir`** (`str`): 검색 결과를 저장하는 디렉터리입니다.
- **`k_values`** (`List[int], optional`): 컷오프 값입니다. 기본값은 `[1, 3, 5, 10, 100, 1000]`입니다.

**반환값**

- (`dict`): 평가 결과입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/evaluator.py#L35-L84)

#### `get_corpus_embd_save_dir` {#FlagEmbedding.evaluation.mkqa.MKQAEvaluator.get_corpus_embd_save_dir}

```python
get_corpus_embd_save_dir(
    retriever_name: str,
    corpus_embd_save_dir: Optional[str] = None,
    dataset_name: Optional[str] = None,
)
```

말뭉치 임베딩을 저장할 디렉터리를 구합니다.

**매개변수**

- **`retriever_name`** (`str`): 리트리버의 이름입니다.
- **`corpus_embd_save_dir`** (`Optional[str], optional`): 말뭉치 임베딩을 저장할 디렉터리입니다. 기본값은 `None`입니다.
- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.

**반환값**

- (`str`): 말뭉치 임베딩을 저장할 최종 디렉터리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/evaluator.py#L14-L33)
