<!-- 원문: https://bge-model.com/API/evaluation/miracl.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# MIRACL

[MIRACL](https://project-miracl.github.io/)(Multilingual Information Retrieval Across a Continuum of Languages)은 18개 언어에 걸친 검색에 초점을 맞춘 WSDM 2023 Cup 챌린지입니다. 16개 "알려진 언어(known languages)"의 train 세트와 dev 세트, 그리고 2개 "깜짝 언어(surprise languages)"의 dev 세트만을 담은 다국어 검색 데이터세트를 공개했습니다. 주제는 각 언어의 원어민이 만들었으며, 주제와 주어진 문서 목록 사이의 관련성도 이들이 레이블링했습니다. [데이터세트](https://huggingface.co/datasets/miracl/miracl-corpus)는 HuggingFace에서 찾을 수 있습니다.

제공되는 셸 스크립트를 실행하기만 하면 MIRACL에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/miracl/eval_miracl.sh
./examples/evaluation/miracl/eval_miracl.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.miracl \
--eval_name miracl \
--dataset_dir ./miracl/data \
--dataset_names bn hi sw te th yo \
--splits dev \
--corpus_embd_save_dir ./miracl/corpus_embd \
--output_dir ./miracl/search_results \
--search_top_k 1000 \
--rerank_top_k 100 \
--cache_path /root/.cache/huggingface/hub \
--overwrite False \
--k_values 10 100 \
--eval_output_method markdown \
--eval_output_path ./miracl/miracl_eval_results.md \
--eval_metrics ndcg_at_10 recall_at_100 \
--embedder_name_or_path BAAI/bge-m3 \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 \
--cache_dir /root/.cache/huggingface/hub \
--reranker_max_length 1024
```

임베더, 리랭커, 장치, 캐시 디렉터리를 원하는 대로 바꾸세요.
