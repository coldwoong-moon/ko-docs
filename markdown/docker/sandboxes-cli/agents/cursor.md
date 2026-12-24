<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/cursor/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cursor

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

공식 문서: [Cursor CLI](https://cursor.com/cli)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Cursor를 실행합니다.

```console
$ sbx run cursor ~/my-project
```

`sbx run`은 기본적으로 현재 디렉터리를 작업 공간으로 사용합니다.

```console
$ cd ~/my-project
$ sbx run cursor
```

[마운트 없는 샌드박스](../usage.md#choose-a-workspace)를 만들려면 작업 공간 경로 없이 `sbx create`를 사용한 다음 이름으로 연결하세요.

## 인증

Cursor는 API 키와 OAuth의 두 가지 인증 방법을 지원합니다.

**API 키**: [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)을 사용하여 Cursor API 키를 저장하세요.

```console
$ sbx secret set cursor
```

**OAuth**: API 키가 설정되어 있지 않으면 Cursor가 처음 실행할 때 대화형으로 로그인하라는 프롬프트를 표시합니다. 프록시가 `api2.cursor.sh/auth/poll`과의 토큰 교환을 가로채므로 자격 증명은 호스트에서 관리되며 샌드박스 안에 저장되지 않습니다.

## 구성

샌드박스는 `~/.cursor` 같은 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

Cursor는 작업 공간의 `AGENTS.md`에서 에이전트별 지침을 읽습니다.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
cursor-agent --yolo
```

`--` 뒤의 첫 번째 인수가 플래그이면(`-`로 시작하면) 인수가 기본 플래그 뒤에 추가되므로 `--yolo`가 유지됩니다.

```console
$ sbx run --name <sandbox-name> -- -p "refactor this"   # runs cursor-agent --yolo -p "refactor this"
```

프롬프트와 하위 명령은 [에이전트에 인수 전달하기](../usage.md#pass-arguments-to-an-agent)를 참고하세요.

## 기본 이미지

템플릿: `docker/sandbox-templates:cursor-agent-docker`

요청이 호스트 프록시를 통과하도록 에이전트 트래픽에 HTTP/1.1과 서버 전송 이벤트(server-sent events)를 사용하게 미리 구성되어 있습니다. 인증 상태는 샌드박스를 다시 시작해도 유지됩니다.

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
