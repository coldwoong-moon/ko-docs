<!-- 원문: https://docs.docker.com/ai/model-runner/get-started/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DMR 시작하기

Docker Model Runner(DMR)를 사용하면 Docker로 AI 모델을 로컬에서 실행하고 관리할 수 있습니다. 이 페이지에서는 DMR을 활성화하고, 모델을 풀해 실행하고, 모델 설정을 구성하고, 사용자 지정 모델을 게시하는 방법을 설명합니다.

## Docker Model Runner 활성화하기

Docker Desktop 또는 Docker Engine에서 DMR을 활성화할 수 있습니다. 환경에 맞는 아래 지침을 따르세요.

### Docker Desktop

!!! important "Important"

    Docker Model Runner는 클래식 UI에서만 사용할 수 있습니다.

1. 설정 보기에서 **AI** 탭으로 이동합니다.
1. **Enable Docker Model Runner** 설정을 선택합니다.
1. 지원되는 NVIDIA GPU가 있는 Windows를 사용하는 경우 **Enable GPU-backed inference**도 표시되며 선택할 수 있습니다.
1. 선택 사항: TCP 지원을 활성화하려면 **Enable host-side TCP support**를 선택합니다.

    1. **Port** 필드에 사용할 포트를 입력합니다.
    1. 로컬 프런트엔드 웹 앱에서 Model Runner와 상호 작용하는 경우, **CORS Allows Origins**에서 Model Runner가 요청을 받아들일 출처(origin)를 선택합니다. 출처는 웹 앱이 실행되는 URL입니다. 예: `http://localhost:3131`

이제 CLI에서 `docker model` 명령을 사용하고, Docker Desktop Dashboard의 **Models** 탭에서 로컬 모델을 보고 상호 작용할 수 있습니다.

### Docker Engine

1. [Docker Engine](../../engine/install/index.md)이 설치되어 있는지 확인합니다.
1. Docker Model Runner는 패키지로 제공됩니다. 설치하려면 다음을 실행합니다.

    === "Ubuntu/Debian"

        ```bash
        $ sudo apt-get update
        $ sudo apt-get install docker-model-plugin
        ```

    === "RPM-base distributions"

        ```bash
        $ sudo dnf update
        $ sudo dnf install docker-model-plugin
        ```

1. 설치를 테스트합니다.

    ```bash
    $ docker model version
    $ docker model run ai/smollm2
    ```

!!! note "Note"

    Docker Engine에서는 TCP 지원이 포트 `12434`에서 기본적으로 활성화됩니다.

### Docker Engine에서 DMR 업데이트하기

Docker Engine에서 Docker Model Runner를 업데이트하려면 [`docker model uninstall-runner`](../../reference/cli/docker/model/uninstall-runner.md)로 제거한 다음 다시 설치합니다.

```bash
docker model uninstall-runner --images && docker model install-runner
```

!!! note "Note"

    위 명령을 사용하면 로컬 모델은 보존되고 Docker Model Runner 이미지만 제거됩니다. 업그레이드하면서 로컬 모델도 삭제하려면 `uninstall-runner` 명령에 `--models` 옵션을 추가하세요.

## 모델 풀하기

모델은 로컬에 캐시됩니다.

