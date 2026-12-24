<!-- 원문: https://www.sbert.net/docs/package_reference/util/hard_negatives.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# hard_negatives

#### `mine_hard_negatives` {#sentence_transformers.util.hard_negatives.mine_hard_negatives}

```python
mine_hard_negatives(
    dataset: Dataset,
    model: SentenceTransformer,
    anchor_column_name: str | None = None,
    positive_column_name: str | None = None,
    corpus: list[str] | None = None,
    cross_encoder: CrossEncoder | None = None,
    range_min: int = 0,
    range_max: int | None = None,
    max_score: float | None = None,
    min_score: float | None = None,
    absolute_margin: float | None = None,
    relative_margin: float | None = None,
    num_negatives: int = 3,
    sampling_strategy: Literal['random', 'top'] = 'top',
    query_prompt_name: str | None = None,
    query_prompt: str | None = None,
    corpus_prompt_name: str | None = None,
    corpus_prompt: str | None = None,
    include_positives: bool = False,
    output_format: Literal['triplet', 'n-tuple', 'labeled-pair', 'labeled-list'] = 'triplet',
    output_scores: bool = False,
    batch_size: int = 32,
    faiss_batch_size: int = 16384,
    use_faiss: bool = False,
    use_multi_process: list[str] | bool = False,
    verbose: bool = True,
    cache_folder: str | None = None,
    as_triplets: bool | None = None,
    margin: float | None = None,
) -> Dataset
```

(anchor, positive) 쌍의 데이터세트에 어려운 네거티브를 추가하여 (anchor, positive, negative) 트리플렛 또는 (anchor, positive, negative_1, ..., negative_n) 튜플을 만듭니다.

어려운 네거티브 마이닝은 앵커와 유사해 보일 수 있지만 실제로는 그렇지 않은 텍스트인 어려운 네거티브를 추가하여 데이터세트의 품질을 높이는 기법입니다. 어려운 네거티브를 사용하면 그 데이터세트로 학습한 모델의 성능을 높일 수 있습니다.

이 함수는 SentenceTransformer 모델을 사용하여 데이터세트의 입력을 임베딩한 다음, 데이터세트의 각 앵커 입력과 가장 가까운 일치 항목을 찾습니다. 그런 다음 가장 가까운 일치 항목에서 네거티브를 샘플링하며, 선택적으로 CrossEncoder 모델을 사용하여 후보의 점수를 다시 매깁니다.

특정한 지시문 형식의 입력을 기대하는 모델을 위해 프롬프트 형식을 지원합니다.

여러 방법으로 네거티브 후보 선택에 영향을 줄 수 있습니다.

- **range_min**: 네거티브로 고려할 가장 가까운 일치 항목의 최소 순위입니다. 가장 유사한 텍스트를 건너뛰어 실제로는 포지티브인 텍스트를 네거티브로 표시하지 않도록 하는 데 유용합니다.
- **range_max**: 네거티브로 고려할 가장 가까운 일치 항목의 최대 순위입니다. 네거티브를 샘플링할 후보의 수를 제한하는 데 유용합니다. 값이 작을수록 처리가 빨라지지만, 마진이나 max_score 조건을 만족하는 네거티브 후보가 줄어들 수 있습니다.
- **max_score**: 네거티브로 고려할 최대 점수입니다. 앵커와 지나치게 유사한 후보를 건너뛰는 데 유용합니다.
- **min_score**: 네거티브로 고려할 최소 점수입니다. 앵커와 지나치게 유사하지 않은 후보를 건너뛰는 데 유용합니다.
- **absolute_margin**: 어려운 네거티브 마이닝의 절대 마진입니다. 앵커와의 유사도가 포지티브 쌍의 특정 마진 안에 있는 네거티브 후보를 건너뛰는 데 유용합니다. 값 0을 사용하면 네거티브가 항상 포지티브보다 앵커에서 더 멀도록 강제할 수 있습니다.
- **relative_margin**: 어려운 네거티브 마이닝의 상대 마진입니다. 앵커와의 유사도가 포지티브 쌍의 특정 마진 안에 있는 네거티브 후보를 건너뛰는 데 유용합니다. 값이 0.05이면 앵커와의 유사도가 포지티브보다 포지티브 점수 크기의 5% 이상 낮은 네거티브만 유지합니다.
- **sampling_strategy**: 네거티브의 샘플링 전략입니다. "top" 또는 "random"입니다. "top"은 항상 상위 n개의 후보를 네거티브로 샘플링하고, "random"은 마진이나 max_score 조건을 만족하는 후보에서 n개의 네거티브를 무작위로 샘플링합니다.

