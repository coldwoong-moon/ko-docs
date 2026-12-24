<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/dockerfile-support | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions의 Dockerfile 지원

Docker 컨테이너 액션의 `Dockerfile`을 만들 때는 일부 Docker 명령이 GitHub Actions 및 액션의 메타데이터 파일과 상호 작용하는 방식을 알고 있어야 합니다.

### USER

Docker 액션은 기본 Docker 사용자(root)로 실행해야 합니다. `GITHUB_WORKSPACE` 디렉터리에 액세스할 수 없게 되므로 `Dockerfile`에서 `USER` 명령을 사용하지 마세요. 자세한 내용은 [변수 레퍼런스](variables.md#default-environment-variables)와 Docker 문서의 [USER reference](https://docs.docker.com/engine/reference/builder/#user)를 참고하세요.

### FROM

`Dockerfile`의 첫 번째 명령은 Docker 기본 이미지를 선택하는 `FROM`이어야 합니다. 자세한 내용은 Docker 문서의 [FROM reference](https://docs.docker.com/engine/reference/builder/#from)를 참고하세요.

다음은 `FROM` 인수를 설정할 때의 몇 가지 모범 사례입니다.

- 공식 Docker 이미지를 사용하는 것이 좋습니다. 예를 들면 `python` 또는 `ruby`입니다.
- 버전 태그가 있으면 사용하세요. 주 버전이 있는 것이 좋습니다. 예를 들어 `node:latest` 대신 `node:10`을 사용하세요.
- [Debian](https://www.debian.org/) 운영 체제를 기반으로 하는 Docker 이미지를 사용하는 것이 좋습니다.

### WORKDIR

GitHub는 `GITHUB_WORKSPACE` 환경 변수에 작업 디렉터리 경로를 설정합니다. `Dockerfile`에서 `WORKDIR` 명령을 사용하지 않는 것이 좋습니다. 액션이 실행되기 전에 GitHub는 Docker 이미지의 해당 위치에 있던 모든 것 위에 `GITHUB_WORKSPACE` 디렉터리를 마운트하고 `GITHUB_WORKSPACE`를 작업 디렉터리로 설정합니다. 자세한 내용은 [변수 레퍼런스](variables.md#default-environment-variables)와 Docker 문서의 [WORKDIR reference](https://docs.docker.com/engine/reference/builder/#workdir)를 참고하세요.

### ENTRYPOINT

액션의 메타데이터 파일에 `entrypoint`를 정의하면 `Dockerfile`에 정의된 `ENTRYPOINT`가 재정의됩니다. 자세한 내용은 [메타데이터 구문 레퍼런스](metadata-syntax.md#runsentrypoint)를 참고하세요.

Docker `ENTRYPOINT` 명령에는 *shell* 형식과 *exec* 형식이 있습니다. Docker `ENTRYPOINT` 문서에서는 `ENTRYPOINT` 명령의 *exec* 형식을 사용할 것을 권장합니다. *exec* 및 *shell* 형식에 대한 자세한 내용은 Docker 문서의 [ENTRYPOINT reference](https://docs.docker.com/engine/reference/builder/#entrypoint)를 참고하세요.

Dockerfile에서 진입점을 지정하는 데 `WORKDIR`을 사용하지 않아야 합니다. 대신 절대 경로를 사용해야 합니다. 자세한 내용은 [WORKDIR](#workdir)을 참고하세요.

`ENTRYPOINT` 명령의 *exec* 형식을 사용하도록 컨테이너를 구성하면 액션의 메타데이터 파일에 구성된 `args`가 명령 셸에서 실행되지 않습니다. 액션의 `args`에 환경 변수가 포함되어 있으면 변수가 대체되지 않습니다. 예를 들어 다음 *exec* 형식을 사용하면 `$GITHUB_SHA`에 저장된 값이 출력되지 않고 `"$GITHUB_SHA"`가 출력됩니다.

```dockerfile
ENTRYPOINT ["echo $GITHUB_SHA"]
```

변수 대체를 원하면 *shell* 형식을 사용하거나 셸을 직접 실행하세요. 예를 들어 다음 *exec* 형식을 사용하면 셸을 실행해 `GITHUB_SHA` 환경 변수에 저장된 값을 출력할 수 있습니다.

```dockerfile
ENTRYPOINT ["sh", "-c", "echo $GITHUB_SHA"]
```

액션의 메타데이터 파일에 정의된 `args`를 `ENTRYPOINT`에서 *exec* 형식을 사용하는 Docker 컨테이너에 제공하려면, `ENTRYPOINT` 명령에서 호출하는 `entrypoint.sh`라는 셸 스크립트를 만드는 것이 좋습니다.

#### *Dockerfile* 예

```dockerfile
# Container image that runs your code
FROM debian:9.5-slim

# Copies your code file from your action repository to the filesystem path `/` of the container
COPY entrypoint.sh /entrypoint.sh

# Executes `entrypoint.sh` when the Docker container starts up
ENTRYPOINT ["/entrypoint.sh"]
```

#### *entrypoint.sh* 파일 예

위의 Dockerfile 예를 사용하면 GitHub는 액션의 메타데이터 파일에 구성된 `args`를 `entrypoint.sh`에 인수로 보냅니다. 시스템의 [POSIX](https://en.wikipedia.org/wiki/POSIX) 호환 셸을 명시적으로 사용하려면 `entrypoint.sh` 파일의 맨 위에 `#!/bin/sh` [셔뱅](https://en.wikipedia.org/wiki/Shebang_(Unix))을 추가하세요.

```shell
#!/bin/sh

# `$#` expands to the number of arguments and `$@` expands to the supplied `args`
printf '%d args:' "$#"
printf " '%s'" "$@"
printf '\n'
```

코드는 실행 가능해야 합니다. 워크플로에서 사용하기 전에 `entrypoint.sh` 파일에 `execute` 권한이 있는지 확인하세요. 터미널에서 다음 명령을 사용해 권한을 수정할 수 있습니다.

```shell
chmod +x entrypoint.sh
```

`ENTRYPOINT` 셸 스크립트를 실행할 수 없으면 다음과 비슷한 오류가 표시됩니다.

```shell
Error response from daemon: OCI runtime create failed: container_linux.go:348: starting container process caused "exec: \"/entrypoint.sh\": permission denied": unknown
```

### CMD

액션의 메타데이터 파일에 `args`를 정의하면 `args`가 `Dockerfile`에 지정된 `CMD` 명령을 재정의합니다. 자세한 내용은 [메타데이터 구문 레퍼런스](metadata-syntax.md#runsargs)를 참고하세요.

`Dockerfile`에서 `CMD`를 사용하는 경우 다음 지침을 따르세요.

1. 필수 인수를 액션의 README에 문서화하고 `CMD` 명령에서 생략하세요.
1. `args`를 지정하지 않고도 액션을 사용할 수 있게 하는 기본값을 사용하세요.
1. 액션이 `--help` 플래그나 이와 비슷한 것을 노출하는 경우 이를 사용해 액션이 스스로 문서화되게 하세요.

## 지원되는 Linux 기능

GitHub Actions는 Docker가 지원하는 기본 Linux 기능을 지원합니다. 기능을 추가하거나 제거할 수 없습니다. Docker가 지원하는 기본 Linux 기능에 대한 자세한 내용은 Docker 문서의 [Linux kernel capabilities](https://docs.docker.com/engine/security/#linux-kernel-capabilities)를 참고하세요. Linux 기능에 대해 자세히 알아보려면 Linux man-pages의 [Overview of Linux capabilities](http://man7.org/linux/man-pages/man7/capabilities.7.html)를 참고하세요.
