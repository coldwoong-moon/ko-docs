<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/kernel_doc/overview | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 커널

PyTorch 연산은 범용적입니다. 하드웨어 공급업체와 커뮤니티는 특정 플랫폼에서 더 빠르게 실행되는 특화된 구현을 만듭니다. 이런 최적화된 커널을 설치하려면 컴파일러 버전, CUDA 툴킷, 플랫폼별 빌드를 맞추어야 하므로 쉽지 않습니다.

| 플랫폼 | 지원되는 디바이스 |
| :--- | :--- |
| NVIDIA GPU(CUDA) | 컴퓨트 기능(compute capability)이 7.0 이상인 최신 아키텍처(Volta, Turing, Ampere, Hopper, Blackwell) |
| AMD GPU(ROCm) | ROCm이 지원하는 디바이스와 호환 |
| Apple Silicon(Metal) | M 시리즈 칩(M1, M2, M3, M4 이상) |
| Intel GPU(XPU) | Intel Data Center GPU Max 시리즈와 호환 디바이스 |

[Kernels](https://huggingface.co/docs/kernels/index)는 미리 컴파일된 바이너리를 [Hub](https://huggingface.co/kernels-community)를 통해 배포해 이 문제를 해결합니다. 런타임에 플랫폼을 감지하고 올바른 바이너리를 자동으로 불러옵니다.

`use_kernels=True`이면 Transformers는 최적화된 커널 구현을 사용할 수 있는 레이어를 식별합니다. 시작 시간을 줄이기 위해 필요할 때만 Hub에서 커널을 내려받아 [캐시](../installation.md#cache-directory)합니다. 커널은 어텐션, 정규화, 융합 연산처럼 계산 집약적인 연산을 가속합니다.

모든 연산에 커널 구현이 있는 것은 아닙니다. 사용할 수 있는 커널이 없으면 라이브러리는 표준 PyTorch로 폴백합니다.

## 결정성

일부 커널은 연산 순서 변경이나 누적 전략 때문에 PyTorch와 약간 다른 결과를 냅니다. 이런 차이는 기능적으로 동등하지만 재현성에 영향을 줍니다.

결정적인 동작이 필요하면 다음을 시도하세요.

- 결정성 보장에 관해서는 커널 저장소 문서를 확인하세요. 예를 들어 [gpt-oss-metal-kernels](https://huggingface.co/kernels-community/gpt-oss-metal-kernels#4-scaled-dot-product-attention-sdpa)의 SDPA 커널은 97%의 경우 PyTorch 구현과 일치합니다.
- 사용 사례에 영향을 주는 특정 커널을 비활성화하세요.
- 무작위 시드와 PyTorch 결정성 플래그를 설정하세요.

## 자료

- 시작하려면 [커널 불러오기](loading_kernels.md) 가이드
- [Kernels](https://github.com/huggingface/kernels) GitHub 저장소
- [Enhance Your Models in 5 Minutes with the Hugging Face Kernel Hub](https://huggingface.co/blog/hello-hf-kernels) 블로그 게시물