!!! tip

    훌륭한 [NV-Retriever 논문](https://huggingface.co/papers/2407.15831)은 어려운 네거티브 마이닝의 세부 사항과 이를 효과적으로 사용하는 방법을 이해하는 데 좋은 자료입니다. 특히 이 논문은 다음 설정으로 가장 강력한 성능을 얻습니다.

    ```python
    dataset = mine_hard_negatives(
        dataset=dataset,
        model=model,
        relative_margin=0.05,         # keep negatives at least 5% of the positive score magnitude below the positive
        num_negatives=num_negatives,  # 10 or less is recommended
        sampling_strategy="top",      # "top" means that we sample the top candidates as negatives
        batch_size=batch_size,        # Adjust as needed
        use_faiss=True,               # Optional: Use faiss/faiss-gpu for faster similarity search
    )
    ```

    이는 `TopK-PercPos (95%)` 마이닝 방법에 해당합니다.

**예제**

```python
>>> from sentence_transformers.util import mine_hard_negatives
>>> from sentence_transformers import SentenceTransformer
>>> from datasets import load_dataset
>>> # Load a Sentence Transformer model
>>> model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
>>>
>>> # Load a dataset to mine hard negatives from
>>> dataset = load_dataset("sentence-transformers/natural-questions", split="train")
>>> dataset
Dataset({
    features: ['query', 'answer'],
    num_rows: 100231
})
>>> dataset = mine_hard_negatives(
...     dataset=dataset,
...     model=model,
...     range_min=10,
...     range_max=50,
...     max_score=0.8,
...     relative_margin=0.05,
...     num_negatives=5,
...     sampling_strategy="random",
...     batch_size=128,
...     use_faiss=True,
... )
Batches: 100%|████████████████████████████████████████████████████████████████████████████████████████████████████████████| 588/588 [00:32<00:00, 18.07it/s]
Batches: 100%|████████████████████████████████████████████████████████████████████████████████████████████████████████████| 784/784 [00:08<00:00, 96.41it/s]
Querying FAISS index: 100%|███████████████████████████████████████████████████████████████████████████████████████████████████| 7/7 [00:06<00:00,  1.06it/s]
Negative candidates mined, preparing dataset...
Metric       Positive       Negative     Difference
Count         100,231        487,865
Mean           0.6866         0.4194         0.2752
Median         0.7010         0.4102         0.2760
Std            0.1125         0.0719         0.1136
Min            0.0303         0.1702         0.0209
25%            0.6221         0.3672         0.1899
50%            0.7010         0.4102         0.2760
75%            0.7667         0.4647         0.3590
Max            0.9584         0.7621         0.7073
Skipped 427,503 potential negatives (8.36%) due to the relative_margin of 0.05.
Skipped 978 potential negatives (0.02%) due to the max_score of 0.8.
Could not find enough negatives for 13290 samples (2.65%). Consider adjusting the range_max, range_min, relative_margin and max_score parameters if you'd like to find more valid negatives.
>>> dataset
Dataset({
    features: ['query', 'answer', 'negative'],
    num_rows: 487865
})
>>> dataset[0]
{
    'query': 'when did richmond last play in a preliminary final',
    'answer': "Richmond Football Club Richmond began 2017 with 5 straight wins, a feat it had not achieved since 1995. A series of close losses hampered the Tigers throughout the middle of the season, including a 5-point loss to the Western Bulldogs, 2-point loss to Fremantle, and a 3-point loss to the Giants. Richmond ended the season strongly with convincing victories over Fremantle and St Kilda in the final two rounds, elevating the club to 3rd on the ladder. Richmond's first final of the season against the Cats at the MCG attracted a record qualifying final crowd of 95,028; the Tigers won by 51 points. Having advanced to the first preliminary finals for the first time since 2001, Richmond defeated Greater Western Sydney by 36 points in front of a crowd of 94,258 to progress to the Grand Final against Adelaide, their first Grand Final appearance since 1982. The attendance was 100,021, the largest crowd to a grand final since 1986. The Crows led at quarter time and led by as many as 13, but the Tigers took over the game as it progressed and scored seven straight goals at one point. They eventually would win by 48 points – 16.12 (108) to Adelaide's 8.12 (60) – to end their 37-year flag drought.[22] Dustin Martin also became the first player to win a Premiership medal, the Brownlow Medal and the Norm Smith Medal in the same season, while Damien Hardwick was named AFL Coaches Association Coach of the Year. Richmond's jump from 13th to premiers also marked the biggest jump from one AFL season to the next.",
    'negative': "2018 NRL Grand Final The 2018 NRL Grand Final was the conclusive and premiership-deciding game of the 2018 National Rugby League season and was played on Sunday September 30 at Sydney's ANZ Stadium.[1] The match was contested between minor premiers the Sydney Roosters and defending premiers the Melbourne Storm. In front of a crowd of 82,688, Sydney won the match 21â€“6 to claim their 14th premiership title and their first since 2013. Roosters five-eighth Luke Keary was awarded the Clive Churchill Medal as the game's official man of the match."
}
>>> # To include similarity scores, use output_scores=True
>>> dataset_with_scores = mine_hard_negatives(
...     dataset=dataset,
...     model=model,
...     output_scores=True,
...     # ... other parameters
... )
>>> dataset_with_scores
Dataset({
    features: ['query', 'answer', 'negative', 'scores'],
    num_rows: 487865
})
>>> dataset.push_to_hub("natural-questions-hard-negatives", "triplet-all")
```

**매개변수**

- **`dataset`** (`Dataset`): (anchor, positive) 쌍이 담긴 데이터세트입니다.
- **`model`** (`SentenceTransformer`): 입력을 임베딩하는 데 사용할 SentenceTransformer 모델입니다.
- **`anchor_column_name`** (`str, optional`): `dataset`에서 앵커/쿼리가 있는 열 이름입니다. 기본값은 None이며, 이 경우 `dataset`의 첫 번째 열을 사용합니다.
- **`positive_column_name`** (`str, optional`): `dataset`에서 포지티브 후보가 있는 열 이름입니다. 기본값은 None이며, 이 경우 `dataset`의 두 번째 열을 사용합니다.
- **`corpus`** (`List[str], optional`): `dataset`의 두 번째 열에 더해 네거티브 후보로 사용할 문서입니다. 문자열 리스트 또는 `corpus_dataset["text"]` 같은 데이터세트 열을 받습니다. 기본값은 None이며, 이 경우 `dataset`의 두 번째 열만 네거티브 후보 말뭉치로 사용합니다.
- **`cross_encoder`** (`CrossEncoder, optional`): 점수 필터를 설정하지 않은 경우에도 후보와 포지티브의 점수를 다시 매기는 데 사용할 CrossEncoder 모델입니다. 이 모델의 점수가 후보의 순서를 결정하며, `output_scores=True`이면 반환되는 점수도 결정합니다. 기본값은 None입니다.
- **`range_min`** (`int`): 네거티브로 고려할 가장 가까운 일치 항목의 최소 순위입니다. 음수가 아니어야 합니다. 기본값은 0입니다.
- **`range_max`** (`int, optional`): 네거티브로 고려할 가장 가까운 일치 항목의 최대 순위입니다. `range_min` 이후에 후보가 `num_negatives`개 이상 남아야 합니다. 기본값은 None입니다.
- **`max_score`** (`float, optional`): 네거티브로 고려할 최대 점수입니다. 기본값은 None입니다.
- **`min_score`** (`float, optional`): 네거티브로 고려할 최소 점수입니다. 기본값은 None입니다.
- **`absolute_margin`** (`float, optional`): 어려운 네거티브 마이닝의 절대 마진, 즉 포지티브 유사도와 네거티브 유사도 사이의 최소 거리입니다. 기본값은 None입니다.
- **`relative_margin`** (`float, optional`): 어려운 네거티브 마이닝의 상대 마진, 즉 포지티브 유사도와 네거티브 유사도 사이의 최소 거리를 포지티브 점수 크기에 대한 비율로 나타낸 값입니다. 값이 0.05이면 유사도가 `positive_score - abs(positive_score) * 0.05`보다 큰 네거티브를 버립니다. 기본값은 None입니다.
- **`num_negatives`** (`int`): 샘플링할 네거티브의 수입니다. 1 이상이어야 하고, `range_min`과 `range_max`로 정해지는 후보 구간에 들어가야 합니다. 기본값은 3입니다.
- **`sampling_strategy`** (`Literal["random", "top"]`): 네거티브의 샘플링 전략입니다. "top" 또는 "random"입니다. 기본값은 "top"입니다.
- **`query_prompt_name`** (`Optional[str], optional`): 첫 번째/앵커 데이터세트 열을 인코딩할 때 사용할 미리 정의된 프롬프트의 이름입니다. `model.prompts` 딕셔너리의 키와 일치해야 하며, 이 딕셔너리는 모델 초기화 중에 설정하거나 모델 설정에서 불러올 수 있습니다.

      예를 들어 `query_prompt_name="query"`이고 모델 프롬프트 딕셔너리에 {"query": "query: "}가 있으면, 입력 "What is the capital of France?"는 인코딩 전에 "query: What is the capital of France?"로 변환됩니다. 특정 프롬프트 형식으로 학습하거나 파인튜닝한 모델에 유용합니다.

      `query_prompt`를 제공하면 무시합니다. 기본값은 None입니다.

- **`query_prompt`** (`Optional[str], optional`): 인코딩 중에 첫 번째/앵커 데이터세트 열 앞에 직접 붙일 원시 프롬프트 문자열입니다.

      예를 들어 `query_prompt="query: "`는 입력 "What is the capital of France?"를 "query: What is the capital of France?"로 변환합니다. 프롬프트 로직을 완전히 재정의하고 자체 접두사를 제공하려면 이 매개변수를 사용하세요. 이 값은 `query_prompt_name`보다 우선합니다. 기본값은 None입니다.

- **`corpus_prompt_name`** (`Optional[str], optional`): 말뭉치를 인코딩할 때 사용할 미리 정의된 프롬프트의 이름입니다. 자세한 내용은 `query_prompt_name`을 참고하세요. 기본값은 None입니다.
- **`corpus_prompt`** (`Optional[str], optional`): 인코딩 중에 말뭉치 앞에 직접 붙일 원시 프롬프트 문자열입니다. 자세한 내용은 `query_prompt`를 참고하세요. 기본값은 None입니다.
- **`include_positives`** (`bool`): 네거티브 후보에 포지티브를 포함할지 여부입니다. 이 값을 True로 설정하는 것은 주로 CrossEncoder 모델용 재순위화 평가 데이터세트를 만들 때 유용하며, 이때 1단계 검색 모델에서 (포지티브를 포함한) 전체 순위를 얻는 것이 도움이 될 수 있습니다. 기본값은 False입니다.
- **`output_format`** (`Literal["triplet", "n-tuple", "labeled-pair", "labeled-list"]`): `datasets.Dataset`의 출력 형식입니다. `output_scores=False`(기본값)이면 옵션은 다음과 같습니다.

    - "triplet": (anchor, positive, negative) 트리플렛, 즉 3개 열입니다. [`CachedMultipleNegativesRankingLoss`](../cross_encoder/losses.md#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss) 등에 유용합니다.
    - "n-tuple": (anchor, positive, negative_1, ..., negative_n) 튜플, 즉 2 + num_negatives개 열입니다. [`CachedMultipleNegativesRankingLoss`](../cross_encoder/losses.md#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss) 등에 유용합니다.
    - "labeled-pair": 네거티브의 레이블이 0이고 포지티브의 레이블이 1인 (anchor, document, label) 튜플, 즉 3개 열입니다. [`BinaryCrossEntropyLoss`](../cross_encoder/losses.md#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss) 등에 유용합니다.
    - "labeled-list": 네거티브의 레이블이 0이고 포지티브의 레이블이 1인 (anchor, [doc1, doc2, ..., docN], [label1, label2, ..., labelN]) 튜플, 즉 3개 열입니다. [`LambdaLoss`](../cross_encoder/losses.md#sentence_transformers.cross_encoder.losses.LambdaLoss) 등에 유용합니다.

      기본값은 "triplet"입니다. `output_scores=True`일 때의 출력 형식은 `output_scores`를 참고하세요.

- **`output_scores`** (`bool`): 출력 데이터세트에 유사도 점수를 포함할지 여부입니다. True이면 출력에 점수 필드를 추가합니다. - "triplet" 형식: 쿼리-포지티브 및 쿼리-네거티브 유사도 점수가 담긴 `scores` 열을 추가하여 모두 4개 열이 됩니다. - "n-tuple" 형식: 쿼리-포지티브 쌍과 각 쿼리-네거티브 쌍의 유사도 점수 리스트가 담긴 `scores` 열을 추가하여 모두 3 + num_negatives개 열이 됩니다. [`SparseMarginMSELoss`](../sparse_encoder/losses.md#sentence_transformers.sparse_encoder.losses.SparseMarginMSELoss) 등에 유용합니다. - "labeled-pair" 형식: `label` 열을 `score` 열로 바꿉니다. 레이블은 이진값(포지티브는 1, 네거티브는 0)이지만, 점수에는 모델이나 cross_encoder가 계산한 실제 유사도 점수가 담깁니다. 출력은 3개 열입니다. - "labeled-list" 형식: `labels` 열을 `scores` 열로 바꿉니다. 레이블은 이진값(포지티브는 1, 네거티브는 0)이지만, 점수에는 모델이나 cross_encoder가 계산한 실제 유사도 점수가 담깁니다. 출력은 3개 열입니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 데이터세트를 인코딩할 배치 크기입니다. 기본값은 32입니다.
- **`faiss_batch_size`** (`int`): 상위 k개 유사도 검색에 사용할 쿼리의 배치 크기입니다. FAISS를 사용할 때와 사용하지 않을 때(`use_faiss=False`) 모두 적용되며, 사용하지 않을 때는 중간 유사도 행렬의 크기를 `faiss_batch_size * len(corpus)`로 제한합니다. 기본값은 16384입니다.
- **`use_faiss`** (`bool`): 유사도 검색에 FAISS를 사용할지 여부입니다. 큰 데이터세트에서 권장할 만합니다. `faiss-cpu` 또는 `faiss-gpu` 패키지가 필요합니다. GPU에서 FAISS는 쿼리마다 최대 2048개의 문서를 검색할 수 있으므로, 자동으로 도출되는 `range_max`는 그에 맞게 제한됩니다. 기본값은 False입니다.
- **`use_multi_process`** (`bool | List[str], optional`): 다중 GPU/CPU 처리를 사용할지 여부입니다. True이면 CUDA를 사용할 수 있을 때 모든 GPU를 사용하고, 사용할 수 없을 때는 CPU 프로세스 4개를 사용합니다. ["cuda:0", "cuda:1", ...] 또는 ["cpu", "cpu", "cpu", "cpu"] 같은 PyTorch 장치 리스트를 전달할 수도 있습니다.
- **`verbose`** (`bool`): 통계와 로그를 출력할지 여부입니다. 기본값은 True입니다.
- **`cache_folder`** (`str, optional`): 임베딩을 캐시할 디렉터리 경로입니다. 제공하면 첫 실행 후 이 폴더에 `query_embeddings_{hash}.npy`와 `corpus_embeddings_{hash}.npy`를 저장하고, 이후 호출에서는 이 파일이 있으면 불러와 다시 계산하지 않습니다. 해시는 모델 이름, 쿼리/말뭉치 프롬프트, 쿼리/말뭉치를 기반으로 계산하므로, 프롬프트 인수를 바꾸면 다른 프롬프트의 임베딩을 조용히 반환하는 대신 캐시가 무효화됩니다. 기본값은 None입니다.
- **`as_triplets`** (`bool, optional`): 사용이 중단되었습니다. 대신 `output_format`을 사용하세요. 기본값은 None입니다.
- **`margin`** (`float, optional`): 사용이 중단되었습니다. 대신 `absolute_margin` 또는 `relative_margin`을 사용하세요. 기본값은 None입니다.

**반환값**

- (`Dataset`): 지정한 출력 형식의 데이터세트입니다. `output_scores=False`(기본값)이면 형식은 다음과 같습니다.

    - "triplet": (anchor, positive, negative)
    - "n-tuple": (anchor, positive, negative_1, ..., negative_n)
    - "labeled-pair": (anchor, document, label)
    - "labeled-list": (anchor, [documents], [labels])

     `output_scores=True`이면 형식은 다음과 같습니다.

    - "triplet": (anchor, positive, negative, [scores])
    - "n-tuple": (anchor, positive, negative_1, ..., negative_n, [scores])
    - "labeled-pair": (anchor, document, score)
    - "labeled-list": (anchor, [documents], [scores])


[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/hard_negatives.py#L26-L935)
