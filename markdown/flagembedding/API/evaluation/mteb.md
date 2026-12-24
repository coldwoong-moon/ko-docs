<!-- 원문: https://bge-model.com/API/evaluation/mteb.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# MTEB

[MTEB](https://github.com/embeddings-benchmark/mteb)(The Massive Text Embedding Benchmark)는 매우 다양한 NLP 태스크에서 텍스트 임베딩 모델의 성능을 평가하도록 설계된 대규모 평가 프레임워크입니다. 텍스트 임베딩의 평가를 표준화하고 개선하기 위해 도입된 MTEB는 이러한 모델이 다양한 실제 응용에 얼마나 잘 일반화되는지 평가하는 데 매우 중요합니다. 여덟 가지 주요 NLP 태스크와 여러 언어에 걸친 폭넓은 데이터세트를 담고 있으며, 쉬운 평가 파이프라인을 제공합니다. 또한 최신 일류 임베딩 모델의 순위를 담은 잘 알려진 MTEB [리더보드](https://huggingface.co/spaces/mteb/leaderboard)도 운영합니다.

제공되는 셸 스크립트를 실행해 전체 MTEB 벤치마크에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/mteb/eval_mteb.sh
./examples/evaluation/mteb/eval_mteb.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.mteb \
--eval_name mteb \
--output_dir ./mteb/search_results \
--languages eng \
--tasks NFCorpus BiorxivClusteringS2S SciDocsRR \
--eval_output_path ./mteb/mteb_eval_results.json \
--embedder_name_or_path BAAI/bge-large-en-v1.5 \
--devices cuda:7 \
--cache_dir /root/.cache/huggingface/hub
```

임베더, 장치, 캐시 디렉터리를 원하는 대로 바꾸세요.
