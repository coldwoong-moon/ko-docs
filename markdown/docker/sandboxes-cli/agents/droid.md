<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/droid/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Droid

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

Droid는 Factory의 코딩 에이전트입니다. [Droid 문서](https://docs.factory.ai/)를 참고하세요.

## 빠른 시작

프로젝트 디렉터리에 대한 샌드박스를 만들고 Droid를 실행합니다.

```console
$ sbx run droid ~/my-project
```

작업 공간 매개변수는 선택 사항이며 기본값은 현재 디렉터리입니다.

```console
$ cd ~/my-project
$ sbx run droid
```

## 인증

Droid를 사용하려면 [Factory 계정](https://factory.ai)이 필요합니다. 두 인증 방법 모두 Factory 서비스에 직접 인증합니다. 모델 제공자 키를 제공하는 다른 에이전트와 달리 Factory는 Factory 계정을 통해 모델 접근을 관리합니다.

**API 키**: [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)을 사용하여 Factory API 키를 저장하세요.

```console
$ sbx secret set droid
```

**OAuth**: API 키가 설정되어 있지 않으면 Droid가 처음 실행할 때 대화형으로 인증하라는 프롬프트를 표시합니다. 프록시가 OAuth 흐름을 처리하므로 자격 증명이 샌드박스 안에 저장되지 않습니다.

## 구성

샌드박스는 호스트의 사용자 수준 구성을 가져오지 않습니다. 작업 디렉터리의 프로젝트 수준 구성만 샌드박스 안에서 사용할 수 있습니다. 해결 방법은 [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

### 기본 시작 명령

샌드박스는 암시적 플래그 없이 `droid`를 실행합니다. `--` 뒤의 인수는 그대로 전달됩니다.

```console
$ sbx run droid -- exec "fix the build"
```

## 기본 이미지

템플릿: `docker/sandbox-templates:droid-docker`

승인 프롬프트 없이 실행되도록 미리 구성되어 있습니다. 인증 상태는 샌드박스를 다시 시작해도 유지됩니다.

도구를 미리 설치하거나 이 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