!!! note "Note"

    Docker CLI를 사용하면 [HuggingFace](https://huggingface.co/)에서 직접 모델을 풀할 수도 있습니다.

=== "From Docker Desktop"

    1. **Models**를 선택하고 **Docker Hub** 탭을 선택합니다.
    1. 원하는 모델을 찾아 **Pull**을 선택합니다.

    ![Docker Hub 보기를 보여 주는 스크린샷.](../../../../docker/ai/model-runner/images/dmr-catalog.png.webp)

=== "From the Docker CLI"

    [`docker model pull` 명령](../../reference/cli/docker/model/pull.md)을 사용합니다. 예를 들면 다음과 같습니다.

    ```bash title="Pulling from Docker Hub"
    docker model pull ai/smollm2:360M-Q4_K_M
    ```

    ```bash title="Pulling from HuggingFace"
    docker model pull hf.co/bartowski/Llama-3.2-1B-Instruct-GGUF
    ```

## 모델 실행하기

=== "From Docker Desktop"

    1. **Models**를 선택하고 **Local** 탭을 선택합니다.
    1. 재생 버튼을 선택합니다. 대화형 채팅 화면이 열립니다.

    ![Local 보기를 보여 주는 스크린샷.](../../../../docker/ai/model-runner/images/dmr-run.png.webp)

=== "From the Docker CLI"

    [`docker model run` 명령](../../reference/cli/docker/model/run.md)을 사용합니다.

## 모델 구성하기

최대 토큰 제한 등 모델을 구성하려면 Docker Compose를 사용합니다. [모델과 Compose - 모델 구성 옵션](../../compose/how-tos/models-and-compose.md#model-configuration-options)을 참고하세요.

## 모델 게시하기

!!! note "Note"

    Docker Hub뿐만 아니라 OCI 아티팩트를 지원하는 모든 컨테이너 레지스트리에서 작동합니다.

기존 모델에 새 이름으로 태그를 지정하고 다른 네임스페이스와 저장소에 게시할 수 있습니다.

```bash
# Tag a pulled model under a new name
$ docker model tag ai/smollm2 myorg/smollm2

# Push it to Docker Hub
$ docker model push myorg/smollm2
```

자세한 내용은 [`docker model tag`](../../reference/cli/docker/model/tag.md) 및 [`docker model push`](../../reference/cli/docker/model/push.md) 명령 문서를 참고하세요.

GGUF 형식의 모델 파일을 OCI 아티팩트로 패키징해 Docker Hub에 게시할 수도 있습니다.

```bash
# Download a model file in GGUF format, for example from HuggingFace
$ curl -L -o model.gguf https://huggingface.co/TheBloke/Mistral-7B-v0.1-GGUF/resolve/main/mistral-7b-v0.1.Q4_K_M.gguf

# Package it as OCI Artifact and push it to Docker Hub
$ docker model package --gguf "$(pwd)/model.gguf" --push myorg/mistral-7b-v0.1:Q4_K_M
```

자세한 내용은 [`docker model package`](../../reference/cli/docker/model/package.md) 명령 문서를 참고하세요.

## 문제 해결

### 로그 표시하기

문제를 해결하려면 로그를 표시합니다.

=== "From Docker Desktop"

    **Models**를 선택하고 **Logs** 탭을 선택합니다.

    ![Models 보기를 보여 주는 스크린샷.](../../../../docker/ai/model-runner/images/dmr-logs.png.webp)

=== "From the Docker CLI"

    [`docker model logs` 명령](../../reference/cli/docker/model/logs.md)을 사용합니다.

### 요청과 응답 검사하기

요청과 응답을 검사하면 모델 관련 문제를 진단하는 데 도움이 됩니다. 예를 들어 컨텍스트 사용량을 평가해 모델의 컨텍스트 윈도우를 넘지 않는지 확인하거나, 프레임워크로 개발할 때 요청의 전체 본문을 표시해 모델에 전달하는 매개변수를 제어할 수 있습니다.

Docker Desktop에서 각 모델의 요청과 응답을 검사하려면 다음과 같이 합니다.

1. **Models**를 선택하고 **Requests** 탭을 선택합니다. 이 보기에는 모든 모델에 대한 모든 요청이 표시됩니다.

    - 요청이 전송된 시각
    - 모델 이름과 버전
    - 프롬프트/요청
    - 컨텍스트 사용량
    - 응답을 생성하는 데 걸린 시간

1. 요청 중 하나를 선택하면 추가 세부 정보가 표시됩니다.

    - **Overview** 탭에서는 토큰 사용량, 응답 메타데이터와 생성 속도, 실제 프롬프트와 응답을 볼 수 있습니다.
    - **Request** 및 **Response** 탭에서는 요청과 응답의 전체 JSON 페이로드를 볼 수 있습니다.

!!! note "Note"

    모델을 선택한 다음 **Requests** 탭을 선택하면 특정 모델에 대한 요청을 표시할 수도 있습니다.

## 관련 페이지

- [API 레퍼런스](api-reference.md) - OpenAI 및 Ollama 호환 API 문서
- [구성 옵션](configuration.md) - 컨텍스트 크기와 런타임 매개변수
- [추론 엔진](inference-engines.md) - llama.cpp와 vLLM 세부 정보
- [IDE 통합](ide-integrations.md) - Cline, Continue, Cursor 등 연결
- [Open WebUI 통합](openwebui-integration.md) - 웹 채팅 인터페이스 설정
- [모델과 Compose](../../compose/how-tos/models-and-compose.md) - Compose 애플리케이션에서 모델 사용
- [Docker Model Runner CLI 레퍼런스](../../reference/cli/docker/model/index.md) - 전체 CLI 문서
