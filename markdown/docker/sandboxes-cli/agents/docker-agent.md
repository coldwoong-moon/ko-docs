<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/docker-agent/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Agent

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

공식 문서: [Docker Agent](../../ai/docker-agent/index.md)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Docker Agent를 실행합니다.

```console
$ sbx run docker-agent ~/my-project
```

`sbx run docker-agent`는 기본적으로 현재 디렉터리를 작업 공간으로 사용하므로 프로젝트 안에서 실행할 수 있습니다.

[마운트 없는 샌드박스](../usage.md#choose-a-workspace)를 만들려면 작업 공간 경로 없이 `sbx create`를 사용한 다음 이름으로 연결하세요.

## 인증

Docker Agent는 여러 제공자를 지원합니다. [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)으로 사용하려는 제공자의 키를 저장하세요.

```console
$ sbx secret set openai
$ sbx secret set anthropic
$ sbx secret set google
$ sbx secret set xai
$ sbx secret set nebius
$ sbx secret set mistral
$ sbx secret set openrouter
```

사용하려는 제공자만 구성하면 됩니다. Docker Agent는 사용 가능한 자격 증명을 감지하고 요청을 적절한 제공자로 라우팅합니다.

## 구성

샌드박스는 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
docker-agent run --yolo
```

플래그, 프롬프트 또는 구성 파일을 전달하려면 [에이전트에 인수 전달하기](../usage.md#pass-arguments-to-an-agent)를 참고하세요.

## 기본 이미지

샌드박스는 `docker/sandbox-templates:docker-agent`를 사용합니다. 이 기본 이미지 위에 자신의 이미지를 빌드하려면 [기본 이미지](../../sandboxes/kits/author/base-images.md)를 참고하세요.
