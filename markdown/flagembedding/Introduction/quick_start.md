<!-- 원문: https://bge-model.com/Introduction/quick_start.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 빠른 시작

먼저 BGE 임베딩 모델 하나를 불러옵니다.

```python
from FlagEmbedding import FlagAutoModel

model = FlagAutoModel.from_finetuned('BAAI/bge-base-en-v1.5')
```

!!! tip

    Hugging Face에 연결하기 어렵다면 [HF 미러](https://hf-mirror.com/)를 대신 사용할 수 있습니다.

    ```bash
    export HF_ENDPOINT=https://hf-mirror.com
    ```

그런 다음 모델에 문장을 넣어 임베딩을 얻습니다.

```python
sentences_1 = ["I love NLP", "I love machine learning"]
sentences_2 = ["I love BGE", "I love text retrieval"]
embeddings_1 = model.encode(sentences_1)
embeddings_2 = model.encode(sentences_2)
```

임베딩을 얻으면 내적으로 유사도를 계산할 수 있습니다.

```python
similarity = embeddings_1 @ embeddings_2.T
print(similarity)
```
