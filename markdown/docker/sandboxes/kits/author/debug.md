<!-- 원문: https://docs.docker.com/sandboxes/kits/author/debug/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키트 디버깅하기

**제공 상태:** 얼리 액세스

설치 실패의 경우 `sbx create`나 `sbx run`의 출력에서 ✗로 표시된 명령을 찾으세요. 시작 실패의 경우 샌드박스 안의 `/var/log/sbx-kit-startup.log`를 읽으세요.

## 실패한 설치 명령 읽기

설치 명령이 실패하면 해당 행 아래에 출력의 마지막 40줄이 표시되고, 이어서 같은 명령을 키트의 기본 이미지에서 실행하는 `docker run` 줄이 표시됩니다.

```text
  ✗ Install ripgrep (kit=my-kit, user=0, exit 100)
    ── captured output ──
    E: Failed to fetch http://deb.debian.org/debian/dists/bookworm/InRelease  403  Forbidden
    E: Unable to locate package ripgrep
    ──────────────────────
  hint: reproduce locally with:
    docker run --rm -u 0 <base-image> sh -c 'apt-get update && apt-get install -y ripgrep'
```

매번 샌드박스를 다시 만들지 않고 명령을 반복해서 고치려면 `docker run` 줄을 복사하세요. 명령을 바꾸고, 다시 실행하고, 작동하는 버전을 키트에 다시 복사합니다. 이 재현은 샌드박스 밖의 일반 Docker에서 실행되므로 샌드박스의 네트워크 정책이 적용되지 않습니다. 명령이 그곳에서는 작동하지만 샌드박스에서 실패한다면 먼저 키트의 네트워크 규칙을 확인하세요.

## 샌드박스 안에서 로그 찾기

진행 상황 출력에는 실패한 명령의 끝부분만 표시됩니다. 전체 기록은 샌드박스에 보관됩니다.

| 로그 | 내용 |
| --- | --- |
| `/var/log/sbx-kits/<kit>/install-<n>.log` | 설치 명령 하나의 전체 출력. `<n>`은 해당 키트의 `install` 목록에서 명령의 위치이며 0부터 시작합니다. |
| `/var/log/sbx-kit-startup.log` | 컨테이너가 시작될 때마다 실행된 모든 시작 명령의 출력. |

두 로그 모두 `sbx exec`로 읽을 수 있습니다.

```console
$ sbx exec my-sandbox cat /var/log/sbx-kits/my-kit/install-0.log
$ sbx exec my-sandbox cat /var/log/sbx-kit-startup.log
```

시작 명령은 컨테이너가 시작될 때마다 실행됩니다. 각 명령은 시작 로그에 다음 줄을 기록합니다.

```text
> <script>
# <kit>: <description or command>
<the command's output>
ok <script>
```

실패한 명령은 `ok` 대신 `fail <script> exit=<code>`로 끝납니다. 또한 그 뒤의 시작 명령도 중단되며, 샌드박스를 시작한 명령(`sbx create`, `sbx run`, 또는 `sbx stop` 이후의 `sbx exec`)은 시작 로그 경로와 마지막 줄들이 담긴 경고를 출력합니다. 샌드박스는 계속 사용할 수 있습니다.

만들기 단계가 끝나면 에이전트가 터미널을 넘겨받습니다. 나중에 다시 확인할 수 있는 기록은 샌드박스 안의 로그입니다.

## -D로 모든 내용 표시하기

`sbx create`나 `sbx run`에 전역 디버그 플래그를 전달합니다.

```console
$ sbx -D create --name my-sandbox shell --kit ./my-kit
```

`-D`를 사용하면 성공한 각 설치 명령도 해당 행 아래에 전체 출력을 스트리밍하고, 샌드박스가 시작된 뒤 `sbx`가 시작 로그를 출력합니다.

### `sbx`가 가리는 내용

