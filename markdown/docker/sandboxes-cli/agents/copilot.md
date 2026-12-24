<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/copilot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Copilot

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

이 가이드에서는 샌드박스 환경에서 GitHub Copilot의 인증, 구성, 사용법을 다룹니다.

공식 문서: [GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli)

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Copilot을 실행합니다.

```console
$ sbx run copilot ~/my-project
```

작업 공간 매개변수는 선택 사항이며 기본값은 현재 디렉터리입니다.

```console
$ cd ~/my-project
$ sbx run copilot
```

## 인증

Copilot에는 Copilot 접근 권한이 있는 GitHub 토큰이 필요합니다. [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)을 사용하여 토큰을 저장하세요.

```console
$ sbx secret set github --command 'gh auth token'
```

## 구성

샌드박스는 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

Copilot은 기본적으로 작업 공간 디렉터리를 신뢰하도록 구성되어 있어 작업 공간 파일에 대해 반복해서 확인하지 않고 작동합니다.

### 기본 시작 명령

추가 인수가 없으면 샌드박스는 다음을 실행합니다.

```text
copilot --yolo
```

`--` 뒤의 첫 번째 인수가 플래그이면(`-`로 시작하면) 인수가 기본 플래그 뒤에 추가되므로 `--yolo`가 유지됩니다.

```console
$ sbx run copilot -- -p "review this PR"   # runs copilot --yolo -p "review this PR"
```

프롬프트와 하위 명령은 [에이전트에 인수 전달하기](../usage.md#pass-arguments-to-an-agent)를 참고하세요.

## 기본 이미지

템플릿: `docker/sandbox-templates:copilot`

작업 공간 디렉터리를 신뢰하도록 미리 구성되어 있습니다.

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
