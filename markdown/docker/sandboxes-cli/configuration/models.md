<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/models/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 모델과 호스팅 모델 사용하기

`sbx run --model`을 사용하여 에이전트의 요청에 응답할 모델과 서비스를 선택합니다. 에이전트는 로컬 샌드박스 안에서 실행됩니다. 모델은 호스트, 호스팅 제공자, 또는 직접 구성한 추론 엔드포인트에서 실행할 수 있습니다.

이 페이지에서는 기본 제공 `claude`, `codex`, `opencode` 에이전트를 다룹니다. 에이전트에 필요한 도구 호출과 컨텍스트 길이를 지원하는 모델을 선택하세요. `--model`은 클라우드 샌드박스에서 지원되지 않습니다.

!!! note "Note"

    모델 선택은 실험적 기능입니다. 다음 예시를 따라 하기 전에 활성화하세요.

로컬 또는 클라우드 샌드박스에서 [Docker AI Models](../../sandboxes/models.md)로 Docker 추론 크레딧을 사용할 수도 있습니다.

## 번들 모델 서비스

Docker Sandboxes에는 `sbx`와 함께 설치되는 모델 관리 도구 `llmman`이 포함되어 있습니다. 로컬 모델을 제공하고 호스팅 제공자나 사용자 지정 엔드포인트로 요청을 전달합니다. 별도로 설치할 필요가 없습니다.

기본적으로 Docker Sandboxes 데몬은 호스트에서 `llmman`을 시작하고 데몬이 중지될 때 함께 중지합니다. `llmman`은 시작할 때 필요하면 llama.cpp 런타임을 다운로드하므로, 첫 시작에는 이 다운로드를 위한 네트워크 접근이 필요합니다. `--model`을 사용한 적이 없어도 서비스가 시작됩니다.

샌드박스나 CLI가 종료된 후에도 서비스는 계속 실행됩니다. 샌드박스는 서비스의 모델 저장소와 로드된 모델을 공유합니다.

Linux에서 `llmman`은 먼저 Docker나 Podman으로 컨테이너에서 추론 서버를 실행하려고 시도합니다. 둘 다 사용할 수 없으면 다운로드한 바이너리를, 그다음 호스트의 `PATH`에 있는 `llama-server`를 시도합니다.

### 번들 서비스 비활성화하기

번들 모델 서비스를 사용하지 않는다면 서비스를 꺼서 런타임 다운로드를 건너뛸 수 있습니다.

```console
$ sbx settings set model.server.enabled false
$ sbx daemon restart
```

변경 사항을 적용하려면 데몬을 다시 시작합니다. 데몬이 실행 중이 아니었다면 설정 명령이 먼저 데몬을 시작하므로, 다시 시작하기 전에 서비스가 시작되어 다운로드를 시작할 수 있습니다.