키트 명령이 출력하는 모든 내용은 하나의 필터를 거쳐 터미널에 도달합니다. 이 필터는 터미널 이스케이프 시퀀스를 제거하고 GitHub, GitLab, OpenAI, Anthropic, AWS 토큰, JSON Web Token, 비공개 키, `Authorization` 헤더 같은 알려진 자격 증명 형태를 `<GITHUB_TOKEN>` 같은 자리표시자로 바꿉니다. 이 필터는 `env` 출력의 토큰이나 구성 덤프의 키처럼 명령이 실수로 사용자의 시크릿을 출력하는 경우에 사용자를 보호합니다. 필터를 우회하려고 작성된 출력에 대한 방어 수단은 아니며, 키트의 명령 텍스트에 직접 써 넣은 시크릿은 바꾸지 않습니다. 샌드박스 안의 설치 로그에는 원본 출력이 그대로 보관됩니다.

## 일반적인 원인

### 설치 명령이 패키지 소스에 연결할 수 없음

로그에 `apt`, `pip`, `npm`에서 이름이 해석되지 않는다는 메시지나 샌드박스 프록시의 HTTP 403 응답이 표시됩니다. 키트의 설치 단계 네트워크 규칙에 패키지 미러가 포함되어 있지 않은 것입니다. `com.docker.sandbox/network-policy@1` 기능의 `install.allow`에 추가하세요. 예를 들어 `apt` 미러는 명령에 지정된 것과 다른 호스트에 있을 수 있습니다.

### 두 키트가 동시에 `apt`를 실행함

로그에 `Could not get lock /var/lib/dpkg/lock-frontend`가 표시됩니다. 다른 설치 명령이나 기본 이미지 설정이 dpkg 잠금을 보유하고 있는 것입니다. 키트에서 패키지 명령을 재시도하세요. 예를 들어 `apt-get`에 `-o DPkg::Lock::Timeout=120`을 사용합니다.

### 시작 명령에 설치되지 않은 도구가 필요함

도구의 설치 명령이 실패한 뒤 시작 로그에 `exec: <tool>: not found`가 표시됩니다. 해당 도구의 `install-<n>.log`를 확인하고 설치 명령을 수정하세요. 수정 사항을 테스트하려면 업데이트된 키트로 샌드박스를 만드세요.

### 명령에 루트 권한이 필요함

명령이 시스템 경로에 쓰거나 패키지를 설치할 때 로그에 `Permission denied`가 표시되고 행에는 `user=1000`이 표시됩니다. 설치 명령에 `user: "0"`을 설정하거나 에이전트 사용자가 소유한 위치에 쓰세요.

## 진행 상황 출력에서 명령에 설명 붙이기

`sbx create`와 `sbx run`을 실행하는 동안 에이전트 구성 단계에서는 설치 명령, 초기화 파일, 파일 복사, 환경 변수, 등록하는 시작 명령 등 각 키트 작업마다 한 행을 출력합니다. 완료된 행에는 경과 시간과 함께 ✓가 표시되거나 종료 코드와 함께 ✗가 표시됩니다.

키트가 명령의 `description`을 설정했다면 각 명령 행에 이 설명이 표시됩니다. 그렇지 않으면 명령의 처음 60자가 표시됩니다. 명령을 소유한 키트(`kit=<name>`)와 명령을 실행하는 사용자(`user=<uid>`)도 표시됩니다.

행에서 명령의 용도를 알 수 있도록 모든 설치 명령과 시작 명령에 `description`을 설정하세요. 행에는 최대 60자까지만 표시되므로 짧게 작성하세요.

```yaml title="my-kit/my-kit.yaml"
capabilities:
  - type: com.docker.sandbox/lifecycle@1
    config:
      install:
        - command: apt-get update && apt-get install -y ripgrep
          user: "0"
          description: Install ripgrep
      startup:
        - command: rg --version > /tmp/rg-version
          description: Record the ripgrep version
```

이 키트의 행은 다음과 같이 표시됩니다.

```text
AGENT
    running 1 install command
      ✓ Install ripgrep (kit=my-kit, user=0, 12.4s)
      view install logs: ls /var/log/sbx-kits
    registering 1 startup command, run on every container start
      ○ Record the ripgrep version (kit=my-kit, user=agent)
      view startup log: cat /var/log/sbx-kit-startup.log
```

## 다음 단계

- [키트 작성 패턴](patterns.md)에서는 설정 명령을 실제 맥락에서 보여 줍니다.
- [샌드박스 문제 해결](../../../sandboxes-cli/troubleshooting.md)에서는 그 밖의 샌드박스 문제를 다룹니다.
