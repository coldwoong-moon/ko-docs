<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/opencode/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenCode

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

공식 문서: [OpenCode](https://opencode.ai/docs)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 OpenCode를 실행합니다.

```console
$ sbx run opencode ~/my-project
```

`sbx run`은 기본적으로 현재 디렉터리를 작업 공간으로 사용합니다.

```console
$ cd ~/my-project
$ sbx run opencode
```

[마운트 없는 샌드박스](../usage.md#choose-a-workspace)를 만들려면 작업 공간 경로 없이 `sbx create`를 사용한 다음 이름으로 연결하세요.

OpenCode는 선호하는 LLM 제공자를 선택하고 에이전트와 상호작용할 수 있는 TUI(텍스트 사용자 인터페이스)를 시작합니다.

## 인증

Docker 추론 크레딧을 사용하려면 [추론 키트로 시작](../start.md#use-docker-inference)하세요.

OpenCode에서 자신의 제공자를 사용할 때는 [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)으로 사용하려는 제공자의 키를 저장하세요.

```console
$ sbx secret set openai
$ sbx secret set anthropic
$ sbx secret set google
$ sbx secret set xai
$ sbx secret set groq
$ sbx secret set aws
$ sbx secret set openrouter
```

사용하려는 제공자만 구성하면 됩니다. OpenCode는 사용 가능한 자격 증명을 감지하고 해당 제공자를 TUI에 표시합니다.

### GitHub Copilot

OpenCode에서 GitHub Copilot 모델을 사용하려면 Copilot 접근 권한이 있는 계정의 [GitHub 자격 증명](../workflows/authentication.md#github-cli)을 구성하세요. OpenCode가 시작되면 Docker Sandboxes가 해당 자격 증명을 사용하여 GitHub Copilot 제공자를 구성합니다. OpenCode 안에서 별도로 디바이스 로그인을 할 필요가 없습니다.

### OpenCode Zen API 키

OpenCode Zen API 키는 `sbx secret set`이 지원하는 기본 제공 OpenCode 자격 증명에 포함되지 않습니다. OpenCode Zen API 키를 사용하려면 [사용자 지정 시크릿](../configuration/credentials/custom-secrets.md)으로 저장하세요.

호스트에서 `OPENCODE_API_KEY` 환경 변수를 설정한 다음 저장합니다.

```console
$ printf '%s' "$OPENCODE_API_KEY" | sbx secret set-custom \
    --host opencode.ai \
    --env OPENCODE_API_KEY \
    --value-stdin
```

사용자 지정 시크릿은 실제 키를 호스트 시크릿 저장소에 보관합니다. 샌드박스는 `OPENCODE_API_KEY`를 자리표시자로 받으며, 호스트 측 프록시는 `opencode.ai`로 보내는 요청에서 이 자리표시자를 실제 키로 바꿉니다.

OpenCode Zen에는 `opencode.ai`에 대한 네트워크 접근도 필요합니다.

```console
$ sbx policy allow network opencode.ai:443
```

전역 사용자 지정 시크릿을 추가하면 샌드박스 안에서 새 환경 변수를 사용할 수 있도록 기존 OpenCode 샌드박스를 다시 만드세요.

## 모델 선택

`sbx run --model`로 로컬 모델이나 추론 엔드포인트를 선택하려면 [로컬 및 호스팅 모델 사용하기](../configuration/models.md)를 참고하세요.

`--model`을 사용하면 모델이 지원하는 사고 수준을 OpenCode 변형(variant)으로 사용할 수 있습니다. Ctrl+T를 눌러 차례로 전환하세요.

## 구성

샌드박스는 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

OpenCode는 TUI 인터페이스를 사용하며 광범위한 구성 파일이 필요하지 않습니다. 에이전트는 시작할 때 제공자를 선택하라는 프롬프트를 표시하며, 세션 중에 제공자를 전환할 수 있습니다.

### 기본 시작 명령

샌드박스는 암시적 플래그 없이 `opencode`를 실행합니다. `--` 뒤의 인수는 그대로 전달됩니다. 예를 들어 기존 세션을 재개하려면 다음과 같이 합니다.

```console
$ sbx run --name <sandbox-name> -- -s <session-id>
```

### TUI 모드

OpenCode는 기본적으로 TUI 모드로 시작합니다. 인터페이스에는 다음이 표시됩니다.

- 사용 가능한 LLM 제공자(구성된 자격 증명 기준)
- 현재 대화 기록
- 파일 작업과 도구 사용
- 실시간 에이전트 응답

키보드 단축키를 사용하여 인터페이스를 탐색하고 에이전트와 상호작용하세요.

## 기본 이미지

템플릿: `docker/sandbox-templates:opencode`

OpenCode는 샌드박스 프록시를 통한 자동 자격 증명 주입으로 여러 LLM 제공자를 지원합니다.

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
