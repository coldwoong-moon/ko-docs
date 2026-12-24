<!-- 원문: https://docs.docker.com/ai/model-runner/inference-engines/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론 엔진

Docker Model Runner는 세 가지 추론 엔진인 **llama.cpp**, **vLLM**, **Diffusers**를 지원합니다. 각 엔진은 강점, 지원 플랫폼, 모델 형식 요구 사항이 서로 다릅니다. 이 가이드는 적합한 엔진을 선택하고 사용 사례에 맞게 구성하는 데 도움을 줍니다.

## 엔진 비교

| 기능 | llama.cpp | vLLM | Diffusers                           |
|---------|-----------|------|-------------------------------------|
| **모델 형식** | GGUF | Safetensors, HuggingFace | DDUF                                |
| **플랫폼** | 전체(macOS, Windows, Linux) | Linux x86_64 전용 | Linux(x86_64, ARM64)               |
| **GPU 지원** | NVIDIA, AMD, Apple Silicon, Vulkan | NVIDIA CUDA 전용 | NVIDIA CUDA 전용                    |
| **CPU 추론** | 예 | 아니요 | 아니요                                  |
| **양자화** | 내장(Q4, Q5, Q8 등) | 제한적 | 제한적                             |
| **메모리 효율** | 높음(양자화 사용 시) | 보통 | 보통                            |
| **처리량** | 좋음 | 높음(배칭 사용 시) | 좋음                                |
| **적합한 용도** | 로컬 개발, 리소스가 제한된 환경 | 프로덕션, 높은 처리량 | 이미지 생성                    |
| **사용 사례** | 텍스트 생성(LLM) | 텍스트 생성(LLM) | 이미지 생성(Stable Diffusion) |

## llama.cpp

