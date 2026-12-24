<!-- 원문: https://www.sbert.net/docs/sentence_transformer/usage/mteb_evaluation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MTEB로 평가하기

[대규모 텍스트 임베딩 벤치마크(Massive Text Embedding Benchmark, MTEB)](https://github.com/embeddings-benchmark/mteb)는 검색, 분류, 군집화, 재순위화, 의미적 유사도 등 다양한 NLP 작업에서 임베딩 모델을 평가하는 종합 벤치마크 모음입니다.

이 가이드는 학습 후 평가를 위해 SentenceTransformer 모델에 MTEB를 사용하는 방법을 안내합니다. 공개 벤치마크에 과적합될 위험이 있으므로 학습 중에 사용하도록 설계된 것은 *아닙니다*. 학습 중 평가는 [학습 개요의 평가기 절](../training_overview.md#evaluator)을 참고하세요. 모델을 MTEB에 완전히 통합하려면 MTEB 문서의 [리더보드에 모델 추가하기](https://docs.mteb.org/contributing/adding_a_model/) 가이드를 따르면 됩니다.

## 설치

MTEB와 의존성을 설치합니다.

```bash
pip install mteb>=2.0.0
```

## 평가

다음과 같이 MTEB 모음의 개별 작업에서 SentenceTransformer 모델을 평가할 수 있습니다.

```python
import mteb
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Example 1: Run a specific single task
tasks = mteb.get_tasks(tasks=["STS22.v2"], languages=["eng"])
results = mteb.evaluate(model, tasks)
```

!!! note

    기존 모델을 평가한다면 MTEB 팀은 `SentenceTransformer` 대신 `mteb.get_model("{model_name}")`을 사용할 것을 권장합니다. 이렇게 하면 일반적으로 모델 개발자가 MTEB에 구현한 대로 모델을 불러옵니다. 따라서 정규화, 양자화, 프롬프트 등으로 달라질 수 있는 결과를 재현할 수 있습니다. 모델이 `mteb`에 구현되어 있지 않으면 `SentenceTransformer`로 모델을 불러오려고 시도합니다.


사용할 수 있는 작업의 전체 목록은 MTEB 작업 개요에서 확인할 수 있습니다. 예: [STS22.v2](https://embeddings-benchmark.github.io/mteb/overview/available_tasks/semantic-similarity/#sts22v2).

작업 유형, 도메인, 언어 등으로 사용할 수 있는 MTEB 작업을 필터링할 수도 있습니다.
예를 들어 다음 코드는 의료 분야의 영어 검색 작업에서 평가합니다.

```python
import mteb
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Example 2: Run all English retrieval tasks in the medical domain
tasks = mteb.get_tasks(
    task_types=["Retrieval"],
    domains=["Medical"],
    languages=["eng"]
)
results = mteb.evaluate(model, tasks)
```

마지막으로, 미리 정의된 벤치마크에서 평가하는 것이 유용한 경우가 많습니다. 예를 들어 `MTEB(eng, v2)` 벤치마크의 모든 검색 작업을 실행하려면 다음과 같이 합니다.

```python
import mteb
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Example 3: Run the MTEB benchmark for English tasks
benchmark = mteb.get_benchmark("MTEB(eng, v2)")
results = mteb.evaluate(model, benchmark)
```

지원되는 벤치마크의 전체 목록은 [MTEB 벤치마크 문서](https://embeddings-benchmark.github.io/mteb/overview/available_benchmarks/)를 참고하세요.

## 추가 인수

평가를 실행할 때 [`mteb.evaluate`](https://embeddings-benchmark.github.io/mteb/api/evaluation/#mteb.evaluate)의 `encode_kwargs` 매개변수로 `model.encode()`에 인수를 전달할 수 있습니다. 이를 통해 `batch_size`, `truncate_dim`, `normalize_embeddings` 설정 등 임베딩 생성 방식을 사용자 정의할 수 있습니다. 예:

```python
...

results = mteb.evaluate(
    model,
    tasks,
    encode_kwargs={"batch_size": 64, "normalize_embeddings": True}
)
```

또한 SentenceTransformer 모델이 `prompts`를 사용하도록 설정되어 있을 수 있습니다. 모델 설정에 프롬프트가 정의되어 있으면 MTEB가 자동으로 감지해 사용합니다. 작업별 또는 문서/쿼리별 프롬프트는 [프롬프트로 SentenceTransformer 모델 실행하기](https://embeddings-benchmark.github.io/mteb/get_started/usage/running_the_evaluation/#running-sentencetransformer-model-with-prompts)에 관한 MTEB 문서를 읽어 보세요.

## 결과 처리

MTEB는 모든 결과를 디스크에 캐시하므로, 데이터세트를 다시 다운로드하거나 점수를 다시 계산하지 않고도 `mteb.evaluate`를 다시 실행할 수 있습니다. 기본적으로 `~/.cache/mteb`에 저장되며, 환경 변수 `MTEB_CACHE`로 설정할 수 있습니다. `ResultCache` 객체로 캐시를 관리할 수도 있습니다.

```python
import mteb.cache import ResultCache
from sentence_transformers import SentenceTransformer

cache = ResultCache("my_mteb_results_folder")

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
tasks = mteb.get_tasks(tasks=["STS17", "STS22.v2"], languages=["eng"])
results = mteb.evaluate(model, tasks, cache=cache)

for task_results in results:
    # Print the aggregated main scores for each task
    print(f"{task_results.task_name}: {task_results.get_score():.4f} mean {task_results.task.metadata.main_score}")
    """
    STS17: 0.2881 mean cosine_spearman
    STS22.v2: 0.4925 mean cosine_spearman
    """

    # Or e.g. print the individual scores for each split or subset
    print(task_results.only_main_score().to_dict())
```

[결과 저장소](https://github.com/embeddings-benchmark/results)에서 기존 결과를 다운로드하면 이미 있는 결과를 다시 실행하지 않을 수도 있습니다.

```py
import mteb.cache import ResultCache

cache = ResultCache("my_mteb_results_folder")
cache.download_from_remote() # will take a while the first time

# will only rerun missing results
results = mteb.evaluate(
    tasks, 
    model, 
    cache=cache,
    overwrite_strategy="only-missing" # default
)
```

결과를 불러오고 다루는 방법에 관한 자세한 내용은 [MTEB 문서](https://embeddings-benchmark.github.io/mteb/get_started/usage/loading_results/)를 확인하세요.

## 리더보드 제출

모델을 [MTEB 리더보드](https://huggingface.co/spaces/mteb/leaderboard)에 추가하려면 MTEB 문서의 [모델 추가하기](https://embeddings-benchmark.github.io/mteb/contributing/adding_a_model/)를 따라야 합니다.

다음 단계를 따라야 합니다.

1. 모델 메타데이터(이름, 언어, 매개변수 수, 프레임워크, 학습 데이터세트 등)를 [MTEB 저장소](https://github.com/embeddings-benchmark/mteb/tree/main/mteb/models)에 추가합니다.
2. MTEB로 원하는 작업에서 모델을 평가하고 결과를 저장합니다.
2. 결과를 [MTEB 결과 저장소](https://github.com/embeddings-benchmark/results)에 제출합니다.

둘 다 병합되면 하루 뒤 [공식 리더보드](https://huggingface.co/spaces/mteb/leaderboard)에서 모델을 찾을 수 있습니다.
