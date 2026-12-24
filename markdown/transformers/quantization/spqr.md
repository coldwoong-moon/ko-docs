<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/spqr | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SpQR

[SpQR](https://hf.co/papers/2306.03078) 양자화 알고리즘은 희소 이상치가 있는 16x16 타일의 2단계 그룹 3비트 양자화 구조를 사용합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/spqr-diagram.png)


!!! tip

    SpQR로 모델을 양자화하려면 [Vahe1994/SpQR](https://github.com/Vahe1994/SpQR) 저장소를 참고하세요.


[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 SpQR로 양자화된 모델을 불러옵니다.

```python
from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

quantized_model = AutoModelForCausalLM.from_pretrained(
    "elvircrn/Llama-2-7b-SPQR-3Bit-16x16-red_pajama-hf",
    dtype=torch.half,
    device_map="auto"
)
tokenizer = AutoTokenizer.from_pretrained("elvircrn/Llama-2-7b-SPQR-3Bit-16x16-red_pajama-hf")
```
