<!-- 원문: https://docs.docker.com/ai/model-runner/ide-integrations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# IDE 및 도구 통합

Docker Model Runner는 널리 쓰이는 AI 코딩 어시스턴트와 개발 도구의 로컬 백엔드로 사용할 수 있습니다. 이 가이드에서는 DMR에서 실행되는 모델을 사용하도록 주요 도구를 구성하는 방법을 설명합니다.

## 사전 요구 사항

도구를 구성하기 전에 다음을 수행합니다.

1. Docker Desktop 또는 Docker Engine에서 [Docker Model Runner를 활성화](get-started.md#enable-docker-model-runner)합니다.
2. TCP 호스트 액세스를 활성화합니다.

    - Docker Desktop: Settings > AI에서 **host-side TCP support**를 활성화하거나 다음을 실행합니다.

        ```console
        $ docker desktop enable model-runner --tcp 12434
        ```

    - Docker Engine: TCP는 기본적으로 포트 12434에서 활성화되어 있습니다.

3. 모델을 풀합니다.

    ```console
    $ docker model pull ai/qwen2.5-coder
    ```

!!! tip "Tip"

    많은 모델(예: `gpt-oss`)의 기본 컨텍스트 크기는 4,096토큰이며, 이는 코딩 작업에는 부족합니다. 더 큰 컨텍스트 윈도우로 다시 패키징할 수 있습니다.

    ```console
    $ docker model pull gpt-oss
    $ docker model package --from ai/gpt-oss --context-size 32000 gpt-oss:32k
    ```

    또는 ai/glm-4.7-flash, ai/qwen2.5-coder, ai/devstral-small-2 같은 모델은 기본적으로 128K 컨텍스트를 제공하므로 다시 패키징하지 않아도 됩니다.

## Cline (VS Code)

[Cline](https://github.com/cline/cline)은 VS Code용 AI 코딩 어시스턴트입니다.

### 구성

1. VS Code를 열고 Cline 확장 설정으로 이동합니다.
2. API 공급자로 **OpenAI Compatible**을 선택합니다.
3. 다음 설정을 구성합니다.

| 설정 | 값 |
|---------|-------|
| Base URL | `http://localhost:12434/engines/v1` |
| API Key | `not-needed`(또는 임의의 자리표시자 값) |
| Model ID | `ai/qwen2.5-coder`(또는 원하는 모델) |

!!! important "Important"

    기본 URL은 `/engines/v1`로 끝나야 합니다. 끝에 슬래시를 붙이지 마세요.

### Cline 문제 해결

Cline이 연결되지 않으면 다음을 수행합니다.

1. DMR이 실행 중인지 확인합니다.

    ```console
    $ docker model status
    ```

2. 엔드포인트를 직접 테스트합니다.

    ```console
    $ curl http://localhost:12434/engines/v1/models
    ```

3. 웹 기반 버전을 실행하는 경우 CORS가 구성되어 있는지 확인합니다.

    - Docker Desktop의 Settings > AI에서 **CORS Allowed Origins**에 사용하는 오리진을 추가합니다.

## Continue (VS Code / JetBrains)

[Continue](https://continue.dev)는 VS Code와 JetBrains IDE에서 동작하는 오픈 소스 AI 코드 어시스턴트입니다.

### 구성

Continue 구성 파일(`~/.continue/config.json`)을 편집합니다.

```json
{
  "models": [
    {
      "title": "Docker Model Runner",
      "provider": "openai",
      "model": "ai/qwen2.5-coder",
      "apiBase": "http://localhost:12434/engines/v1",
      "apiKey": "not-needed"
    }
  ]
}
```

### Ollama 공급자 사용하기

Continue는 Ollama 공급자도 지원하며, 이 공급자는 DMR과 함께 동작합니다.

```json
{
  "models": [
    {
      "title": "Docker Model Runner (Ollama)",
      "provider": "ollama",
      "model": "ai/qwen2.5-coder",
      "apiBase": "http://localhost:12434"
    }
  ]
}
```

## Cursor

[Cursor](https://cursor.sh)는 AI 기반 코드 편집기입니다.

### 구성

1. Cursor Settings(Cmd/Ctrl + ,)를 엽니다.
2. **Models** > **OpenAI API Key**로 이동합니다.
3. 다음을 구성합니다.

    | 설정 | 값 |
    |---------|-------|
    | OpenAI API Key | `not-needed` |
    | Override OpenAI Base URL | `http://localhost:12434/engines/v1` |

4. 모델 드롭다운에 모델 이름을 입력합니다. `ai/qwen2.5-coder`

!!! note "Note"

    일부 Cursor 기능에는 특정 기능(예: 함수 호출)을 갖춘 모델이 필요할 수 있습니다. 최상의 결과를 얻으려면 `ai/qwen2.5-coder`나 `ai/llama3.2`처럼 해당 기능을 갖춘 모델을 사용하세요.

## Zed

[Zed](https://zed.dev)는 AI 기능을 갖춘 고성능 코드 편집기입니다.

### 구성

Zed 설정(`~/.config/zed/settings.json`)을 편집합니다.

```json
{
  "language_models": {
    "openai": {
      "api_url": "http://localhost:12434/engines/v1",
      "available_models": [
        {
          "name": "ai/qwen2.5-coder",
          "display_name": "Qwen 2.5 Coder (DMR)",
          "max_tokens": 8192
        }
      ]
    }
  }
}
```

## Open WebUI

[Open WebUI](https://github.com/open-webui/open-webui)는 로컬 모델을 위한 ChatGPT와 유사한 인터페이스를 제공합니다.

자세한 설정 방법은 [Open WebUI 통합](openwebui-integration.md)을 참고하세요.

## Aider

[Aider](https://aider.chat)는 터미널용 AI 페어 프로그래밍 도구입니다.

### 구성

환경 변수를 설정하거나 명령줄 플래그를 사용합니다.

```bash
export OPENAI_API_BASE=http://localhost:12434/engines/v1
export OPENAI_API_KEY=not-needed

aider --model openai/ai/qwen2.5-coder
```

또는 명령 하나로 실행합니다.

```console
$ aider --openai-api-base http://localhost:12434/engines/v1 \
        --openai-api-key not-needed \
        --model openai/ai/qwen2.5-coder
```

## LangChain

### Python

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    base_url="http://localhost:12434/engines/v1",
    api_key="not-needed",
    model="ai/qwen2.5-coder"
)

response = llm.invoke("Write a hello world function in Python")
print(response.content)
```

### JavaScript/TypeScript

```typescript
import { ChatOpenAI } from "@langchain/openai";

const model = new ChatOpenAI({
  configuration: {
    baseURL: "http://localhost:12434/engines/v1",
  },
  apiKey: "not-needed",
  modelName: "ai/qwen2.5-coder",
});

const response = await model.invoke("Write a hello world function");
console.log(response.content);
```

## LlamaIndex

```python
from llama_index.llms.openai_like import OpenAILike

llm = OpenAILike(
    api_base="http://localhost:12434/engines/v1",
    api_key="not-needed",
    model="ai/qwen2.5-coder"
)

response = llm.complete("Write a hello world function")
print(response.text)
```

## OpenCode

[OpenCode](https://opencode.ai/)는 개발자 워크플로에 직접 통합되도록 설계된 오픈 소스 코딩 어시스턴트입니다. 여러 모델 공급자를 지원하며, 공급자를 쉽게 전환할 수 있는 유연한 구성 시스템을 제공합니다.

### 구성

1. OpenCode를 설치합니다([문서](https://opencode.ai/docs/#install) 참고).
2. OpenCode 구성에서 DMR을 참조합니다. 전역으로는 `~/.config/opencode/opencode.json`에, 프로젝트별로는 프로젝트 루트의 `opencode.json` 파일에 설정합니다.

    ```json
    {
      "$schema": "https://opencode.ai/config.json",
      "provider": {
        "dmr": {
          "npm": "@ai-sdk/openai-compatible",
          "name": "Docker Model Runner",
          "options": {
            "baseURL": "http://localhost:12434/v1"
          },
          "models": {
            "ai/qwen2.5-coder": {
              "name": "ai/qwen2.5-coder"
            },
            "ai/llama3.2": {
              "name": "ai/llama3.2"
            }
          }
        }
      }
    }
    ```

3. OpenCode에서 원하는 모델을 선택합니다.

자세한 내용은 [이 Docker 블로그 게시물](https://www.docker.com/blog/opencode-docker-model-runner-private-ai-coding/)에서 확인할 수 있습니다.

## Claude Code

[Claude Code](https://claude.com/product/claude-code)는 에이전트 방식의 코딩을 위한 [Anthropic의](https://www.anthropic.com/) 명령줄 도구입니다. 터미널에서 동작하며, 코드베이스를 이해하고, 자연어 명령을 통해 일상적인 작업을 실행하고 복잡한 코드를 설명하고 Git 워크플로를 처리합니다.

### 구성

1. Claude Code를 설치합니다([문서](https://code.claude.com/docs/en/quickstart#step-1-install-claude-code) 참고).
2. `ANTHROPIC_BASE_URL` 환경 변수를 사용하여 Claude Code가 DMR을 가리키도록 합니다. 예를 들어 Mac이나 Linux에서 `gpt-oss:32k` 모델을 사용하려면 다음과 같이 합니다.

    ```bash
    ANTHROPIC_BASE_URL=http://localhost:12434 claude --model qwen2.5-coder
    ```

    Windows(PowerShell)에서는 다음과 같이 합니다.

    ```powershell
    $env:ANTHROPIC_BASE_URL="http://localhost:12434"
    claude --model gpt-oss:32k
    ```

!!! tip "Tip"

    매번 변수를 설정하지 않으려면 셸 프로필(`~/.bashrc`, `~/.zshrc` 또는 이에 해당하는 파일)에 추가합니다.

    ```shell
    export ANTHROPIC_BASE_URL=http://localhost:12434
    ```

자세한 내용은 [이 Docker 블로그 게시물](https://www.docker.com/blog/run-claude-code-locally-docker-model-runner/)에서 확인할 수 있습니다.

!!! note "Note"

    이 페이지의 다른 통합은 [OpenAI 호환 API](api-reference.md#openai-compatible-api)를 사용하지만, DMR은 여기서 사용하는 [Anthropic 호환 API](api-reference.md#anthropic-compatible-api)도 제공합니다.

## 흔한 문제

### "Connection refused" 오류

1. Docker Model Runner가 활성화되어 실행 중인지 확인합니다.

    ```console
    $ docker model status
    ```

2. TCP 액세스가 활성화되어 있는지 확인합니다.

    ```console
    $ curl http://localhost:12434/engines/v1/models
    ```

3. 다른 서비스가 포트 12434를 사용하고 있는지 확인합니다.

4. WSL에서 도구를 실행하면서 `localhost`를 통해 호스트의 DMR에 연결하려는 경우 바로 동작하지 않을 수 있습니다. WSL이 [미러링된 네트워킹](https://learn.microsoft.com/en-us/windows/wsl/networking#mirrored-mode-networking)을 사용하도록 구성하면 이 문제를 해결할 수 있습니다.

### "Model not found" 오류

1. 모델을 풀했는지 확인합니다.

    ```console
    $ docker model list
    ```

2. 네임스페이스를 포함한 전체 모델 이름을 사용합니다(예: `qwen2.5-coder`가 아니라 `ai/qwen2.5-coder`).

### 느린 응답 또는 타임아웃

1. 첫 번째 요청에서는 모델을 메모리에 로드해야 합니다. 이후 요청은 더 빠릅니다.

2. 더 작은 모델을 사용하거나 컨텍스트 크기를 조정하는 것을 고려합니다.

    ```console
    $ docker model configure --context-size 4096 ai/qwen2.5-coder
    ```

3. 사용 가능한 시스템 리소스(RAM, GPU 메모리)를 확인합니다.

### CORS 오류(웹 기반 도구)

브라우저 기반 도구를 사용하는 경우 CORS 허용 오리진에 해당 오리진을 추가합니다.

1. Docker Desktop: Settings > AI > CORS Allowed Origins
2. 도구의 URL을 추가합니다(예: `http://localhost:3000`).

## 사용 사례별 권장 모델

| 사용 사례 | 권장 모델 | 참고 |
|----------|-------------------|-------|
| 코드 자동 완성 | `ai/qwen3-coder` | 큰 컨텍스트 윈도우를 갖추고 코딩 작업에 최적화됨 |
| 에이전트 방식 코딩 | `ai/devstral-small-2` | Claude Code, OpenCode 같은 도구에 적합 |
| 범용 어시스턴트 | `ai/llama3.2` | 기능의 균형이 좋음 |
| 소형/고속 | `ai/smollm2` | 리소스 사용량이 적음 |
| 임베딩 | `ai/all-minilm` | RAG 및 시맨틱 검색용 |

## 다음 단계

- [API 레퍼런스](api-reference.md) - 전체 API 문서
- [구성 옵션](configuration.md) - 모델 동작 조정
- [Open WebUI 통합](openwebui-integration.md) - 웹 인터페이스 설정
