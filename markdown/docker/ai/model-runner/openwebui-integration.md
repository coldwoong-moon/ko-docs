<!-- 원문: https://docs.docker.com/ai/model-runner/openwebui-integration/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Open WebUI 통합

[Open WebUI](https://github.com/open-webui/open-webui)는 로컬 AI 모델에 ChatGPT와 유사한 경험을 제공하는 오픈 소스 셀프 호스팅 웹 인터페이스입니다. Docker Model Runner에 연결하면 모델을 위한 완성도 높은 채팅 인터페이스를 사용할 수 있습니다.

## 사전 요구 사항

- TCP 액세스가 활성화된 Docker Model Runner
- 풀한 모델(예: `docker model pull ai/llama3.2`)

## Docker Compose로 빠르게 시작하기

Open WebUI를 Docker Model Runner와 함께 실행하는 가장 쉬운 방법은 Docker Compose를 사용하는 것입니다.

`compose.yaml` 파일을 만듭니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://host.docker.internal:12434
      - WEBUI_AUTH=false
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - open-webui:/app/backend/data

volumes:
  open-webui:
```

서비스를 시작합니다.

```console
$ docker compose up -d
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

## 구성 옵션

### 환경 변수

| 변수 | 설명 | 기본값 |
|----------|-------------|---------|
| `OLLAMA_BASE_URL` | Docker Model Runner의 URL | 필수 |
| `WEBUI_AUTH` | 인증 활성화 | `true` |
| `OPENAI_API_BASE_URL` | 대신 OpenAI 호환 API 사용 | - |
| `OPENAI_API_KEY` | API 키(DMR에는 아무 값이나 사용) | - |

### OpenAI 호환 API 사용하기

Ollama API 대신 OpenAI 호환 API를 사용하려면 다음과 같이 합니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "3000:8080"
    environment:
      - OPENAI_API_BASE_URL=http://host.docker.internal:12434/engines/v1
      - OPENAI_API_KEY=not-needed
      - WEBUI_AUTH=false
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - open-webui:/app/backend/data

volumes:
  open-webui:
```

## 네트워크 구성

### Docker Desktop

Docker Desktop에서는 `host.docker.internal`이 자동으로 호스트 머신으로 확인됩니다. 앞의 예제는 수정 없이 동작합니다.

### Docker Engine(Linux)

Docker Engine에서는 네트워크를 다르게 구성해야 할 수 있습니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    network_mode: host
    environment:
      - OLLAMA_BASE_URL=http://localhost:12434
      - WEBUI_AUTH=false
    volumes:
      - open-webui:/app/backend/data

volumes:
  open-webui:
```

또는 호스트 게이트웨이를 사용합니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://172.17.0.1:12434
      - WEBUI_AUTH=false
    volumes:
      - open-webui:/app/backend/data

volumes:
  open-webui:
```

## Open WebUI 사용하기

### 모델 선택하기

1. [http://localhost:3000](http://localhost:3000)을 엽니다.
2. 왼쪽 위의 모델 드롭다운을 선택합니다.
3. 풀한 모델 중에서 선택합니다(`ai/` 접두사가 붙어 표시됩니다).

### UI에서 모델 풀하기

Open WebUI에서 모델을 직접 풀할 수 있습니다.

1. 모델 드롭다운을 선택합니다.
2. 모델 이름을 입력합니다. `ai/llama3.2`
3. 다운로드 아이콘을 선택합니다.

### 채팅 기능

Open WebUI는 다음 기능을 제공합니다.

- 컨텍스트를 유지하는 여러 차례의 대화
- 메시지 편집 및 재생성
- 코드 구문 강조 표시
- Markdown 렌더링
- 대화 기록 및 검색
- 대화 내보내기

## 여러 모델을 사용하는 전체 예제

이 예제에서는 Docker Model Runner와 함께 Open WebUI를 설정하고 여러 모델을 미리 풀합니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://host.docker.internal:12434
      - WEBUI_AUTH=false
      - DEFAULT_MODELS=ai/llama3.2
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - open-webui:/app/backend/data
    depends_on:
      model-setup:
        condition: service_completed_successfully

  model-setup:
    image: docker:cli
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    command: >
      sh -c "
        docker model pull ai/llama3.2 &&
        docker model pull ai/qwen2.5-coder &&
        docker model pull ai/smollm2
      "

volumes:
  open-webui:
```

## 인증 활성화하기

다중 사용자 환경이나 보안을 위해 인증을 활성화합니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://host.docker.internal:12434
      - WEBUI_AUTH=true
    extra_hosts:
      - "host.docker.internal:host-gateway"
    volumes:
      - open-webui:/app/backend/data

volumes:
  open-webui:
```

처음 방문하면 관리자 계정을 만들게 됩니다.

## 문제 해결

### 드롭다운에 모델이 표시되지 않음

1. Docker Model Runner에 액세스할 수 있는지 확인합니다.

    ```console
    $ curl http://localhost:12434/api/tags
    ```

2. 모델을 풀했는지 확인합니다.

    ```console
    $ docker model list
    ```

3. `OLLAMA_BASE_URL`이 올바르고 컨테이너에서 액세스할 수 있는지 확인합니다.

### "Connection refused" 오류

1. Docker Model Runner에서 TCP 액세스가 활성화되어 있는지 확인합니다.

2. Docker Desktop에서는 `host.docker.internal`의 이름이 확인되는지 검사합니다.

    ```console
    $ docker run --rm alpine ping -c 1 host.docker.internal
    ```

3. Docker Engine에서는 `network_mode: host` 또는 명시적인 호스트 IP를 사용해 봅니다.

### 느린 응답 시간

1. 첫 번째 요청에서는 모델을 메모리에 로드하므로 시간이 걸립니다.

2. 이후 요청은 훨씬 빠릅니다.

3. 계속 느리면 다음을 고려합니다.

    - 더 작은 모델 사용하기
    - 컨텍스트 크기 줄이기
    - GPU 가속이 동작하는지 확인하기

### CORS 오류

Open WebUI를 다른 호스트에서 실행하는 경우 다음을 수행합니다.

1. Docker Desktop에서 Settings > AI로 이동합니다.
2. **CORS Allowed Origins**에 Open WebUI URL을 추가합니다.

## 사용자 지정

### 사용자 지정 시스템 프롬프트

Open WebUI는 모델별 시스템 프롬프트 설정을 지원합니다. UI의 Settings > Models에서 구성합니다.

### 모델 매개변수

채팅 인터페이스에서 모델 매개변수를 조정합니다.

1. 모델 이름 옆의 설정 아이콘을 선택합니다.
2. temperature, top-p, 최대 토큰 수 등을 조정합니다.

이 설정은 Docker Model Runner로 그대로 전달됩니다.

## 다른 포트에서 실행하기

Open WebUI를 다른 포트에서 실행하려면 다음과 같이 합니다.

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    ports:
      - "8080:8080"  # Change first port number
    # ... rest of config
```

## 다음 단계

- [API 레퍼런스](api-reference.md) - Open WebUI가 사용하는 API 알아보기
- [구성 옵션](configuration.md) - 모델 동작 조정
- [IDE 통합](ide-integrations.md) - 다른 도구를 DMR에 연결
