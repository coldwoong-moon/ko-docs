<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/shell/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 셸

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

`sbx run shell`은 에이전트 바이너리가 미리 설치되지 않은 샌드박스 안의 Bash 로그인 셸로 진입합니다. 에이전트를 수동으로 설치하고 구성하거나, 사용자 지정 구현을 테스트하거나, 실행 중인 환경을 살펴볼 때 유용합니다.

```console
$ sbx run shell ~/my-project
```

`sbx run`은 기본적으로 현재 디렉터리를 작업 공간으로 사용합니다. 대화형 셸 대신 일회성 명령을 실행하려면 `--` 뒤에 전달하세요.

```console
$ sbx run shell -- -c "echo 'Hello from sandbox'"
```

[마운트 없는 샌드박스](../usage.md#choose-a-workspace)를 만들려면 작업 공간 경로 없이 `sbx create`를 사용한 다음 이름으로 연결하세요.

```console
$ sbx create --name scratch shell
$ sbx run --name scratch
```

## 기본 시작 명령

추가 인수가 없으면 샌드박스는 `bash -l`을 실행합니다. `--` 뒤의 첫 번째 인수가 플래그이면(`-`로 시작하면) `-l` 뒤에 추가되므로 로그인 셸 동작이 유지됩니다.

```console
$ sbx run shell -- -c "echo hi"   # runs bash -l -c "echo hi"
```

첫 번째 인수가 플래그가 아닌 단어이면 대신 `-l`을 대체합니다.

샌드박스를 실행하기 전에 [저장된 시크릿](../configuration/credentials/index.md#store-a-secret)을 사용하여 자격 증명을 저장하세요. 프록시가 이를 아웃바운드 API 요청에 주입하며, 자격 증명은 VM 안에 저장되지 않습니다.

```console
$ sbx secret set anthropic
$ sbx secret set openai
```

셸에 들어가면 에이전트와 그 의존성을 설치할 수 있습니다. Node.js와 npm은 포함되어 있지 않으므로 npm 기반 에이전트 설치 프로그램을 사용하기 전에 설치하세요. 복잡한 설정의 경우 매번 대화형으로 설치하는 대신 [워크로드 키트](../../sandboxes/kits/index.md)를 빌드하세요.

## 기본 이미지

셸 샌드박스는 Git, GitHub CLI, Docker Engine, Python, pip, uv가 포함된 Debian 기반 Docker Hardened Image를 사용합니다. 공유 도구와 전체 이미지 정의 링크는 [포함된 항목](index.md#whats-included)을 참고하세요. 미리 설치된 에이전트는 없습니다.
