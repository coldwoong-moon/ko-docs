<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/run-jobs-in-a-container | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컨테이너에서 작업 실행하기

컨테이너를 사용해 작업의 단계를 실행합니다.

## 개요

`jobs.<job_id>.container`를 사용하면, 컨테이너를 지정하지 않은 작업의 단계를 실행할 컨테이너를 만들 수 있습니다. 스크립트와 컨테이너 액션을 모두 사용하는 단계가 있으면, 컨테이너 액션은 같은 볼륨 마운트를 사용해 같은 네트워크에서 형제 컨테이너로 실행됩니다.

`container`를 설정하지 않으면, 단계가 컨테이너에서 실행되도록 구성된 액션을 참조하지 않는 한 모든 단계가 `runs-on`에 지정된 호스트에서 직접 실행됩니다.

!!! note "Note"

    컨테이너 안에서 `run` 단계의 기본 셸은 `bash`가 아니라 `sh`입니다. [`jobs.<job_id>.defaults.run`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_iddefaultsrun)이나 [`jobs.<job_id>.steps[*].shell`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstepsshell)로 재정의할 수 있습니다.

### 예제: 컨테이너 안에서 작업 실행하기

```yaml
name: CI
on:
  push:
    branches: [ main ]
jobs:
  container-test-job:
    runs-on: ubuntu-latest
    container:
      image: node:18
      env:
        NODE_ENV: development
      ports:
        - 80
      volumes:
        - my_docker_volume:/volume_mount
      options: --cpus 1
    steps:
      - name: Check for dockerenv file
        run: (ls /.dockerenv && echo Found dockerenv) || (echo No dockerenv)
```

컨테이너 이미지만 지정할 때는 `image` 키워드를 생략할 수 있습니다.

```yaml
jobs:
  container-test-job:
    runs-on: ubuntu-latest
    container: node:18
```

### Dockerfile 명령어와 재정의

Dockerfile에는 Docker 컨테이너의 내용과 시작 동작을 정의하는 명령어와 인수가 들어 있습니다. Docker가 지원하는 명령어에 대한 자세한 내용은 Docker 문서의 [Dockerfile reference](https://docs.docker.com/engine/reference/builder/)를 참고하세요.

일부 Docker 명령어는 GitHub Actions와 상호 작용하며, 액션의 메타데이터 파일이 일부 Docker 명령어를 재정의할 수 있습니다. 예기치 않은 동작을 막으려면 Dockerfile이 GitHub Actions와 어떻게 상호 작용하는지 잘 알아 두어야 합니다.

레퍼런스 정보는 [GitHub Actions의 Dockerfile 지원](../../../reference/workflows-and-actions/dockerfile-support.md)을 참고하세요.

## 컨테이너 이미지 정의하기

`jobs.<job_id>.container.image`를 사용해 액션을 실행할 컨테이너로 사용할 Docker 이미지를 정의합니다. 값은 Docker Hub 이미지 이름이나 레지스트리 이름일 수 있습니다.

!!! note "Note"

    Docker Hub는 일반적으로 푸시와 풀 작업 모두에 속도 제한을 적용하며, 이는 자체 호스팅 러너의 작업에 영향을 줍니다. 하지만 GitHub와 Docker 사이의 계약에 따라 GitHub 호스팅 러너에는 이러한 제한이 적용되지 않습니다.

## 컨테이너 레지스트리의 자격 증명 정의하기

이미지의 컨테이너 레지스트리에서 이미지를 풀할 때 인증이 필요하면, `jobs.<job_id>.container.credentials`를 사용해 `username`과 `password`의 `map`을 설정할 수 있습니다. 자격 증명은 [`docker login`](https://docs.docker.com/engine/reference/commandline/login/) 명령에 제공하는 값과 같습니다.

### 예제: 컨테이너 레지스트리의 자격 증명 정의하기

```yaml
container:
  image: ghcr.io/owner/image
  credentials:
     username: ${{ github.actor }}
     password: ${{ secrets.github_token }}
```

## 컨테이너에서 환경 변수 사용하기

`jobs.<job_id>.container.env`를 사용해 컨테이너에 환경 변수의 `map`을 설정합니다.

## 컨테이너의 네트워크 포트 노출하기

`jobs.<job_id>.container.ports`를 사용해 컨테이너에서 노출할 포트의 `array`를 설정합니다.

## 컨테이너에 볼륨 마운트하기

`jobs.<job_id>.container.volumes`를 사용해 컨테이너가 사용할 볼륨의 `array`를 설정합니다. 볼륨을 사용하면 서비스 사이에서, 또는 작업의 다른 단계와 데이터를 공유할 수 있습니다. 이름 있는 Docker 볼륨, 익명 Docker 볼륨, 호스트의 바인드 마운트를 지정할 수 있습니다.

볼륨을 지정하려면 소스 경로와 대상 경로를 지정합니다.

`<source>:<destinationPath>`.

`<source>`는 볼륨 이름이나 호스트 머신의 절대 경로이고, `<destinationPath>`는 컨테이너 안의 절대 경로입니다.

### 예제: 컨테이너에 볼륨 마운트하기

```yaml
volumes:
  - my_docker_volume:/volume_mount
  - /data/my_data
  - /source/directory:/destination/directory
```

## 컨테이너 리소스 옵션 설정하기

`jobs.<job_id>.container.options`를 사용해 추가 Docker 컨테이너 리소스 옵션을 구성합니다. 옵션 목록은 [`docker create` options](https://docs.docker.com/engine/reference/commandline/create/#options)를 참고하세요.

!!! warning "Warning"

    `--network`와 `--entrypoint` 옵션은 지원되지 않습니다.
