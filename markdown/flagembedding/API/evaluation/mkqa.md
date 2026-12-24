<!-- 원문: https://bge-model.com/API/evaluation/mkqa.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# MKQA

[MKQA](https://github.com/apple/ml-mkqa)는 유형론적으로 다양한 26개 언어에 걸쳐 정렬된 1만 개의 질문-답변 쌍으로 이루어진 오픈 도메인 질의응답 평가 세트입니다. 쿼리는 \[Google Natural Questions Dataset](https://github.com/google-research-datasets/natural-questions)에서 샘플링했습니다.

데이터세트의 각 예제는 다음과 같은 구조입니다.

```bash
{
    'example_id': 563260143484355911,
    'queries': {
        'en': "who sings i hear you knocking but you can't come in",
        'ru': "кто поет i hear you knocking but you can't come in",
        'ja': '「 I hear you knocking」は誰が歌っていますか',
        'zh_cn': "《i hear you knocking but you can't come in》是谁演唱的",
        ...
    },
    'query': "who sings i hear you knocking but you can't come in",
    'answers': {
        'en': [{
            'type': 'entity',
            'entity': 'Q545186',
            'text': 'Dave Edmunds',
            'aliases': [],
        }],
        'ru': [{
            'type': 'entity',
            'entity': 'Q545186',
            'text': 'Эдмундс, Дэйв',
            'aliases': ['Эдмундс', 'Дэйв Эдмундс', 'Эдмундс Дэйв', 'Dave Edmunds'],
        }],
        'ja': [{
            'type': 'entity',
            'entity': 'Q545186',
            'text': 'デイヴ・エドモンズ',
            'aliases': ['デーブ・エドモンズ', 'デイブ・エドモンズ'],
        }],
        'zh_cn': [{
            'type': 'entity', 
            'text': '戴维·埃德蒙兹 ', 
            'entity': 'Q545186',
        }],
        ...
    },
}
```

제공되는 셸 스크립트를 실행하기만 하면 MKQA에서 모델의 성능을 평가할 수 있습니다.

```bash
chmod +x /examples/evaluation/mkqa/eval_mkqa.sh
./examples/evaluation/mkqa/eval_mkqa.sh
```

또는 다음을 실행합니다.

```bash
python -m FlagEmbedding.evaluation.mkqa \
--eval_name mkqa \
--dataset_dir ./mkqa/data \
--dataset_names en zh_cn \
--splits test \
--corpus_embd_save_dir ./mkqa/corpus_embd \
--output_dir ./mkqa/search_results \
--search_top_k 1000 \
--rerank_top_k 100 \
--cache_path /root/.cache/huggingface/hub \
--overwrite False \
--k_values 20 \
--eval_output_method markdown \
--eval_output_path ./mkqa/mkqa_eval_results.md \
--eval_metrics qa_recall_at_20 \
--embedder_name_or_path BAAI/bge-m3 \
--reranker_name_or_path BAAI/bge-reranker-v2-m3 \
--devices cuda:0 cuda:1 \
--cache_dir /root/.cache/huggingface/hub \
--reranker_max_length 1024
```

임베더, 리랭커, 장치, 캐시 디렉터리를 원하는 대로 바꾸세요.
