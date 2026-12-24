<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/tutorials/run-an-agent.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스에서 코딩 에이전트 실행하기

코딩 에이전트는 명령 실행, 도구 설치, Docker 사용을 승인받느라 멈추지 않고 할 수 있는 완전 자율 모드에서 더 빠르게 일할 수 있습니다. 하지만 내 머신에서 에이전트에게 직접 그런 접근 권한을 주면 실수의 영향 범위도 넓어집니다.

Docker Sandboxes는 에이전트를 사용하는 방식이 아니라 에이전트가 실행되는 위치를 바꿉니다. 에이전트는 자체 운영 체제와 Docker 데몬을 갖춘 전용 환경을 얻습니다. 프로젝트는 호스트에서 계속 사용할 수 있고, 에이전트가 설치한 도구와 시스템 변경 사항은 버릴 수 있는 환경 안에 머뭅니다.

!!! note "Note"

    컨테이너에 익숙하다면 [Docker Sandboxes와 컨테이너의 차이점][sandboxes-vs-containers]을 참고하세요.

[sandboxes-vs-containers]: <https://www.docker.com/products/docker-sandboxes/vs-containers/>

이 튜토리얼에서는 기존 코딩 에이전트 워크플로를 로컬 샌드박스로 옮깁니다. 클라우드 워크플로는 [클라우드 샌드박스 시작하기](https://docs.docker.com/sandboxes-cli/cloud/#get-started)를 참고하세요.

## 시작하기 전에

- 에이전트가 작업할 프로젝트 디렉터리를 준비합니다.
- [지원되는 코딩 에이전트](https://docs.docker.com/sandboxes-cli/agents/)를 사용할 수 있어야 합니다.

호스트에 Docker Desktop이나 Docker Engine이 없어도 됩니다.

## 설치하고 로그인하기

사용하는 운영 체제에 맞게 [Docker Sandboxes를 설치](https://docs.docker.com/sandboxes-cli/install/)한 다음 Docker에 로그인합니다.

```console
$ sbx login
```

## 에이전트 설정 가져오기

이 단계는 선택 사항입니다. 깨끗한 에이전트 설정으로 시작하려면 건너뜁니다.

호스트에서 에이전트 스킬을 사용한다면 미리 확인하고 가져옵니다.

```console
$ sbx skills import --dry-run
$ sbx skills import
```

가져온 스킬은 모든 샌드박스의 지원 에이전트에서 사용할 수 있습니다. 이 기능은 실험적입니다. 지원 에이전트와 보안 고려 사항은 [에이전트 스킬 공유하기](https://docs.docker.com/sandboxes-cli/workflows/agent-skills/)를 참고하세요.

## 인증 방법 선택하기

에이전트에는 모델 제공자에 대한 접근 권한이 필요합니다. 구독 로그인은 OAuth를 사용하고, API 키는 호스트에 저장되어 샌드박스 프록시를 통해 에이전트에 제공됩니다. 준비 단계에 맞는 에이전트와 인증 방법을 선택합니다.

사용하는 에이전트의 인증 방법을 선택합니다.

- ChatGPT 구독으로 Codex 사용: 시크릿을 구성할 필요가 없습니다. `sbx`가 샌드박스를 만들기 전에 호스트에서 OpenAI 로그인 절차를 엽니다.
- Claude 구독으로 Claude Code 사용: 시크릿을 구성할 필요가 없습니다. Claude Code가 시작되면 샌드박스 안에서 `/login`을 입력합니다.
- OpenAI API 키로 Codex 사용: `sbx secret set openai`를 실행합니다.
- Anthropic API 키로 Claude Code 사용: `sbx secret set anthropic`을 실행합니다.
- API 키로 OpenCode 사용: 서비스 이름 `anthropic`, `openai`, `openrouter`, `google` 중 하나로 `sbx secret set`을 실행합니다.

지원되는 API 키를 이미 셸에서 내보냈다면 따로 설정하는 대신 가져올 수 있습니다.

```console
$ sbx secret import --dry-run
$ sbx secret import
```

모의 실행은 `sbx`가 찾은 내보낸 키를 보여 줍니다. 가져오기 명령은 각 키를 저장하기 전에 확인을 요청합니다. 모의 실행에서 아무것도 찾지 못하면 선택기에 나온 `sbx secret set` 명령을 사용합니다. 다른 시크릿 소스는 [자격 증명](https://docs.docker.com/sandboxes-cli/configuration/credentials/)을, 에이전트별 인증은 [지원되는 코딩 에이전트](https://docs.docker.com/sandboxes-cli/agents/)를 참고하세요.

## 에이전트 실행하기

프로젝트를 열고 원하는 에이전트를 시작합니다. 이 예제에서는 Codex를 사용합니다.

```console
$ cd ~/my-project
$ sbx run --name my-project codex
```

`codex`를 `claude`, `copilot`, `cursor`, `gemini` 같은 다른 지원 에이전트 식별자로 바꿀 수 있습니다.

샌드박스를 처음 실행하면 `sbx`가 기본 네트워크 정책을 선택하라고 요청합니다. 이 정책은 샌드박스가 접근할 수 있는 외부 서비스를 제어합니다. **Balanced**를 선택하면 일반적인 개발 서비스는 허용하고 나머지 대상은 기본적으로 차단합니다. 이 규칙은 나중에 [`sbx policy`](https://docs.docker.com/ai-governance/local/network-rules/)로 바꿀 수 있습니다.

내장 통합은 코딩 에이전트를 완전 자율 모드로 시작합니다. 예를 들어 Codex는 승인을 우회하고, Claude Code는 권한 프롬프트를 건너뛰며, Cursor, Copilot, Gemini는 YOLO 모드를 사용합니다. 이러한 플래그를 직접 추가할 필요가 없습니다.

호스트에서 맡기던 것과 같은 작업을 에이전트에게 맡깁니다. 소스 변경 사항은 작업 트리에 나타나므로 평소 쓰던 도구로 살펴볼 수 있습니다.

```console
$ git diff
```

프로젝트 디렉터리는 샌드박스 경계의 예외입니다. 읽기와 쓰기가 가능하게 공유되므로 에이전트가 파일을 수정하거나 삭제할 수 있고, 그 변경 사항을 바로 볼 수 있습니다. 작업물을 버전 관리 아래에 두세요. 에이전트가 설치한 도구와 샌드박스 운영 체제의 변경 사항은 샌드박스 안에 머뭅니다.

## 돌아오거나 새로 시작하기

작업을 마치면 에이전트를 종료합니다. 나중에 같은 환경에 다시 연결할 수 있습니다.

```console
$ sbx run --name my-project
```

깨끗한 환경이 필요하면 샌드박스를 제거합니다.

```console
$ sbx rm my-project
```

샌드박스를 제거하면 환경과 그 안에 설치된 모든 것이 삭제됩니다. 프로젝트 디렉터리는 삭제되지 않습니다.

## 달라진 점

프로젝트, 에이전트, 스킬, 자격 증명, 프롬프트 작업 방식은 그대로 유지했습니다. 본질적인 변화는 에이전트를 `sbx run`으로 시작한 것뿐입니다. 그 결과 완전 자율 실행이 직접 제어하고 버릴 수 있는 환경으로 옮겨졌습니다.

## 다음 단계

Docker Sandboxes 매뉴얼로 이어서 학습하세요.

- 일상적인 명령으로 [샌드박스 관리하기](https://docs.docker.com/sandboxes-cli/usage/)
- 인증과 설정을 위해 [코딩 에이전트 구성하기](https://docs.docker.com/sandboxes-cli/agents/)
- 작업 공간, 네트워크, 자격 증명 접근에 대한 [보안 기본값 검토하기](https://docs.docker.com/sandboxes/security/defaults/)
