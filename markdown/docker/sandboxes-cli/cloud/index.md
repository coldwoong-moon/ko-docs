<!-- 원문: https://docs.docker.com/sandboxes-cli/cloud/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 샌드박스

클라우드 샌드박스는 Docker 관리형 인프라에서 실행되므로 컴퓨터가 오프라인일 때도 에이전트가 계속 작업할 수 있습니다. 로컬에서 사용하는 것과 같은 CLI를 사용하고, 지원하는 명령에 `--cloud`를 추가하세요. 예를 들어 클라우드 샌드박스의 목록을 표시합니다.

```console
$ sbx --cloud ls
```

클라우드 샌드박스와 로컬 샌드박스는 상태가 분리되어 있고 기능이 다릅니다. 클라우드 샌드박스는 호스트 작업 공간을 마운트하거나 호스트 하드웨어를 사용할 수 없으며, 시크릿, 네트워크 정책, 포트, 수명 주기가 클라우드에서 관리됩니다. 로컬 워크플로를 조정하기 전에 [로컬과 클라우드의 차이점](../../sandboxes/local-and-cloud.md)을 참고하세요.

## 사전 요구 사항

클라우드 샌드박스를 사용하려면 다음이 필요합니다.

- [`sbx` CLI](../install.md) 버전 0.45.0 이상
- 활성 [클라우드 샌드박스 구독](../../sandboxes-web/signup.md#activate-cloud-access)이 있는 개인 Docker 계정

이 안내에서는 [종량제 컴퓨팅 크기](../../subscription-billing/plans/docker-sandboxes.md#sandbox-compute)를 사용합니다.

### CLI에서 로그인하기

구독할 때 사용한 것과 같은 Docker 계정으로 로그인합니다.

```console
$ sbx login
```

브라우저가 없는 CI 및 기타 환경에서는 구독한 계정의 Docker 개인 액세스 토큰(PAT)으로 로그인하세요.

```console
$ echo "$DOCKER_PAT" | sbx login --username <your-docker-id> --password-stdin
```

PAT 설정 지침은 [CI 및 헤드리스 사용](../workflows/automation.md)을 참고하세요.

클라우드 연결과 계정 접근 권한을 확인합니다.

```console
$ sbx --cloud diagnose
```

확인 결과 계정에 접근 권한이 없다고 나오면 [계정 접근 권한 확인하기](../../sandboxes-web/signup.md#check-account-access)를 따르세요.

## 시작하기

이 안내의 종량제 샌드박스에는 1시간의 시간 제한이 있습니다. 다른 수명이나 타임아웃 동작을 선택하려면 [클라우드 샌드박스 수명 관리하기](lifetimes.md)를 참고하세요.

연결하지 않고 Claude Code 샌드박스를 만듭니다. 두 예제 모두 다음 단계에서 공개 프로젝트를 클론할 수 있도록 GitHub 접근을 허용합니다.

- Docker 추론 크레딧을 사용하려면 추론 키트로 샌드박스를 만드세요.

    ```console
    $ sbx --cloud create --name cloud-project --allow-network github.com:443 --kit docker/inference claude
    ```

- 자신의 Anthropic API 키를 사용하려면 클라우드 시크릿 저장소에 키를 저장하세요.

    ```console
    $ sbx --cloud secret set anthropic
    $ sbx --cloud create --name cloud-project --allow-network github.com:443 claude
    ```

클라우드 샌드박스는 로컬 작업 공간 경로를 받지 않습니다. 샌드박스 안에서 공개 [Welcome to Docker 저장소](https://github.com/docker/welcome-to-docker)를 클론하세요.

```console
$ sbx --cloud exec cloud-project git clone \
    https://github.com/docker/welcome-to-docker.git /home/agent/workspace/project
```

에이전트에 연결합니다.

```console
$ sbx --cloud attach cloud-project
```

Claude에게 `/home/agent/workspace/project`를 살펴보고 애플리케이션에 대한 설명을 `/home/agent/workspace/review.md`에 작성하도록 요청하세요. 파일이 준비되면 `Ctrl+\`를 눌러 연결을 분리하고 에이전트를 계속 실행 상태로 둡니다.

결과를 컴퓨터로 복사합니다.

```console
$ sbx --cloud cp cloud-project:/home/agent/workspace/review.md ./review.md
```

결과를 읽은 다음 작업이 끝나면 샌드박스를 제거합니다.

```console
$ sbx --cloud rm cloud-project
```

제거하면 샌드박스에만 저장된 파일이 삭제됩니다. 자신의 프로젝트를 사용할 때는 비공개 저장소를 클론하기 전에 [파일 전송하기](usage.md#transfer-files)와 [클라우드 에이전트 인증하기](../configuration/credentials/index.md#store-a-secret)를 참고하세요.

공유, 원격 개발, 로컬 핸드오프 워크플로의 단계별 안내는 [Docker Sandboxes 가이드](../../sandboxes-web/guides/index.md)를 참고하세요.

## 더 알아보기

- [Docker Sandboxes 가입하기](../../sandboxes-web/signup.md)에서는 요금제와 계정 접근 권한을 다룹니다.
- [로컬과 클라우드의 차이점](../../sandboxes/local-and-cloud.md)에서는 두 실행 환경을 비교합니다.
- [클라우드 샌드박스 사용하기](usage.md)에서는 생성, 파일, 포트, 수명 주기를 다룹니다.
- [클라우드 에이전트 인증하기](../configuration/credentials/index.md#store-a-secret)에서는 클라우드 전용 시크릿, API 키, OAuth를 다룹니다.
- [클라우드 네트워크 정책 관리하기](network-policy.md)에서는 계정 수준과 샌드박스 수준의 네트워크 접근을 다룹니다.
- [샌드박스 이동하기](move.md)에서는 로컬 환경과 클라우드 환경 사이의 파일 시스템 전송을 설명합니다.
- [`sbx` CLI 레퍼런스](https://docs.docker.com/reference/cli/sbx/)에는 명령과 옵션이 나열되어 있습니다.
