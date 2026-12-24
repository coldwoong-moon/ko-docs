<!-- 원문: https://bge-model.com/API/evaluation/beir.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BEIR

[BEIR](https://github.com/beir-cellar/beir)(Benchmarking-IR)는 정보 검색을 위한 이질적인(heterogeneous) 평가 벤치마크입니다. NLP 기반 검색 모델의 성능을 평가하기 위해 설계되었으며, 현대 임베딩 모델 연구에서 널리 사용됩니다.

제공되는 셸 스크립트를 실행해 BEIR 벤치마크에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/beir/eval_beir.sh
./examples/evaluation/beir/eval_beir.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.beir \
--eval_name beir \
--dataset_dir ./beir/data \
--dataset_names fiqa arguana cqadupstack \
--splits test dev \
--corpus_embd_save_dir ./beir/corpus_embd \
--output_dir ./beir/search_results \
--search_top_k 1000 \
--rerank_top_k 100 \
--cache_path /root/.cache/huggingface/hub \
--overwrite False \
--k_values 10 100 \
--eval_output_method markdown \
--eval_output_path ./beir/beir_eval_results.md \
--eval_metrics ndcg_at_10 recall_at_100 \
--ignore_identical_ids True \
--embedder_name_or_path BAAI/bge-large-en-v1.5 \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 \
--reranker_max_length 1024 \
```

임베더, 장치, 캐시 디렉터리를 원하는 대로 바꾸세요.