[llama.cpp](https://github.com/ggerganov/llama.cpp)는 Docker Model Runner의 기본 추론 엔진입니다. 효율적인 로컬 추론을 위해 설계되었으며 다양한 하드웨어 구성을 지원합니다.

### 플랫폼 지원

| 플랫폼 | GPU 지원 | 참고 |
|----------|-------------|-------|
| macOS(Apple Silicon) | Metal | 자동 GPU 가속 |
| Windows(x64) | NVIDIA CUDA | NVIDIA 드라이버 576.57 이상 필요 |
| Windows(ARM64) | Adreno OpenCL | Qualcomm 6xx 시리즈 이상 |
| Linux(x64) | NVIDIA, AMD, Vulkan | 여러 백엔드 옵션 |
| Linux | CPU 전용 | 모든 x64/ARM64 시스템에서 동작 |

### 모델 형식: GGUF

llama.cpp는 GGUF 형식을 사용합니다. 이 형식은 품질을 크게 떨어뜨리지 않으면서 메모리 사용량을 줄이는 효율적인 양자화를 지원합니다.

#### 양자화 수준

| 양자화 | 가중치당 비트 수 | 메모리 사용량 | 품질 |
|--------------|-----------------|--------------|---------|
| Q2_K | ~2.5 | 가장 낮음 | 저하됨 |
| Q3_K_M | ~3.5 | 최소 | 허용 가능 |
| Q4_K_M | ~4.5 | 낮음 | 좋음 |
| Q5_K_M | ~5.5 | 보통 | 매우 좋음 |
| Q6_K | ~6.5 | 비교적 높음 | 매우 좋음 |
| Q8_0 | 8 | 높음 | 원본에 가까움 |
| F16 | 16 | 가장 높음 | 원본 |

**권장**: Q4_K_M은 대부분의 사용 사례에서 품질과 메모리 사용량의 균형이 가장 좋습니다.

#### 양자화된 모델 풀하기

Docker Hub의 모델은 태그에 양자화 정보를 포함하는 경우가 많습니다.

```console
$ docker model pull ai/llama3.2:3B-Q4_K_M
```

### llama.cpp 사용하기

llama.cpp는 기본 엔진입니다. 특별한 구성이 필요하지 않습니다.

```console
$ docker model run ai/smollm2
```

모델을 실행할 때 llama.cpp를 명시적으로 지정하려면 다음과 같이 합니다.

```console
$ docker model run ai/smollm2 --backend llama.cpp
```

### llama.cpp API 엔드포인트

llama.cpp를 사용할 때 API 호출은 llama.cpp 엔진 경로를 사용합니다.

```text
POST /engines/llama.cpp/v1/chat/completions
```

또는 엔진 접두사 없이 사용합니다.

```text
POST /engines/v1/chat/completions
```

## vLLM

[vLLM](https://github.com/vllm-project/vllm)은 높은 처리량이 필요한 프로덕션 워크로드에 최적화된 고성능 추론 엔진입니다.

### 플랫폼 지원

| 플랫폼 | GPU | 지원 상태 |
|----------|-----|----------------|
| Linux x86_64 | NVIDIA CUDA | 지원됨 |
| Windows(WSL2 사용) | NVIDIA CUDA | 지원됨(Docker Desktop 4.54 이상) |
| macOS | - | 지원되지 않음 |
| Linux ARM64 | - | 지원되지 않음 |
| AMD GPU | - | 지원되지 않음 |

!!! important "Important"

    vLLM에는 CUDA를 지원하는 NVIDIA GPU가 필요합니다. CPU 전용 추론은 지원하지 않습니다.

### 모델 형식: Safetensors

vLLM은 HuggingFace 모델의 표준 형식인 Safetensors 형식의 모델을 사용합니다. 이러한 모델은 일반적으로 양자화된 GGUF 모델보다 메모리를 더 많이 사용하지만, 강력한 하드웨어에서 더 나은 품질과 더 빠른 추론을 제공할 수 있습니다.

### vLLM 설정하기

#### Docker Engine(Linux)

vLLM 백엔드와 함께 Model Runner를 설치합니다.

```console
$ docker model install-runner --backend vllm --gpu cuda
```

설치를 확인합니다.

```console
$ docker model status
Docker Model Runner is running

Status:
llama.cpp: running llama.cpp version: c22473b
vllm: running vllm version: 0.11.0
```

#### Docker Desktop(WSL2를 사용하는 Windows)

1. 다음을 갖추었는지 확인합니다.

    - Docker Desktop 4.54 이상(vLLM을 지원하는 최소 버전)
    - 최신 드라이버가 설치된 NVIDIA GPU
    - WSL2 활성화

2. vLLM 백엔드를 설치합니다.

    ```console
    $ docker model install-runner --backend vllm --gpu cuda
    ```

### vLLM으로 모델 실행하기

vLLM 모델에는 일반적으로 `-vllm` 접미사가 붙은 태그가 지정됩니다.

```console
$ docker model run ai/smollm2-vllm
```

vLLM 백엔드를 명시적으로 지정하려면 다음과 같이 합니다.

```console
$ docker model run ai/model --backend vllm
```

### vLLM API 엔드포인트

vLLM을 사용할 때는 API 경로에 엔진을 지정합니다.

```text
POST /engines/vllm/v1/chat/completions
```

### vLLM 구성

#### HuggingFace 재정의

`--hf_overrides`를 사용하여 모델 구성 재정의를 전달합니다.

```console
$ docker model configure --hf_overrides '{"max_model_len": 8192}' ai/model-vllm
```

#### 일반적인 vLLM 설정

| 설정 | 설명 | 예 |
|---------|-------------|---------|
| `max_model_len` | 최대 컨텍스트 길이 | 8192 |
| `gpu_memory_utilization` | 사용할 GPU 메모리 비율 | 0.9 |
| `tensor_parallel_size` | 텐서 병렬 처리에 사용할 GPU 수 | 2 |

### vLLM과 llama.cpp 성능 비교

| 시나리오 | 권장 엔진 |
|----------|-------------------|
| 단일 사용자, 로컬 개발 | llama.cpp |
| 여러 동시 요청 | vLLM |
| 제한된 GPU 메모리 | llama.cpp(양자화 사용) |
| 최대 처리량 | vLLM |
| CPU 전용 시스템 | llama.cpp |
| Apple Silicon Mac | llama.cpp |
| 프로덕션 배포 | vLLM(하드웨어가 지원하는 경우) |

## Diffusers

[Diffusers](https://github.com/huggingface/diffusers)는 Stable Diffusion을 비롯한 이미지 생성 모델을 위한 추론 엔진입니다. LLM을 사용한 텍스트 생성에 초점을 맞춘 llama.cpp 및 vLLM과 달리, Diffusers를 사용하면 텍스트 프롬프트로 이미지를 생성할 수 있습니다.

### 플랫폼 지원

| 플랫폼 | GPU | 지원 상태 |
|----------|-----|----------------|
| Linux x86_64 | NVIDIA CUDA | 지원됨 |
| Linux ARM64 | NVIDIA CUDA | 지원됨 |
| Windows | - | 지원되지 않음 |
| macOS | - | 지원되지 않음 |

!!! important "Important"

    Diffusers에는 CUDA를 지원하는 NVIDIA GPU가 필요합니다. CPU 전용 추론은 지원하지 않습니다.

### Diffusers 설정하기

Diffusers 백엔드와 함께 Model Runner를 설치합니다.

```console
$ docker model reinstall-runner --backend diffusers --gpu cuda
```

설치를 확인합니다.

```console
$ docker model status
Docker Model Runner is running

Status:
llama.cpp: running llama.cpp version: 34ce48d
mlx: not installed
sglang: sglang package not installed
vllm: vLLM binary not found
diffusers: running diffusers version: 0.36.0
```

### Diffusers 모델 풀하기

Stable Diffusion 모델을 풀합니다.

```console
$ docker model pull stable-diffusion:Q4
```

### Diffusers로 이미지 생성하기

Diffusers는 이미지 생성 API 엔드포인트를 사용합니다. 이미지를 생성하려면 다음과 같이 합니다.

```console
$ curl -s -X POST http://localhost:12434/engines/diffusers/v1/images/generations \
  -H "Content-Type: application/json" \
  -d '{
    "model": "stable-diffusion:Q4",
    "prompt": "A picture of a nice cat",
    "size": "512x512"
  }' | jq -r '.data[0].b64_json' | base64 -d > image.png
```

이 명령은 다음을 수행합니다.

1. Diffusers 이미지 생성 엔드포인트로 POST 요청을 보냅니다.
2. 모델, 프롬프트, 출력 이미지 크기를 지정합니다.
3. 응답에서 base64로 인코딩된 이미지를 추출합니다.
4. 이미지를 디코딩하여 `image.png`로 저장합니다.

### Diffusers API 엔드포인트

Diffusers를 사용할 때는 API 경로에 엔진을 지정합니다.

```text
POST /engines/diffusers/v1/images/generations
```

### 지원되는 매개변수

| 매개변수 | 유형 | 설명 |
|-----------|------|-------------|
| `model` | string | 필수. 모델 식별자(예: `stable-diffusion:Q4`). |
| `prompt` | string | 필수. 생성할 이미지에 대한 텍스트 설명. |
| `size` | string | `WIDTHxHEIGHT` 형식의 이미지 크기(예: `512x512`). |

## 여러 엔진 실행하기

llama.cpp, vLLM, Diffusers를 동시에 실행할 수 있습니다. Docker Model Runner는 모델이나 명시적인 엔진 선택에 따라 요청을 적절한 엔진으로 라우팅합니다.

실행 중인 엔진을 확인합니다.

```console
$ docker model status
Docker Model Runner is running

Status:
llama.cpp: running llama.cpp version: 34ce48d
mlx: not installed
sglang: sglang package not installed
vllm: running vllm version: 0.11.0
diffusers: running diffusers version: 0.36.0
```

### 엔진별 API 경로

| 엔진 | API 경로 | 사용 사례 |
|--------|----------|----------|
| llama.cpp | `/engines/llama.cpp/v1/chat/completions` | 텍스트 생성 |
| vLLM | `/engines/vllm/v1/chat/completions` | 텍스트 생성 |
| Diffusers | `/engines/diffusers/v1/images/generations` | 이미지 생성 |
| 자동 선택 | `/engines/v1/chat/completions` | 텍스트 생성(엔진 자동 선택) |

## 추론 엔진 관리하기

### 엔진 설치하기

```console
$ docker model install-runner --backend <engine> [--gpu <type>]
```

옵션:

- `--backend`: `llama.cpp`, `vllm` 또는 `diffusers`
- `--gpu`: `cuda`, `rocm`, `vulkan` 또는 `metal`(플랫폼에 따라 다름)

### 엔진 재설치하기

```console
$ docker model reinstall-runner --backend <engine>
```

### 엔진 상태 확인하기

```console
$ docker model status
```

### 엔진 로그 보기

```console
$ docker model logs
```

## 엔진별 모델 패키징하기

### GGUF 모델 패키징하기(llama.cpp)

```console
$ docker model package --gguf ./model.gguf --push myorg/mymodel:Q4_K_M
```

### Safetensors 모델 패키징하기(vLLM)

```console
$ docker model package --safetensors ./model/ --push myorg/mymodel-vllm
```

## 문제 해결

### vLLM이 시작되지 않음

1. NVIDIA GPU를 사용할 수 있는지 확인합니다.

    ```console
    $ nvidia-smi
    ```

2. Docker가 GPU에 액세스할 수 있는지 확인합니다.

    ```console
    $ docker run --rm --gpus all nvidia/cuda:12.0-base nvidia-smi
    ```

3. 지원되는 플랫폼(Linux x86_64 또는 Windows WSL2)을 사용하고 있는지 확인합니다.

### llama.cpp가 느림

1. GPU 가속이 동작하는지 확인합니다(로그에서 Metal/CUDA 메시지 확인).

2. 더 적극적인 양자화를 시도합니다.

    ```console
    $ docker model pull ai/model:Q4_K_M
    ```

3. 컨텍스트 크기를 줄입니다.

    ```console
    $ docker model configure --context-size 2048 ai/model
    ```

### 메모리 부족 오류

1. 더 작은 양자화를 사용합니다(Q8 대신 Q4).
2. 컨텍스트 크기를 줄입니다.
3. vLLM의 경우 `gpu_memory_utilization`을 조정합니다.

    ```console
    $ docker model configure --hf_overrides '{"gpu_memory_utilization": 0.8}' ai/model
    ```

## 다음 단계

- [구성 옵션](configuration.md) - 자세한 매개변수 레퍼런스
- [API 레퍼런스](api-reference.md) - API 문서
- [GPU 지원](../../desktop/features/gpu.md) - Docker Desktop의 GPU 구성
