<!-- 원문: https://docs.docker.com/ai/model-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Model Runner

**요구 사항:** Docker Engine or Docker Desktop (Windows) 4.41+ or Docker Desktop (MacOS) 4.40+<br>
**대상:** See Requirements section below

Docker Model Runner(DMR)를 사용하면 Docker로 AI 모델을 쉽게 관리, 실행, 배포할 수 있습니다. 개발자를 위해 설계된 Docker Model Runner는 Docker Hub, OCI 호환 레지스트리 또는 [Hugging Face](https://huggingface.co/)에서 대규모 언어 모델(LLM)과 기타 AI 모델을 직접 풀하고, 실행하고, 서빙하는 과정을 간소화합니다.

Docker Desktop 및 Docker Engine과 매끄럽게 통합되므로, OpenAI 및 Ollama 호환 API로 모델을 서빙하고, GGUF 파일을 OCI 아티팩트로 패키징하고, 명령줄과 그래픽 인터페이스 모두에서 모델과 상호 작용할 수 있습니다.

생성형 AI 애플리케이션을 만들든, 머신러닝 워크플로를 실험하든, 소프트웨어 개발 수명 주기에 AI를 통합하든, Docker Model Runner는 로컬에서 AI 모델을 다루는 일관되고 안전하며 효율적인 방법을 제공합니다.

## 주요 기능

- [Docker Hub 또는 OCI 호환 레지스트리에서 모델 풀 및 푸시](https://hub.docker.com/u/ai)
- [Hugging Face에서 모델 풀](https://huggingface.co/)
- 기존 앱과 쉽게 통합할 수 있도록 [OpenAI 및 Ollama 호환 API](api-reference.md)로 모델 서빙
- [llama.cpp, vLLM, Diffusers 추론 엔진](inference-engines.md) 지원(vLLM과 Diffusers는 NVIDIA GPU가 있는 Linux에서 지원)
- Diffusers 백엔드로 Stable Diffusion 모델을 사용해 [텍스트 프롬프트에서 이미지 생성](inference-engines.md#diffusers)
- GGUF 및 Safetensors 파일을 OCI 아티팩트로 패키징해 모든 컨테이너 레지스트리에 게시
- 명령줄 또는 Docker Desktop GUI에서 직접 AI 모델 실행 및 상호 작용
- Cline, Continue, Cursor, Aider 같은 [AI 코딩 도구에 연결](ide-integrations.md)
- 성능 조정을 위한 [컨텍스트 크기 및 모델 매개변수 구성](configuration.md)
- ChatGPT와 유사한 웹 인터페이스를 위한 [Open WebUI 설정](openwebui-integration.md)
- 로컬 모델 관리 및 로그 표시
- 프롬프트 및 응답 세부 정보 표시
- 여러 차례의 상호 작용을 위한 대화 컨텍스트 지원

## 요구 사항

Docker Model Runner는 다음 플랫폼에서 지원됩니다.

=== "Windows"

    Windows(amd64):

    - NVIDIA GPU
    - NVIDIA 드라이버 576.57 이상

    Windows(arm64):

    - Adreno용 OpenCL
    - Qualcomm Adreno GPU(6xx 시리즈 이상)

        !!! note "Note"

            일부 llama.cpp 기능은 6xx 시리즈에서 완전히 지원되지 않을 수 있습니다.

=== "MacOS"

    - Apple Silicon

=== "Linux"

    Docker Engine만 해당:

    - CPU, NVIDIA(CUDA), AMD(ROCm), Vulkan 백엔드 지원
    - NVIDIA GPU를 사용하는 경우 NVIDIA 드라이버 575.57.08 이상 필요

## Docker Model Runner의 작동 방식

모델은 처음 사용할 때 Docker Hub, OCI 호환 레지스트리 또는 [Hugging Face](https://huggingface.co/)에서 풀되어 로컬에 저장됩니다. 요청이 있을 때만 런타임에 메모리로 로드되고, 리소스를 최적화하기 위해 사용하지 않을 때는 언로드됩니다. 모델은 클 수 있으므로 처음 풀할 때는 시간이 걸릴 수 있습니다. 그 후에는 더 빠르게 접근할 수 있도록 로컬에 캐시됩니다. [OpenAI 및 Ollama 호환 API](api-reference.md)를 사용해 모델과 상호 작용할 수 있습니다.

### 추론 엔진

Docker Model Runner는 세 가지 추론 엔진을 지원합니다.

| 엔진 | 적합한 용도 | 모델 형식 |
|--------|----------|--------------|
| [llama.cpp](inference-engines.md#llamacpp) | 로컬 개발, 리소스 효율성 | GGUF(양자화) |
| [vLLM](inference-engines.md#vllm) | 프로덕션, 높은 처리량 | Safetensors |
| [Diffusers](inference-engines.md#diffusers) | 이미지 생성(Stable Diffusion) | Safetensors |

llama.cpp는 기본 엔진이며 모든 플랫폼에서 작동합니다. vLLM은 NVIDIA GPU가 필요하며 Linux x86_64와 WSL2를 사용하는 Windows에서 지원됩니다. Diffusers는 이미지 생성을 지원하며 Linux(x86_64 또는 ARM64)에서 NVIDIA GPU가 필요합니다. 자세한 비교와 설정은 [추론 엔진](inference-engines.md)을 참고하세요.

### 컨텍스트 크기

모델에는 처리할 수 있는 토큰 수를 결정하는 구성 가능한 컨텍스트 크기(컨텍스트 길이)가 있습니다. 기본값은 모델마다 다르지만 일반적으로 2,048~8,192토큰입니다. 모델별로 조정할 수 있습니다.

```console
$ docker model configure --context-size 8192 ai/qwen2.5-coder
```

컨텍스트 크기와 기타 매개변수에 대한 자세한 내용은 [구성 옵션](configuration.md)을 참고하세요.

!!! tip "Tip"

    Testcontainers나 Docker Compose를 사용하시나요? [Java용 Testcontainers](https://java.testcontainers.org/modules/docker_model_runner/)와 [Go용](https://golang.testcontainers.org/modules/dockermodelrunner/) Testcontainers, 그리고 [Docker Compose](../../compose/how-tos/models-and-compose.md)가 Docker Model Runner를 지원합니다.

## 보안 및 격리

### 실행 환경

Docker Model Runner는 추론 엔진을 호스트로부터 격리합니다.

- Linux에서는 Docker Model Runner와 Diffusers 같은 추론 엔진이 컨테이너 안에서 실행되며, 컨테이너가 격리 경계를 제공합니다.
- macOS와 Windows에서는 엔진이 컨테이너 안에서 실행되지 않으므로, Docker Model Runner가 샌드박스 환경(각각 seatbelt/sandbox-exec와 Job Objects)에서 엔진을 실행합니다.

### 네트워킹

Model Runner API에는 인증이 없습니다. 같은 Docker 네트워크의 다른 컨테이너를 포함해 API에 접근할 수 있는 모든 클라이언트가 모델을 풀, 로드, 실행하고 추론 요청을 보낼 수 있습니다.

## 알려진 문제

### `docker model`이 인식되지 않음

Docker Model Runner 명령을 실행했을 때 다음이 표시되는 경우가 있습니다.

```text
docker: 'model' is not a docker command
```

이는 플러그인이 예상되는 CLI 플러그인 디렉터리에 없어서 Docker가 플러그인을 찾을 수 없다는 뜻입니다.

이 문제를 해결하려면 Docker가 플러그인을 감지할 수 있도록 심볼릭 링크를 만드세요.

```console
$ ln -s /Applications/Docker.app/Contents/Resources/cli-plugins/docker-model ~/.docker/cli-plugins/docker-model
```

링크한 후 명령을 다시 실행하세요.

## 개인정보 보호 및 데이터 수집

Docker Model Runner는 Docker Desktop의 개인정보 보호 설정을 존중합니다. 데이터 수집은 **Send usage statistics** 설정으로 제어합니다.

- **비활성화**: 사용 데이터가 수집되지 않습니다.
- **활성화**: 최소한의 비개인 데이터만 수집됩니다.

    - [모델 이름](https://github.com/docker/model-runner/blob/eb76b5defb1a598396f99001a500a30bbbb48f01/pkg/metrics/metrics.go#L96)(Docker Hub에 대한 HEAD 요청을 통해)
    - 사용자 에이전트 정보
    - 요청이 호스트에서 온 것인지 컨테이너에서 온 것인지 여부

Docker Engine에서 Docker Model Runner를 사용하면, 설정과 관계없이 모델 이름을 추적하기 위해 Docker Hub에 HEAD 요청이 이루어집니다.

프롬프트 내용, 응답, 개인 식별 정보는 절대 수집되지 않습니다.

## 피드백 공유하기

Docker Model Runner를 사용해 주셔서 감사합니다. 버그를 보고하거나 기능을 요청하려면 [GitHub에서 이슈를 여세요](https://github.com/docker/model-runner/issues). **Enable Docker Model Runner** 설정 옆의 **Give feedback** 링크로도 피드백을 보낼 수 있습니다.

## 문서 둘러보기

- [시작하기](get-started.md): Docker Model Runner를 켜고 첫 모델을 실행합니다.
- [API 레퍼런스](api-reference.md): OpenAI 및 Ollama 호환 API를 사용합니다.
- [구성](configuration.md): 컨텍스트 크기와 런타임 매개변수를 설정합니다.
- [추론 엔진](inference-engines.md): llama.cpp, vLLM, Diffusers를 비교합니다.
- [IDE 통합](ide-integrations.md): Cline, Continue, Cursor 같은 코딩 도구를 연결합니다.
- [Open WebUI 통합](openwebui-integration.md): 모델을 위한 웹 채팅 인터페이스를 설정합니다.
- [CLI 레퍼런스](../../reference/cli/docker/model/index.md): AI 모델을 관리하고 실행하기 위한 Model Runner 명령과 옵션을 찾습니다.
