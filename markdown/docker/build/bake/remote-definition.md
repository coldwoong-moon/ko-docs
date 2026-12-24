<!-- 원문: https://docs.docker.com/build/bake/remote-definition/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 원격 Bake 파일 정의

원격 Git 저장소나 HTTPS URL에서 Bake 파일을 직접 빌드할 수 있습니다.

```console
$ docker buildx bake "https://github.com/docker/cli.git#v20.10.11" --print
#1 [internal] load git source https://github.com/docker/cli.git#v20.10.11
#1 0.745 e8f1871b077b64bcb4a13334b7146492773769f7       refs/tags/v20.10.11
#1 2.022 From https://github.com/docker/cli
#1 2.022  * [new tag]         v20.10.11  -> v20.10.11
#1 DONE 2.9s
```

이렇게 하면 지정한 원격 위치에서 Bake 정의를 가져와 그 파일에 정의된 그룹이나 타깃을 실행합니다. 원격 Bake 정의가 빌드 컨텍스트를 지정하지 않으면 컨텍스트는 자동으로 Git 원격으로 설정됩니다. 예를 들어 [이 경우](https://github.com/docker/cli/blob/2776a6d694f988c0c1df61cad4bfac0f54e481c8/docker-bake.hcl#L17-L26)는 `https://github.com/docker/cli.git`을 사용합니다.

```json
{
  "group": {
    "default": {
      "targets": ["binary"]
    }
  },
  "target": {
    "binary": {
      "context": "https://github.com/docker/cli.git#v20.10.11",
      "dockerfile": "Dockerfile",
      "args": {
        "BASE_VARIANT": "alpine",
        "GO_STRIP": "",
        "VERSION": ""
      },
      "target": "binary",
      "platforms": ["local"],
      "output": ["build"]
    }
  }
}
```

## 원격 정의와 함께 로컬 컨텍스트 사용하기

원격 Bake 정의로 빌드할 때 Bake 명령을 실행한 디렉터리를 기준으로 로컬 파일을 사용하고 싶을 수 있습니다. `cwd://` 접두사를 사용하면 컨텍스트를 명령 컨텍스트에 상대적으로 정의할 수 있습니다.

```hcl title="https://github.com/dvdksn/buildx/blob/bake-remote-example/docker-bake.hcl"
target "default" {
  context = "cwd://"
  dockerfile-inline = <<EOT
FROM alpine
WORKDIR /src
COPY . .
RUN ls -l && stop
EOT
}
```

```console
$ touch foo bar
$ docker buildx bake "https://github.com/dvdksn/buildx.git#bake-remote-example"
```

```text
...
 > [4/4] RUN ls -l && stop:
#8 0.101 total 0
#8 0.102 -rw-r--r--    1 root     root             0 Jul 27 18:47 bar
#8 0.102 -rw-r--r--    1 root     root             0 Jul 27 18:47 foo
#8 0.102 /bin/sh: stop: not found
```

특정 로컬 디렉터리를 컨텍스트로 사용하려면 `cwd://` 접두사에 경로를 덧붙이면 됩니다. 경로를 지정하는 경우 명령이 실행되는 작업 디렉터리 안에 있어야 한다는 점에 유의하세요. 절대 경로를 사용하거나 작업 디렉터리 밖으로 나가는 상대 경로를 사용하면 Bake가 오류를 발생시킵니다.

### 로컬 이름 있는 컨텍스트

`cwd://` 접두사를 사용해 Bake 실행 컨텍스트의 로컬 디렉터리를 이름 있는 컨텍스트로 정의할 수도 있습니다.

다음 예는 Bake를 실행하는 현재 작업 디렉터리를 기준으로 `./src/docs/content`를 이름 있는 컨텍스트 `docs`로 정의합니다.

```hcl title="docker-bake.hcl"
target "default" {
  contexts = {
    docs = "cwd://src/docs/content"
  }
  dockerfile = "Dockerfile"
}
```

반면 `cwd://` 접두사를 생략하면 경로는 빌드 컨텍스트를 기준으로 해석됩니다.

## 사용할 Bake 정의 지정하기

원격 Git 저장소에서 Bake 파일을 로드할 때 저장소에 Bake 파일이 둘 이상 있으면 `--file` 또는 `-f` 플래그로 사용할 Bake 정의를 지정할 수 있습니다.

```console
docker buildx bake -f bake.hcl "https://github.com/crazy-max/buildx.git#remote-with-local"
```

```text
...
#4 [2/2] RUN echo "hello world"
#4 0.270 hello world
#4 DONE 0.3s
```

## 로컬 Bake 정의와 원격 Bake 정의 결합하기

`-f`에 `cwd://` 접두사를 사용해 원격 정의와 로컬 정의를 결합할 수도 있습니다.

현재 작업 디렉터리에 다음과 같은 로컬 Bake 정의가 있다고 합시다.

```hcl
# local.hcl
target "default" {
  args = {
    HELLO = "foo"
  }
}
```

다음 예는 `-f`를 사용해 Bake 정의 두 개를 지정합니다.

- `-f bake.hcl`: 이 정의는 Git URL을 기준으로 로드됩니다.
- `-f cwd://local.hcl`: 이 정의는 Bake 명령을 실행한 현재 작업 디렉터리를 기준으로 로드됩니다.

```console
docker buildx bake -f bake.hcl -f cwd://local.hcl "https://github.com/crazy-max/buildx.git#remote-with-local" --print
```

```json
{
  "target": {
    "default": {
      "context": "https://github.com/crazy-max/buildx.git#remote-with-local",
      "dockerfile": "Dockerfile",
      "args": {
        "HELLO": "foo"
      },
      "target": "build",
      "output": [
        {
          "type": "cacheonly"
        }
      ]
    }
  }
}
```

로컬 Bake 정의와 원격 Bake 정의를 결합해야 하는 경우 하나는 GitHub Actions에서 원격 Bake 정의로 빌드하면서 [metadata-action](https://github.com/docker/metadata-action)으로 태그, 애너테이션, 레이블을 생성하려 할 때입니다. metadata 액션은 러너의 로컬 Bake 실행 컨텍스트에서 사용할 수 있는 Bake 파일을 생성합니다. 원격 정의와 로컬의 "메타데이터 전용" Bake 파일을 둘 다 사용하려면, 두 파일을 모두 지정하고 메타데이터 Bake 파일에 `cwd://` 접두사를 사용합니다.

```yml
      - name: Build
        uses: docker/bake-action@v7
        with:
          files: |
            ./docker-bake.hcl
            cwd://${{ steps.meta.outputs.bake-file }}
          targets: build
```

## 비공개 저장소의 원격 정의

비공개 저장소에 있는 원격 정의를 사용하려면 Bake가 정의를 가져올 때 사용할 자격 증명을 지정해야 할 수 있습니다.

기본 `SSH_AUTH_SOCK`으로 비공개 저장소에 인증할 수 있다면 Bake에 추가 인증 매개변수를 지정할 필요가 없습니다. Bake가 기본 에이전트 소켓을 자동으로 사용합니다.

HTTP 토큰이나 사용자 지정 SSH 에이전트로 인증하려면 다음 환경 변수를 사용해 Bake의 인증 전략을 구성합니다.

- [`BUILDX_BAKE_GIT_AUTH_TOKEN`](../building/variables.md#buildx_bake_git_auth_token)
- [`BUILDX_BAKE_GIT_AUTH_HEADER`](../building/variables.md#buildx_bake_git_auth_header)
- [`BUILDX_BAKE_GIT_SSH`](../building/variables.md#buildx_bake_git_ssh)

HTTP 인증의 경우 Bake는 원격 정의와 같은 호스트에 있는 Git 빌드 컨텍스트에도 이 자격 증명을 사용합니다. 다른 호스트의 비공개 Git 컨텍스트에는 별도의 자격 증명이 필요합니다. 자세한 내용은 [토큰 레퍼런스](../building/variables.md#buildx_bake_git_auth_token)를 참고하세요.
