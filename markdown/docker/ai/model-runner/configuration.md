<!-- 원문: https://docs.docker.com/ai/model-runner/configuration/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구성 옵션

Docker Model Runner는 모델 동작, 메모리 사용량, 추론 성능을 조정하기 위한 여러 구성 옵션을 제공합니다. 이 가이드에서는 주요 설정과 적용 방법을 다룹니다.

## 컨텍스트 크기(컨텍스트 길이)

컨텍스트 크기는 입력 프롬프트와 생성된 출력을 모두 포함해 모델이 단일 요청에서 처리할 수 있는 최대 토큰 수를 결정합니다. 메모리 사용량과 모델 기능에 영향을 주는 가장 중요한 설정 중 하나입니다.

### 기본 컨텍스트 크기

기본적으로 Docker Model Runner는 기능과 리소스 효율성의 균형을 맞춘 컨텍스트 크기를 사용합니다.

| 엔진 | 기본 동작 |
|--------|------------------|
| llama.cpp | 4096토큰 |
| vLLM | 모델이 학습된 최대 컨텍스트 크기 사용 |

!!! note "Note"

    실제 기본값은 모델마다 다릅니다. 대부분의 모델은 기본적으로 2,048~8,192토큰을 지원합니다. 일부 최신 모델은 32K, 128K 또는 그보다 더 큰 컨텍스트를 지원합니다.

### 컨텍스트 크기 구성하기

`docker model configure` 명령을 사용해 모델별로 컨텍스트 크기를 조정할 수 있습니다.

```console
$ docker model configure --context-size 8192 ai/qwen2.5-coder
```

또는 Compose 파일에서 다음과 같이 합니다.

```yaml
models:
  llm:
    model: ai/qwen2.5-coder
    context_size: 8192
```

### 컨텍스트 크기 지침

| 컨텍스트 크기 | 일반적인 사용 사례 | 메모리 영향 |
|--------------|------------------|---------------|
| 2,048 | 간단한 질의, 짧은 코드 조각 | 낮음 |
| 4,096 | 표준 대화, 중간 크기 코드 파일 | 보통 |
| 8,192 | 긴 대화, 더 큰 코드 파일 | 비교적 높음 |
| 16,384+ | 긴 문서, 여러 파일 컨텍스트 | 높음 |

!!! important "Important"

    컨텍스트 크기가 클수록 더 많은 메모리(RAM/VRAM)가 필요합니다. 메모리 부족 오류가 발생하면 컨텍스트 크기를 줄이세요. 대략적인 기준으로, 토큰이 1,000개 늘어날 때마다 모델 크기에 따라 약 100~500 MB의 메모리가 추가로 필요합니다.

### 모델의 최대 컨텍스트 확인하기

컨텍스트 크기를 포함한 모델의 구성을 보려면 다음과 같이 합니다.

```console
$ docker model inspect ai/qwen2.5-coder
```

!!! note "Note"

    `docker model inspect` 명령은 구성된 컨텍스트 크기가 아니라 모델이 지원하는 최대 컨텍스트 길이(예: `gemma3.context_length`)를 표시합니다. 구성된 컨텍스트 크기는 `docker model configure --context-size`로 설정하는 값으로, 추론 중에 사용되는 실제 제한을 나타내며 모델이 지원하는 최대 컨텍스트 길이 이하여야 합니다.

## 런타임 플래그

런타임 플래그를 사용하면 기반 추론 엔진에 매개변수를 직접 전달할 수 있습니다. 이를 통해 모델 동작을 세밀하게 제어할 수 있습니다.

### 런타임 플래그 사용하기

런타임 플래그는 여러 방법으로 제공할 수 있습니다.

#### Docker Compose 사용하기

Compose 파일에서 다음과 같이 합니다.

```yaml
models:
  llm:
    model: ai/qwen2.5-coder
    context_size: 4096
    runtime_flags:
      - "--temp"
      - "0.7"
      - "--top-p"
      - "0.9"
```

#### 명령줄 사용하기

`docker model configure` 명령으로 다음과 같이 합니다.

```console
$ docker model configure ai/qwen2.5-coder -- --temp 0.7 --top-p 0.9
```

### 일반적인 llama.cpp 매개변수

다음은 가장 많이 사용되는 llama.cpp 매개변수입니다. 일반적인 사용 사례에서는 llama.cpp 문서를 찾아볼 필요가 없습니다.

#### 샘플링 매개변수

| 플래그 | 설명 | 기본값 | 범위 |
|------|-------------|---------|-------|
| `--temp` | 샘플링 온도. 낮을수록 더 결정적이고, 높을수록 더 창의적 | 0.8 | 0.0-2.0 |
| `--top-k` | 샘플링을 상위 K개 토큰으로 제한. 낮을수록 더 집중됨 | 40 | 1-100 |
| `--top-p` | 뉴클리어스 샘플링 임계값. 낮을수록 더 집중됨 | 0.9 | 0.0-1.0 |
| `--min-p` | 최소 확률 임계값 | 0.05 | 0.0-1.0 |
| `--repeat-penalty` | 토큰 반복에 대한 페널티 | 1.1 | 1.0-2.0 |

**예: 결정적 출력(코드 생성용)**

```yaml
runtime_flags:
  - "--temp"
  - "0"
  - "--top-k"
  - "1"
```

