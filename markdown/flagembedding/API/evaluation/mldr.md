<!-- 원문: https://bge-model.com/API/evaluation/mldr.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# MLDR

[MLDR](https://huggingface.co/datasets/Shitao/MLDR)은 Wikipedia, Wudao, mC4를 바탕으로 만든 다국어 장문서 검색(Multilingual Long-Document Retrieval) 데이터세트로, 유형론적으로 다양한 13개 언어를 다룹니다. 구체적으로는 Wikipedia, Wudao, mC4 데이터세트에서 긴 글을 샘플링하고 그 안에서 단락을 무작위로 고릅니다. 그런 다음 GPT-3.5로 이 단락에 기반한 질문을 생성합니다. 생성된 질문과 샘플링한 글이 데이터세트의 새로운 텍스트 쌍이 됩니다.

`train` 세트의 예는 다음과 같습니다.

```bash
{
    'query_id': 'q-zh-<...>', 
    'query': '...', 
    'positive_passages': [
        {
            'docid': 'doc-zh-<...>',
            'text': '...'
        }
    ],
    'negative_passages': [
        {
            'docid': 'doc-zh-<...>',
            'text': '...'
        },
        ...
    ]
}
```

`dev` 세트와 `test` 세트의 예는 다음과 같습니다.

```bash
{
    'query_id': 'q-zh-<...>', 
    'query': '...', 
    'positive_passages': [
        {
            'docid': 'doc-zh-<...>',
            'text': '...'
        }
    ],
    'negative_passages': []
}
```

`corpus`의 예는 다음과 같습니다.

```bash
{
    'docid': 'doc-zh-<...>', 
    'text': '...'
}
```

제공되는 셸 스크립트를 실행하기만 하면 MLDR에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/mldr/eval_mldr.sh
./examples/evaluation/mldr/eval_mldr.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.mldr \
--eval_name mldr \
--dataset_dir ./mldr/data \
--dataset_names hi \
--splits test \
--corpus_embd_save_dir ./mldr/corpus_embd \
--output_dir ./mldr/search_results \
--search_top_k 1000 \
--rerank_top_k 100 \
--cache_path /root/.cache/huggingface/hub \
--overwrite False \
--k_values 10 100 \
--eval_output_method markdown \
--eval_output_path ./mldr/mldr_eval_results.md \
--eval_metrics ndcg_at_10 \
--embedder_name_or_path BAAI/bge-m3 \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 \
--cache_dir /root/.cache/huggingface/hub \
--embedder_passage_max_length 8192 \
--reranker_max_length 8192
```

임베더, 리랭커, 장치, 캐시 디렉터리의 인수를 원하는 대로 바꾸세요.
