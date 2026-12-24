<!-- 원문: https://bge-model.com/API/evaluation/msmarco.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# MSMARCO

[MS Marco](https://microsoft.github.io/msmarco/)(Microsoft MAchine Reading Comprehension)는 대규모의 실제 독해 데이터세트입니다. 정보 검색, 질의응답, 자연어 처리 연구에서 널리 사용됩니다.

제공되는 셸 스크립트를 실행하기만 하면 MS MARCO에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/msmarco/eval_msmarco.sh
./examples/evaluation/msmarco/eval_msmarco.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.msmarco \
--eval_name msmarco \
--dataset_dir ./msmarco/data \
--dataset_names passage \
--splits dev \
--corpus_embd_save_dir ./msmarco/corpus_embd \
--output_dir ./msmarco/search_results \
--search_top_k 1000 \
--rerank_top_k 100 \
--cache_path /root/.cache/huggingface/hub \
--overwrite True \
--k_values 10 100 \
--eval_output_method markdown \
--eval_output_path ./msmarco/msmarco_eval_results.md \
--eval_metrics ndcg_at_10 recall_at_100 \
--embedder_name_or_path BAAI/bge-large-en-v1.5 \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 cuda:2 cuda:3 cuda:4 cuda:5 cuda:6 cuda:7 \
--cache_dir /root/.cache/huggingface/hub \
--reranker_max_length 1024
```

임베더, 리랭커, 장치, 캐시 디렉터리를 원하는 대로 바꾸세요.
