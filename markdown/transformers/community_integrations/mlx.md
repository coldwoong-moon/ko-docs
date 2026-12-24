<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/mlx | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MLX

[MLX](https://ml-explore.github.io/mlx/build/html/index.html)는 Apple silicon에서의 머신러닝을 위한 배열 프레임워크이며 CUDA에서도 동작합니다. Apple silicon에서 배열은 공유 메모리에 머물러 CPU와 GPU 사이의 데이터 복사를 피합니다. 지연 계산으로 그래프 조작과 최적화가 가능합니다. [safetensors](https://huggingface.co/docs/safetensors/en/index)를 네이티브로 지원하므로 Transformers 언어 모델이 MLX에서 직접 실행됩니다.

[mlx-lm](https://github.com/ml-explore/mlx-lm) 라이브러리를 설치하세요.

```bash
pip install mlx-lm transformers
```

모델 아키텍처가 [지원](https://huggingface.co/mlx-community/models)되기만 하면 Hub에서 모든 Transformers 언어 모델을 불러올 수 있습니다. 가중치 변환은 필요하지 않습니다.

```py
from mlx_lm import load, generate

model, tokenizer = load("openai/gpt-oss-20b")
output = generate(
    model,
    tokenizer,
    prompt="The capital of France is",
    max_tokens=100,
)
print(output)
```

## Transformers 통합

- [mlx_lm.load](https://github.com/ml-explore/mlx-lm?tab=readme-ov-file#python-api)는 safetensor 가중치를 불러오고 모델과 토크나이저를 반환합니다.
- MLX는 텐서 이름을 키로 하는 가중치 배열을 불러와 MLX [nn.Module](https://ml-explore.github.io/mlx/build/html/python/nn/module.html#) 매개변수 트리에 매핑합니다. 이는 Transformers 체크포인트가 구성된 방식과 일치합니다.

!!! tip

    MLX와 Transformers의 통합은 양방향입니다. Transformers도 Hub에서 MLX 가중치를 불러와 실행할 수 있습니다.


## 자료

- [MLX](https://ml-explore.github.io/mlx/build/html/index.html) 문서
- MLX LLM 구현이 있는 [mlx-lm](https://github.com/ml-explore/mlx-lm) 저장소
- VLM 구현이 있는 [mlx-vlm](https://github.com/Blaizzy/mlx-vlm) 커뮤니티 라이브러리
