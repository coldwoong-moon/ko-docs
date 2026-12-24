<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/codex/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Codex

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

공식 문서: [Codex CLI](https://developers.openai.com/codex/cli)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Codex를 실행합니다.

```console
$ sbx run codex ~/my-project
```

`sbx run`은 기본적으로 현재 디렉터리를 작업 공간으로 사용합니다.

```console
$ cd ~/my-project
$ sbx run codex
```

[마운트 없는 샌드박스](../usage.md#choose-a-workspace)를 만들려면 작업 공간 경로 없이 `sbx create`를 사용한 다음 이름으로 연결하세요.

## 샌드박스 제거 후 대화 보존하기

로컬 샌드박스를 제거하고 다시 만들 때 Codex 대화를 유지하려면 샌드박스를 만들 때 세션 믹스인을 추가하세요. 명령과 대화를 재개하는 단계는 [Claude Code 및 Codex 대화 보존하기](../use-kits.md#preserve-claude-code-and-codex-conversations)를 참고하세요.

## 인증

Docker 추론 크레딧을 사용하려면 [추론 키트로 시작](../start.md#use-docker-inference)하세요.

기본 OpenAI 모델의 경우 OpenAI 자격 증명을 저장하지 않았다면 `sbx run codex`가 호스트에서 인증하라는 프롬프트를 표시합니다. 인증은 샌드박스를 시작하기 전에 이루어지므로 자격 증명이 샌드박스 안에 노출되지 않습니다.

인증을 미리 설정하려면 다음 방법 중 하나를 선택하세요.

**OAuth**: 호스트에서 다음 명령으로 OAuth 흐름을 시작합니다.

```console
$ sbx secret set openai --oauth
```

이 명령은 인증을 위한 브라우저 창을 열고 발급된 토큰을 OS 키체인에 저장합니다. OAuth 흐름은 샌드박스 안이 아니라 호스트에서 실행되므로 별도 설정 없이 브라우저 기반 인증이 작동합니다.

**API 키**: [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)을 사용하여 OpenAI API 키를 저장하세요.

```console
$ sbx secret set openai
```

자세한 내용은 [자격 증명](../configuration/credentials/index.md)을 참고하세요.

## 모델 선택

로컬 모델이나 다른 추론 제공자와 함께 Codex를 사용하려면 [로컬 및 호스팅 모델 사용하기](../configuration/models.md)를 참고하세요.

## 구성

샌드박스는 `~/.codex` 같은 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
codex --dangerously-bypass-approvals-and-sandbox
```

프롬프트를 전달할 때 우회 모드를 유지하려면 플래그를 앞에 넣으세요.

```console
$ sbx run --name <sandbox-name> -- --dangerously-bypass-approvals-and-sandbox "fix the build"
```

인수 전달 규칙은 [에이전트에 인수 전달하기](../usage.md#pass-arguments-to-an-agent)를 참고하세요.

## 기본 이미지

템플릿: `docker/sandbox-templates:codex`

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
