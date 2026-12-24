<!-- 원문: https://bge-model.com/bge/bge_vl.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-VL

BGE-VL은 [MegaPairs](https://github.com/VectorSpaceLab/MegaPairs)로 학습한 멀티모달 검색 모델 시리즈입니다.

BGE-VL에는 경량 CLIP 기반 모델과 더 강력한 LLAVA-NeXT 기반 MLLM 모델이 있습니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-vl-base](https://huggingface.co/BAAI/BGE-VL-base) | 영어 | 150M | 299 MB | 이미지와 텍스트를 위한 경량 멀티모달 임베더 |
| [BAAI/bge-vl-large](https://huggingface.co/BAAI/BGE-VL-large) | 영어 | 428M | 855 MB | 이미지와 텍스트를 위한 대규모 멀티모달 임베더 |
| [BAAI/bge-vl-MLLM-S1](https://huggingface.co/BAAI/BGE-VL-MLLM-S1) | 영어 | 7.57B | 15.14 GB | 합성 이미지 검색에서 SOTA, MegaPairs 데이터세트로 학습 |
| [BAAI/bge-vl-MLLM-S2](https://huggingface.co/BAAI/BGE-VL-MLLM-S2) | 영어 | 7.57B | 15.14 GB | MMEB 학습 세트로 BGE-VL-MLLM-S1을 1에포크 파인튜닝 |
| [BAAI/BGE-VL-v1.5-zs](https://huggingface.co/BAAI/BGE-VL-v1.5-zs) | 영어 | 7.57B | 15.14 GB | 모든 종류의 작업에서 좋은 성능을 내는 더 나은 멀티모달 검색 모델 |
| [BAAI/BGE-VL-v1.5-mmeb](https://huggingface.co/BAAI/BGE-VL-v1.5-mmeb) | 영어 | 7.57B | 15.14 GB | 더 나은 멀티모달 검색 모델로, MMEB 학습 세트로 추가 파인튜닝 |

## BGE-VL-CLIP

base 모델과 large 모델은 CLIP-vit-base-patch16과 CLIP-vit-large-patch14를 기반으로 학습했습니다. 이미지와 텍스트가 합성된 데이터에서는 점수 융합(score-fusion)을 직접 사용해 시각 인코더와 텍스트 인코더의 출력을 더하고 최종 임베딩을 얻습니다.

!!! tip

    이 코드는 transformers==4.45.2에서 잘 동작하며 이 버전을 사용하기를 권장합니다.

transformers로 BGE-VL-CLIP 모델을 쉽게 사용할 수 있습니다.

```python
import torch
from transformers import AutoModel

MODEL_NAME = "BAAI/BGE-VL-base" # or "BAAI/BGE-VL-large"
model = AutoModel.from_pretrained(MODEL_NAME, trust_remote_code=True) # You must set trust_remote_code=True
model.set_processor(MODEL_NAME)
model.eval()

with torch.no_grad():
    query = model.encode(
        images = "./assets/cir_query.png", 
        text = "Make the background dark, as if the camera has taken the photo at night"
    )
    candidates = model.encode(
        images = ["./assets/cir_candi_1.png", "./assets/cir_candi_2.png"]
    )

    scores = query @ candidates.T
print(scores)
```

## BGE-VL-MLLM

멀티모달 대규모 언어 모델(MLLM)은 일반적으로 비전 트랜스포머에 기반한 시각 인코더를 대규모 언어 모델(LLM)에 통합합니다. 이렇게 통합하면 LLM이 이미지 토큰을 직접 처리할 수 있습니다. 그 결과 MLLM은 모든 유형의 입력을 토큰 시퀀스로 변환해 다양한 멀티모달 입력을 효과적으로 다룰 수 있습니다.

BGE-VL-MLLM은 LLaVA1.6을 바탕으로 합니다. LLM 기반 임베딩 모델의 표준 관행에 맞추어, MMRet은 학습과 추론 단계 모두에서 쿼리 입력에 작업별 지시문을 사용해 일반화를 개선합니다. 일반적인 멀티모달 쿼리 입력의 구조는 다음과 같습니다.

$$⟨\text{instruct}⟩{\{task\_ inst\}} \space⟨\text{query}⟩\{q_t\} \{q_i\}\space[\text{EOS}]$$

여기서 ${task\_inst}$는 작업별 지시문, ${qt}$는 입력 쿼리 텍스트, ${qi}$는 입력 쿼리 이미지입니다. MLLM에서 [EOS] 토큰의 정규화된 마지막 은닉 상태를 주어진 입력 시퀀스의 임베딩으로 사용합니다.

```python
import torch
from transformers import AutoModel
from PIL import Image

MODEL_NAME= "BAAI/BGE-VL-MLLM-S1"
model = AutoModel.from_pretrained(MODEL_NAME, trust_remote_code=True)
model.eval()
model.cuda()

with torch.no_grad():
    model.set_processor(MODEL_NAME)

    query_inputs = model.data_process(
        text="Make the background dark, as if the camera has taken the photo at night", 
        images="./assets/cir_query.png",
        q_or_c="q",
        task_instruction="Retrieve the target image that best meets the combined criteria by using both the provided image and the image retrieval instructions: "
    )
    candidate_inputs = model.data_process(
        images=["./assets/cir_candi_1.png", "./assets/cir_candi_2.png"],
        q_or_c="c",
    )

    query_embs = model(**query_inputs, output_hidden_states=True)[:, -1, :]
    candi_embs = model(**candidate_inputs, output_hidden_states=True)[:, -1, :]

    query_embs = torch.nn.functional.normalize(query_embs, dim=-1)
    candi_embs = torch.nn.functional.normalize(candi_embs, dim=-1)

    scores = torch.matmul(query_embs, candi_embs.T)
print(scores)
```

## BGE-VL-v1.5

BGE-VL-v1.5 시리즈는 BGE-VL의 갱신 버전으로, 검색과 멀티모달 이해 모두에서 성능이 향상되었습니다. 이 모델은 MegaPairs 데이터 3천만 건과 추가 자연 및 합성 데이터 1천만 건으로 학습했습니다.

bge-vl-v1.5-zs는 위에서 말한 데이터로만 학습한 제로샷 모델입니다. bge-vl-v1.5-mmeb는 MMEB 학습 세트로 파인튜닝한 버전입니다.

```python
import torch
from transformers import AutoModel
from PIL import Image

MODEL_NAME= "BAAI/BGE-VL-v1.5-mmeb" # "BAAI/BGE-VL-v1.5-zs"

model = AutoModel.from_pretrained(MODEL_NAME, trust_remote_code=True)
model.eval()
model.cuda()

with torch.no_grad():
    model.set_processor(MODEL_NAME)

    query_inputs = model.data_process(
        text="Make the background dark, as if the camera has taken the photo at night", 
        images="../../imgs/cir_query.png",
        q_or_c="q",
        task_instruction="Retrieve the target image that best meets the combined criteria by using both the provided image and the image retrieval instructions: "
    )

    candidate_inputs = model.data_process(
        images=["../../imgs/cir_candi_1.png", "../../imgs/cir_candi_2.png"],
        q_or_c="c",
    )

    query_embs = model(**query_inputs, output_hidden_states=True)[:, -1, :]
    candi_embs = model(**candidate_inputs, output_hidden_states=True)[:, -1, :]

    query_embs = torch.nn.functional.normalize(query_embs, dim=-1)
    candi_embs = torch.nn.functional.normalize(candi_embs, dim=-1)

    scores = torch.matmul(query_embs, candi_embs.T)
print(scores)
```

자세한 내용은 [MegaPairs](https://github.com/VectorSpaceLab/MegaPairs) 저장소를 확인하세요.
