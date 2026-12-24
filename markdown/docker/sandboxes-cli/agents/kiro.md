<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/kiro/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Kiro

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

공식 문서: [Kiro CLI](https://kiro.dev/docs/cli/)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Kiro를 실행합니다.

```console
$ sbx run kiro ~/my-project
```

작업 공간 매개변수는 선택 사항이며 기본값은 현재 디렉터리입니다.

```console
$ cd ~/my-project
$ sbx run kiro
```

처음 실행하면 Kiro가 디바이스 플로(device flow)를 사용하여 인증하라는 프롬프트를 표시합니다.

## 인증

Kiro는 웹 브라우저를 통한 대화형 로그인이 필요한 디바이스 플로 인증을 사용합니다. 이 방법은 API 키를 직접 저장하지 않고 안전한 인증을 제공합니다.

### 디바이스 플로 로그인

Kiro를 처음 실행하면 인증하라는 프롬프트가 표시됩니다.

1. Kiro가 URL과 확인 코드를 표시합니다.
2. 웹 브라우저에서 URL을 엽니다.
3. 확인 코드를 입력합니다.
4. 브라우저에서 인증 흐름을 완료합니다.
5. 터미널로 돌아가면 Kiro가 자동으로 진행합니다.

인증 세션은 샌드박스에 유지되며, 샌드박스를 삭제하고 다시 만들지 않는 한 반복해서 로그인할 필요가 없습니다.

### 수동 로그인

실행 중인 샌드박스에서 로그인 흐름을 수동으로 시작하려면 `sbx exec`를 사용하여 Kiro를 직접 실행하세요.

```console
$ sbx exec -it <sandbox-name> kiro-cli login --use-device-flow
```

이 명령은 코딩 세션을 시작하지 않고 디바이스 플로 인증을 시작합니다.

### 인증 유지

Kiro는 샌드박스 안의 `~/.local/share/kiro-cli/data.sqlite3`에 인증 상태를 저장합니다. 이 데이터베이스는 샌드박스가 존재하는 동안 유지됩니다. 샌드박스를 삭제하면 다시 만들 때 다시 인증해야 합니다.

## 구성

샌드박스는 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

Kiro는 최소한의 구성만 필요합니다. 에이전트는 기본적으로 모든 도구를 신뢰하는(trust-all-tools) 모드로 실행되어 반복되는 승인 프롬프트 없이 명령을 실행할 수 있습니다.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
kiro-cli chat --trust-all-tools
```

Kiro 이미지는 `ENTRYPOINT`에 `chat --trust-all-tools`를 저장하므로 전달된 인수 앞에 이 접두사가 유지됩니다. `chat`을 반복하지 말고 프롬프트를 직접 전달하세요.

```console
$ sbx run kiro -- "explain this project"
```

이 명령은 `kiro-cli chat --trust-all-tools "explain this project"`를 실행합니다. `sbx run kiro -- --resume`처럼 플래그를 전달할 수도 있습니다.

다른 Kiro 하위 명령을 실행하려면 [수동 로그인](#manual-login)에 나온 것처럼 실행 중인 샌드박스에서 `sbx exec`를 사용하세요.

## 기본 이미지

템플릿: `docker/sandbox-templates:kiro`

인증 상태는 샌드박스를 다시 시작해도 유지됩니다.

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
