<!-- 원문: https://bge-model.com/API/evaluation/airbench.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AIR-Bench

[AIR-Bench](https://github.com/AIR-Bench/AIR-Bench)(Automated heterogeneous Information Retrieval Benchmark)는 정보 검색을 위한 동적인(활발히 업데이트되는) 벤치마크입니다. 현재 벤치마크에는 두 가지 버전이 있습니다. 테스트 데이터는 사람의 개입 없이 LLM이 생성한다는 점에 유의하세요. 덕분에 새로운 도메인의 평가를 더 쉽고 빠르게 업데이트할 수 있습니다. 또한 어떤 모델도 학습 세트에 테스트 데이터를 포함할 수 없게 됩니다.

제공되는 셸 스크립트를 실행해 AIR-Bench에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/air_bench/eval_air_bench.sh
./examples/evaluation/air_bench/eval_air_bench.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.air_bench \
--benchmark_version AIR-Bench_24.05 \
--task_types qa long-doc \
--domains arxiv \
--languages en \
--splits dev test \
--output_dir ./air_bench/search_results \
--search_top_k 1000 \
--rerank_top_k 100 \
--cache_dir /root/.cache/huggingface/hub \
--overwrite False \
--embedder_name_or_path BAAI/bge-m3 \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 \
--model_cache_dir /root/.cache/huggingface/hub \
--reranker_max_length 1024
```

임베더, 리랭커, 장치, 캐시 디렉터리를 원하는 대로 바꾸세요.
