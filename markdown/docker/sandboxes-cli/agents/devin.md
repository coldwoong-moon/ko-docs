<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/devin/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Devin

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

공식 문서: [Devin CLI](https://docs.devin.ai/work-with-devin/devin-cli)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Devin을 실행합니다.

```console
$ sbx run devin ~/my-project
```

작업 공간 매개변수는 선택 사항이며 기본값은 현재 디렉터리입니다.

```console
$ cd ~/my-project
$ sbx run devin
```

## 인증

처음 실행하면 Devin이 샌드박스 안에서 대화형으로 로그인하라는 프롬프트를 표시합니다. 로그인한 후에는 Docker Sandboxes가 재사용 가능한 자격 증명을 호스트에서 관리하고 프록시를 통해 이후의 Devin 샌드박스에 제공합니다.

## 구성

샌드박스는 호스트의 사용자 수준 Devin 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

Devin은 작업 공간의 `AGENTS.md`에서 에이전트별 지침을 읽고 [공유 에이전트 스킬](../workflows/agent-skills.md) 저장소를 사용합니다.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
devin --permission-mode dangerous --respect-workspace-trust=false
```

## 기본 이미지

템플릿: `docker/sandbox-templates:devin-docker`

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
