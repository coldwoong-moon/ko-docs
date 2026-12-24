<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/antigravity/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Antigravity

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

[Google Antigravity CLI 문서](https://antigravity.google/docs/cli/using/)를 참고하세요.

## 빠른 시작

샌드박스를 만들기 전에 호스트에서 다음 명령을 실행하고 프롬프트에 Gemini API 키를 입력하세요.

```console
$ sbx secret set google
```

!!! warning "Warning"

    Antigravity가 프롬프트를 표시하더라도 Google로 로그인하지 마세요. 이 로그인은 Docker Sandboxes의 자격 증명 관리를 우회하고 샌드박스 안의 에이전트에 Google OAuth 토큰에 대한 접근 권한을 부여합니다. 대신 호스트에서 `sbx secret set google`을 사용하세요.

Antigravity는 `sbx`에 기본 제공 단축 이름이 없습니다. 프로젝트의 샌드박스에서 실행하려면 [Antigravity 키트](https://hub.docker.com/r/sbx/antigravity)를 `sbx run`에 전달하세요. 기본적으로 Antigravity는 [승인을 요청하지 않고 도구를 실행](#default-startup-command)합니다.

```console
$ sbx run sbx/antigravity:latest ~/my-project
```

현재 디렉터리를 사용하려면 작업 공간 경로를 생략하세요.

```console
$ cd ~/my-project
$ sbx run sbx/antigravity:latest
```

## 인증

`google` 자격 증명이 있으면 키트가 Gemini 제공자를 선택하고 `GEMINI_API_KEY`를 자리표시자로 설정합니다. 샌드박스 프록시는 요청을 Gemini API로 전달할 때 자리표시자를 API 키로 바꿉니다. 에이전트는 키를 절대 받지 않습니다. [자격 증명 주입의 작동 방식](../../sandboxes/credentials/injection.md)을 참고하세요.

## 구성

샌드박스는 호스트에서 사용자 수준 Antigravity 설정을 가져오지 않습니다. [샌드박스가 사용자 수준 에이전트 구성을 사용하지 않는 이유는 무엇인가요?](../faq.md#why-doesnt-the-sandbox-use-my-user-level-agent-configuration)를 참고하세요.

### 기본 시작 명령

키트는 다음 명령으로 Antigravity를 시작합니다.

```text
agy --dangerously-skip-permissions
```

Antigravity의 표준 승인 프롬프트를 사용하려면 호스트에서 다른 터미널을 열고 실행 중인 샌드박스에서 `agy`를 직접 실행하세요.

```console
$ sbx exec -it <sandbox-name> agy
```

## 기본 이미지

`sbx/antigravity:latest` 키트는 Docker Hardened Images를 사용합니다. 도구를 추가하거나 샌드박스를 사용자 지정하려면 [키트 실행하기](../use-kits.md)를 참고하세요.
