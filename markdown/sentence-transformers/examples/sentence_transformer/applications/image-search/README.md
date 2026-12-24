<!-- 원문: https://www.sbert.net/examples/sentence_transformer/applications/image-search/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 검색

SentenceTransformers는 이미지와 텍스트를 같은 벡터 공간에 임베딩할 수 있는 모델을 제공합니다. 이를 통해 비슷한 이미지를 찾고 **이미지 검색**을 구현할 수 있습니다.

![ImageSearch](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/ImageSearch.png)

## 설치

이미지-텍스트 모델을 사용하려면 [transformers](https://pypi.org/project/transformers/)가 설치되어 있는지 확인하고 최신 PyTorch 버전을 사용하세요(PyTorch 1.7.0에서 테스트함). 이미지-텍스트 모델은 SentenceTransformers 1.0.0 버전에서 추가되었습니다. 이미지-텍스트 모델은 아직 실험 단계입니다.

## 사용법

SentenceTransformers는 다양한 (이미지, 텍스트) 쌍으로 학습한 [OpenAI CLIP 모델](https://github.com/openai/CLIP)의 래퍼를 제공합니다.

```python
from sentence_transformers import SentenceTransformer
from PIL import Image

# Load CLIP model
model = SentenceTransformer("sentence-transformers/clip-ViT-B-32")

# Encode an image:
img_emb = model.encode(Image.open("two_dogs_in_snow.jpg"))

# Encode text descriptions
text_emb = model.encode(
    ["Two dogs in the snow", "A cat on a table", "A picture of London at night"]
)

# Compute similarities
similarity_scores = model.similarity(img_emb, text_emb)
print(similarity_scores)
```

CLIP 모델은 다음에 사용할 수 있습니다.

- 텍스트로 이미지 / 이미지로 텍스트 / 이미지로 이미지 / 텍스트로 텍스트 검색
- 일반 SentenceTransformers 학습 코드를 사용해 자체 이미지와 텍스트 데이터로 파인튜닝할 수 있습니다.

## 예제

- [Image_Search.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/image-search/Image_Search.ipynb)([Colab 버전](https://colab.research.google.com/drive/16OdADinjAg3w3ceZy3-cOR9A-5ZW9BYr?usp=sharing))는 [Unsplash](https://unsplash.com/)의 무료 사진 25,000장으로 **텍스트로 이미지** 검색과 **이미지로 이미지** 검색을 하는 더 큰 예제를 보여 줍니다.
- [image_search_multilingual.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/image-search/image_search_multilingual.ipynb)([Colab 버전](https://colab.research.google.com/drive/1N6woBKL4dzYsHboDNqtv-8gjZglKOZcn?usp=sharing))는 50개 이상의 언어로 텍스트로 이미지를 검색하는 다국어 예제입니다.
- [Image_Clustering.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/image-search/Image_Clustering.ipynb)([Colab 버전](https://colab.research.google.com/drive/1T3gfEF7pkXgPPajNa9ZjurB25B0RJ3_X?usp=sharing))는 **이미지 군집화**를 수행하는 방법을 보여 줍니다. [Unsplash](https://unsplash.com/)의 무료 사진 25,000장에서 비슷한 이미지의 군집을 찾습니다. 군집화의 민감도를 제어할 수 있습니다.
- [Image_Duplicates.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/image-search/Image_Duplicates.ipynb)([Colab 버전](https://colab.research.google.com/drive/1wLiZNedMwlM-FxBVbp3aA353yohV_wJ1?usp=sharing))는 큰 사진 모음에서 중복 이미지와 거의 중복인 이미지를 찾는 방법의 예를 보여 줍니다.
- [Image_Classification.ipynb](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/applications/image-search/Image_Classification.ipynb)([Colab 버전](https://colab.research.google.com/drive/1J0a29kSZ7qJwu2bGqjo1GYRz77v1oWq0?usp=sharing))는 (다국어) 제로샷 이미지 분류 예제입니다.