**예: 창의적 출력(스토리텔링용)**

```yaml
runtime_flags:
  - "--temp"
  - "1.2"
  - "--top-p"
  - "0.95"
```

#### 성능 매개변수

| 플래그 | 설명 | 기본값 | 참고 |
|------|-------------|---------|-------|
| `--threads` | 생성에 사용할 CPU 스레드 수 | Auto | 성능 코어 수로 설정 |
| `--threads-batch` | 배치 처리에 사용할 CPU 스레드 수 | Auto | 보통 `--threads`와 동일 |
| `--batch-size` | 프롬프트 처리의 배치 크기 | 512 | 높을수록 프롬프트 처리가 빠름 |
| `--mlock` | 모델을 메모리에 고정 | Off | 스와핑을 방지하며 충분한 RAM이 필요 |
| `--no-mmap` | 메모리 매핑 비활성화 | Off | 일부 시스템에서 성능이 향상될 수 있음 |

**예: 멀티 코어 CPU에 최적화**

```yaml
runtime_flags:
  - "--threads"
  - "8"
  - "--batch-size"
  - "1024"
```

#### GPU 매개변수

| 플래그 | 설명 | 기본값 | 참고 |
|------|-------------|---------|-------|
| `--n-gpu-layers` | GPU로 오프로드할 레이어 수 | 전체(GPU를 사용할 수 있는 경우) | VRAM이 부족하면 줄이기 |
| `--main-gpu` | 연산에 사용할 GPU | 0 | 다중 GPU 시스템용 |
| `--split-mode` | 여러 GPU에 분할하는 방법 | layer | 옵션: `none`, `layer`, `row` |

**예: 부분 GPU 오프로드(제한된 VRAM)**

```yaml
runtime_flags:
  - "--n-gpu-layers"
  - "20"
```

#### 고급 매개변수

| 플래그 | 설명 | 기본값 |
|------|-------------|---------|
| `--rope-scaling` | RoPE 스케일링 방법 | Auto |
| `--rope-freq-base` | RoPE 기본 주파수 | 모델 기본값 |
| `--rope-freq-scale` | RoPE 주파수 스케일 | 모델 기본값 |
| `--no-prefill-assistant` | 어시스턴트 사전 채우기(pre-fill) 비활성화 | Off |
| `--reasoning-budget` | 추론(reasoning) 모델의 토큰 예산 | 0(비활성화) |

### vLLM 매개변수

vLLM 백엔드를 사용하는 경우 다른 매개변수를 사용할 수 있습니다.

`--hf_overrides`를 사용해 HuggingFace 모델 구성 재정의를 JSON으로 전달합니다.

```console
$ docker model configure --hf_overrides '{"rope_scaling": {"type": "dynamic", "factor": 2.0}}' ai/model-vllm
```

## 구성 사전 설정

다음은 일반적인 사용 사례를 위한 전체 구성 예제입니다.

### 코드 완성(빠르고 결정적)

```yaml
models:
  coder:
    model: ai/qwen2.5-coder
    context_size: 4096
    runtime_flags:
      - "--temp"
      - "0.1"
      - "--top-k"
      - "1"
      - "--batch-size"
      - "1024"
```

### 채팅 어시스턴트(균형)

```yaml
models:
  assistant:
    model: ai/llama3.2
    context_size: 8192
    runtime_flags:
      - "--temp"
      - "0.7"
      - "--top-p"
      - "0.9"
      - "--repeat-penalty"
      - "1.1"
```

### 창의적 글쓰기(높은 온도)

```yaml
models:
  writer:
    model: ai/llama3.2
    context_size: 8192
    runtime_flags:
      - "--temp"
      - "1.2"
      - "--top-p"
      - "0.95"
      - "--repeat-penalty"
      - "1.0"
```

### 긴 문서 분석(큰 컨텍스트)

```yaml
models:
  analyzer:
    model: ai/qwen2.5-coder:14B
    context_size: 32768
    runtime_flags:
      - "--mlock"
      - "--batch-size"
      - "2048"
```

### 메모리가 적은 시스템

```yaml
models:
  efficient:
    model: ai/smollm2:360M-Q4_K_M
    context_size: 2048
    runtime_flags:
      - "--threads"
      - "4"
```

## 환경 기반 구성

컨테이너에서 환경 변수로 모델을 구성할 수도 있습니다.

| 변수 | 설명 |
|----------|-------------|
| `LLM_URL` | 자동으로 주입되는 모델 엔드포인트 URL |
| `LLM_MODEL` | 자동으로 주입되는 모델 식별자 |

이 값이 채워지는 방식에 대한 자세한 내용은 [모델과 Compose](../../compose/how-tos/models-and-compose.md)를 참고하세요.

## 구성 재설정하기

`docker model configure`로 설정한 구성은 모델이 제거될 때까지 유지됩니다. 구성을 재설정하려면 다음과 같이 합니다.

```console
$ docker model configure --context-size -1 ai/qwen2.5-coder
```

`-1`을 사용하면 기본값으로 재설정됩니다.

## 다음 단계

- [추론 엔진](inference-engines.md) - llama.cpp와 vLLM 알아보기
- [API 레퍼런스](api-reference.md) - 요청별 구성을 위한 API 매개변수
- [모델과 Compose](../../compose/how-tos/models-and-compose.md) - Compose 애플리케이션에서 모델 구성