번들 서비스를 꺼도 여전히 [Ollama를 사용](#use-ollama)할 수 있습니다. `llmman`이 관리하는 로컬 모델, 호스팅 제공자, 사용자 지정 엔드포인트를 사용하려면 서비스를 다시 켜세요.

번들 서비스를 다시 활성화하려면 다음과 같이 합니다.

```console
$ sbx settings set model.server.enabled true
$ sbx daemon restart
```

## 모델 선택 활성화하기

호스트에서 다음 명령을 실행합니다.

```console
$ sbx settings set platform.allowExperimentalFeatures true
$ sbx settings set feature.model true
```

`--provider` 플래그는 모델이 실행되는 위치를 선택합니다.

| 제공자 | 모델 대상 |
| --- | --- |
| 생략 또는 `llmman` | `llmman`이 관리하는 로컬 모델 |
| `ollama` | 호스트에 설치되어 있는 Ollama |
| 호스팅 제공자 ID | `openai`, `anthropic`처럼 `llmman`이 지원하는 제공자 |
| `model.providers`의 ID | 직접 구성한 엔드포인트 |

## 로컬 모델 실행하기

GGUF 모델 참조나 짧은 이름을 `--model`에 전달합니다.

```console
$ sbx run --model gemma4 claude
```

Docker Sandboxes는 필요하면 모델을 다운로드합니다. 모델은 호스트에서 실행되므로 메모리와 연산 요구 사항은 샌드박스의 리소스 제한과 별개입니다. 같은 모델로 다른 에이전트를 사용하려면 `claude`를 `codex`나 `opencode`로 바꾸세요.

### Ollama 사용하기

호스트에 Ollama를 설치하고 시작한 다음 `--provider`로 선택합니다.

```console
$ sbx run --model gemma4 --provider ollama claude
```

Docker Sandboxes는 `localhost:11434`에서 Ollama에 연결합니다. Ollama 프로세스를 설치하거나 시작하거나 관리하지는 않습니다.

## 호스팅 제공자 사용하기

`llmman`이 지원하는 제공자와 해당 제공자가 제공하는 모델을 선택합니다. 예를 들어 OpenAI API 키를 호스트에 저장한 다음 OpenAI 모델로 Codex를 실행합니다.

```console
$ sbx secret set openai
$ sbx run --provider openai --model gpt-5-nano codex
```

호스트의 `llmman` 서비스가 요청을 제공자에게 전달합니다. 호스팅 모델을 다운로드하거나 실행하지는 않습니다. 사용 가능한 제공자와 해당 API 키 변수 이름은 [llmman 제공자 문서](https://github.com/llmmanorg/llmman/blob/main/docs/providers.md)를 참고하세요.

### 제공자 인증

`--provider` 또는 `--overflow-provider`와 같은 ID를 사용하여 `sbx secret set <PROVIDER_ID>`로 API 키를 저장합니다. 이는 `model.providers`에 정의된 사용자 지정 제공자 ID에도 작동합니다. 샌드박스 범위 시크릿은 전역 시크릿보다 우선합니다.

샌드박스는 키 대신 자리표시자를 보냅니다. 호스트 프록시는 호스트의 `llmman` 서비스로 보내는 요청의 인증 헤더에서만 이를 저장된 키로 바꿉니다. 이 서비스는 그 키를 사용하여 선택한 제공자에 대한 요청을 인증합니다. 실제 키는 샌드박스 밖에 남아 있습니다.

제공자를 선택하면 Docker Sandboxes가 이 주입을 자동으로 구성합니다. 이 워크플로에는 `sbx secret set-custom`이나 도메인 주입 규칙이 필요하지 않습니다.

!!! warning "Warning"

    모델 제공자 자격 증명은 다른 샌드박스 자격 증명과 다르게 보호됩니다. 다른 자격 증명의 경우 프록시는 구성된 도메인으로만 주입을 제한합니다. 모델 제공자의 경우에는 대신 호스트의 `llmman` 서비스에 키를 제공합니다. 이 서비스는 자신이 지원하는 다른 엔드포인트로 키를 전달할 수 있으며, `--provider`를 선택한다고 해서 키가 해당 제공자의 엔드포인트로 제한되지는 않습니다.

사용할 수 있는 저장된 시크릿이 없다면 데몬을 시작하는 호스트 셸에서 키를 사용할 수 있게 하세요. 사용자 지정 엔드포인트의 경우 [`apiKeyEnv`](#connect-a-custom-endpoint)로 변수 이름을 선택합니다.

`llmman`은 데몬의 환경을 상속합니다. 그 환경에서 키를 설정하거나 변경한 후에는 업데이트된 변수가 있는 셸에서 `sbx daemon restart`를 실행하세요. 이렇게 하면 모델 서비스가 다시 시작되고 이를 사용하는 샌드박스의 모델 요청이 중단됩니다. `sbx run --model`을 실행하는 셸에서만 변수를 설정하면 이미 실행 중인 서비스는 업데이트되지 않습니다.

저장된 시크릿을 사용하면 환경에서 키를 로드하기 위해 데몬을 다시 시작할 필요가 없습니다. 에이전트의 기본 인증 절차는 [자격 증명 관리하기](credentials/index.md)를 참고하세요.

## 사용자 지정 엔드포인트 연결하기

`model.providers`를 사용하여 내부 GPU 서버와 같은 OpenAI 또는 Anthropic 호환 추론 엔드포인트에 연결합니다. 호스트에서 엔드포인트에 접근할 수 있어야 합니다.

이 설정은 제공자 ID를 키로 사용하는 JSON 객체입니다. 변경하기 전에 기존 값을 확인하세요.

```console
$ sbx settings get model.providers
```

OpenAI 호환 엔드포인트에는 `company`라는 제공자를 정의합니다.

```console
$ sbx settings set model.providers '{"company":{"url":"https://inference.example.com/v1","wire":"openai"}}'
```

URL을 엔드포인트의 기본 URL로 바꾸세요. `model.providers`를 설정하면 전체 객체가 대체되므로 유지할 기존 제공자를 모두 포함하세요.

| 필드 | 설명 |
| --- | --- |
| `url` | 필수 HTTP 또는 HTTPS 기본 URL로, 보통 `/v1`로 끝납니다. `/chat/completions`나 `/messages`를 뺀 기본 URL을 사용하세요. |
| `wire` | 엔드포인트의 API 형식으로, `openai`(기본값) 또는 `anthropic`입니다. 어떤 에이전트를 실행하는지와 관계없이 엔드포인트를 설명합니다. |
| `apiKeyEnv` | API 키가 들어 있는 선택적 호스트 환경 변수의 이름. 저장된 제공자 시크릿을 사용할 수 없을 때 대체 수단으로 사용됩니다. |
| `name` | 선택적 표시 이름. 기본값은 제공자 ID입니다. |

엔드포인트에 API 키가 필요하면 제공자 ID(`company`)를 사용하여 저장합니다. `--provider`로 해당 제공자를 선택하면 Docker Sandboxes가 인증을 구성합니다.

```console
$ sbx secret set company
$ sbx run --provider company --model <MODEL_NAME> claude
```

`--model`로 실행하면 Docker Sandboxes가 제공자 구성을 적용합니다. 같은 제공자를 `codex`나 `opencode`에도 사용할 수 있습니다.

## 기존 샌드박스의 모델 변경하기

샌드박스 이름과 선택한 모델을 전달합니다.

```console
$ sbx run --name <SANDBOX_NAME> --model <MODEL_NAME> --provider <PROVIDER_ID>
```

모델을 변경하면 샌드박스 컨테이너가 다시 만들어집니다. 작업 공간과 키트 소유 볼륨은 유지됩니다. `llmman`이 관리하는 로컬 모델을 선택하려면 `--provider`를 생략합니다.

## 추론 수준 선택하기

모델이 지원하는 추론 수준을 선택하려면 `--model`과 함께 `--variant`를 사용합니다. 예를 들어 `<MODEL_NAME>`을 `high` 추론 강도를 지원하는 OpenAI 모델로 바꾸면 해당 수준으로 Codex를 시작합니다.

```console
$ sbx run --provider openai --model <MODEL_NAME> --variant high codex
```

사용할 수 있는 값은 모델과 에이전트에 따라 다릅니다. 추론 수준은 `minimal`, `low`, `medium`, `high`, `xhigh`, `max`입니다. 일부 모델은 사고(thinking)를 비활성화하는 `none`이나 활성화하는 `thinking`을 지원합니다. 기본값을 사용하려면 `--variant`를 생략합니다.

Claude Code는 `none`이나 `minimal`을 지원하지 않습니다. Claude Code와 Codex에서 `--variant`는 연결된 세션이 필요하며 `--detach`와 조합할 수 없습니다. OpenCode에서는 초기 변형을 선택하며, OpenCode 안에서 바꿀 수 있습니다.

## 큰 요청에 다른 제공자 사용하기

로컬 모델의 컨텍스트 용량을 초과하는 요청을 처리하도록 로컬 모델을 다른 제공자와 짝지을 수 있습니다.

```console
$ sbx run --model gemma4 \
    --overflow-provider openai --overflow-model gpt-5-nano claude
```

모델 서비스를 시작하기 전에 [제공자 인증](#provider-authentication)을 구성하세요. `model.providers`에 정의된 제공자를 사용할 수도 있습니다. 두 오버플로 플래그가 모두 필요하며, 로컬 모델은 기본 `llmman` 제공자를 사용해야 합니다. 이 옵션은 `--provider ollama`나 `--provider`로 선택한 호스팅 제공자와 조합할 수 없습니다.

로컬 모델에 맞는 요청은 로컬에 머무릅니다. 오버플로 제공자로 라우팅된 요청은 내용을 해당 엔드포인트로 보내며 제공자 요금이 발생할 수 있습니다.
