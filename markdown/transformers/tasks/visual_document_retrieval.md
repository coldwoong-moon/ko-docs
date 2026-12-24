<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/visual_document_retrieval | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시각적 문서 검색

문서에 텍스트 외에 차트, 표, 시각 자료가 있으면 멀티모달 데이터가 포함될 수 있습니다. 텍스트 검색 모델만으로는 시각 데이터를 처리할 수 없고 이미지 검색 모델은 세밀함과 문서 처리 기능이 부족하므로, 이런 문서에서 정보를 검색하기는 어렵습니다.

시각적 문서 검색은 멀티모달 검색 증강 생성(RAG)을 포함해 모든 유형의 문서에서 정보를 검색하는 데 도움이 됩니다. 이런 모델은 (이미지로 된) 문서와 텍스트를 받아 둘 사이의 유사도 점수를 계산합니다.

이 가이드는 [ColPali](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/colpali)로 문서를 인덱싱하고 검색하는 방법을 보여 줍니다.

!!! tip

    대규모 사용 사례에서는 벡터 데이터베이스로 문서를 인덱싱하고 검색하는 것이 좋을 수 있습니다.


Transformers와 Datasets가 설치되어 있는지 확인하세요.

```bash
pip install -q datasets transformers
```

UFO 목격과 관련된 문서 데이터세트를 인덱싱합니다. 관심 있는 열이 누락된 예는 걸러 냅니다. 이 데이터세트에는 여러 열이 있으며, 문서의 짧은 요약이 담긴 `specific_detail_query` 열과 문서가 담긴 `image` 열을 사용합니다.

```python
from datasets import load_dataset

dataset = load_dataset("davanstrien/ufo-ColPali")
dataset = dataset["train"]
dataset = dataset.filter(lambda example: example["specific_detail_query"] is not None)
print(dataset)
```

```text
Dataset({
    features: ['image', 'raw_queries', 'broad_topical_query', 'broad_topical_explanation', 'specific_detail_query', 'specific_detail_explanation', 'visual_element_query', 'visual_element_explanation', 'parsed_into_json'],
    num_rows: 2172
})
```

모델과 토크나이저를 불러옵니다.

```python
import torch
from transformers import ColPaliForRetrieval, ColPaliProcessor
from accelerate import Accelerator

device = Accelerator().device

model_name = "vidore/colpali-v1.2-hf"

processor = ColPaliProcessor.from_pretrained(model_name)

model = ColPaliForRetrieval.from_pretrained(
    model_name,
    dtype=torch.bfloat16,
    device_map="auto",
).eval()
```

텍스트 쿼리를 프로세서에 전달하고 모델에서 인덱싱된 텍스트 임베딩을 반환합니다. 이미지-텍스트 검색을 하려면 [`ColPaliProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/colpali#transformers.ColPaliProcessor)의 `text` 매개변수를 `images` 매개변수로 바꾸어 이미지를 전달하세요.

```python
inputs = processor(text="a document about Mars expedition").to(model.device)
with torch.no_grad():
  text_embeds = model(**inputs, return_tensors="pt").embeddings
```

이미지는 오프라인으로 인덱싱하고, 추론 중에는 쿼리 텍스트 임베딩을 반환해 가장 가까운 이미지 임베딩을 얻습니다.

아래와 같이 `map`으로 이미지와 이미지 임베딩을 데이터세트에 써서 저장합니다. 인덱싱된 임베딩이 담긴 `embeddings` 열을 추가합니다. ColPali 임베딩은 저장 공간을 많이 차지하므로 가속기에서 제거하고 CPU에 NumPy 벡터로 저장하세요.

```python
ds_with_embeddings = dataset.map(lambda example: {'embeddings': model(**processor(images=example["image"]).to(device), return_tensors="pt").embeddings.to(torch.float32).detach().cpu().numpy()})
```

온라인 추론을 위해 이미지 임베딩을 배치로 검색하고 가장 관련성이 높은 이미지 k개를 가져오는 함수를 만듭니다. 아래 함수는 주어진 인덱싱된 데이터세트, 텍스트 임베딩, 상위 결과 수, 배치 크기에 대해 데이터세트의 인덱스와 점수를 반환합니다.

```python
def find_top_k_indices_batched(dataset, text_embedding, processor, k=10, batch_size=4):
    scores_and_indices = []

    for start_idx in range(0, len(dataset), batch_size):

        end_idx = min(start_idx + batch_size, len(dataset))
        batch = dataset[start_idx:end_idx]        
        batch_embeddings = [torch.tensor(emb[0], dtype=torch.float32) for emb in batch["embeddings"]]
        scores = processor.score_retrieval(text_embedding.to("cpu").to(torch.float32), batch_embeddings)

        if hasattr(scores, "tolist"):
            scores = scores.tolist()[0]

        for i, score in enumerate(scores):
            scores_and_indices.append((score, start_idx + i))

    sorted_results = sorted(scores_and_indices, key=lambda x: -x[0])

    topk = sorted_results[:k]
    indices = [idx for _, idx in topk]
    scores = [score for score, _ in topk]

    return indices, scores
```

텍스트 임베딩을 생성하고 위의 함수에 전달해 데이터세트 인덱스와 점수를 반환합니다.

```python
with torch.no_grad():
  text_embeds = model(**processor(text="a document about Mars expedition").to(model.device), return_tensors="pt").embeddings
indices, scores = find_top_k_indices_batched(ds_with_embeddings, text_embeds, processor, k=3, batch_size=4)
print(indices, scores)
```

```text
([440, 442, 443],
 [14.370786666870117,
  13.675487518310547,
  12.9899320602417])
```

이미지를 표시해 화성과 관련된 문서를 확인합니다.

```python
for i in indices:
  display(dataset[i]["image"])
```


![Document 1](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/doc_1.png)
![Document 2](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/doc_2.png)
![Document 3](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/doc_3.png)
