<!-- 원문: https://docs.docker.com/build/building/best-practices/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 모범 사례

## 다단계 빌드 사용하기

다단계 빌드를 사용하면 이미지 빌드 과정과 최종 출력을 더 깔끔하게 분리해 최종 이미지의 크기를 줄일 수 있습니다. 결과 출력에 애플리케이션 실행에 필요한 파일만 들어가도록 Dockerfile 지시어를 별개의 단계로 나누세요.

여러 단계를 사용하면 빌드 단계를 병렬로 실행해 더 효율적으로 빌드할 수도 있습니다.

자세한 내용은 [다단계 빌드](multi-stage.md)를 참고하세요.

### 재사용 가능한 단계 만들기

공통점이 많은 이미지가 여러 개 있다면 공유 구성 요소를 담은 재사용 가능한 단계를 만들고, 각 고유한 단계가 그것을 기반으로 하게 하는 방법을 고려하세요. Docker는 공통 단계를 한 번만 빌드하면 됩니다. 따라서 파생 이미지가 Docker 호스트의 메모리를 더 효율적으로 사용하고 더 빨리 로드됩니다.

비슷한 일을 하는 서로 다른 단계를 여러 개 두는 것보다 공통 베이스 단계를 유지 관리하는 편이 더 쉽기도 합니다("반복하지 마라").

## 적절한 베이스 이미지 선택하기

안전한 이미지를 만드는 첫 단계는 적절한 베이스 이미지를 선택하는 것입니다. 이미지를 선택할 때는 신뢰할 수 있는 출처에서 빌드된 것인지 확인하고 크기를 작게 유지하세요.

- [Docker 공식 이미지](https://hub.docker.com/search?badges=official)는 문서가 명확하고, 모범 사례를 장려하며, 정기적으로 업데이트되는 엄선된 모음입니다. 많은 애플리케이션에 신뢰할 수 있는 출발점이 됩니다.

- [검증된 게시자](https://hub.docker.com/search?badges=verified_publisher) 이미지는 Docker와 협력하는 조직이 게시하고 유지 관리하는 고품질 이미지로, Docker가 해당 저장소 콘텐츠의 진위를 검증합니다.

- [Docker 후원 오픈 소스](https://hub.docker.com/search?badges=open_source)는 Docker가 [오픈 소스 프로그램](../../docker-hub/image-library/trusted-content.md#docker-sponsored-open-source-software-images)을 통해 후원하는 오픈 소스 프로젝트가 게시하고 유지 관리합니다.

베이스 이미지를 고를 때는 이미지가 이런 프로그램에 속함을 나타내는 배지를 확인하세요.

![Docker Hub의 공식 이미지와 검증된 게시자 이미지](../../../../docker/build/images/hub-official-images.webp)

Dockerfile로 직접 이미지를 빌드할 때는 요구 사항에 맞는 최소한의 베이스 이미지를 선택하세요. 더 작은 베이스 이미지는 이식성과 빠른 내려받기를 제공할 뿐 아니라, 이미지 크기를 줄이고 의존성을 통해 유입되는 취약점의 수를 최소화합니다.

베이스 이미지를 두 가지 유형으로 사용하는 방법도 고려해야 합니다. 하나는 빌드와 단위 테스트용이고, 다른 하나(보통 더 가벼운 이미지)는 프로덕션용입니다. 개발 후반 단계에서는 이미지에 컴파일러, 빌드 시스템, 디버깅 도구 같은 빌드 도구가 필요하지 않을 수 있습니다. 의존성을 최소화한 작은 이미지는 공격 표면을 크게 줄일 수 있습니다.

## 이미지를 자주 다시 빌드하기

Docker 이미지는 변경할 수 없습니다. 이미지를 빌드하는 것은 그 순간의 이미지를 스냅샷으로 찍는 것입니다. 여기에는 빌드에 사용하는 베이스 이미지, 라이브러리, 그 밖의 소프트웨어가 모두 포함됩니다. 이미지를 최신 상태로 안전하게 유지하려면 업데이트된 의존성으로 이미지를 정기적으로 다시 빌드하세요.

### --pull로 새 베이스 이미지 받기

다음 Dockerfile은 `ubuntu` 이미지의 `24.04` 태그를 사용합니다. 시간이 지나면 게시자가 새 보안 패치와 업데이트된 라이브러리로 이미지를 다시 빌드하면서, 그 태그가 `ubuntu` 이미지의 다른 내부 버전으로 해석될 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:24.04
RUN apt-get -y update && apt-get install -y --no-install-recommends python3
```

베이스 이미지의 최신 버전을 받으려면 `--pull` 플래그를 사용합니다.

```console
$ docker build --pull -t my-image:my-tag .
```

`--pull` 플래그는 로컬에 캐시된 버전이 있더라도 Docker가 베이스 이미지의 더 새로운 버전을 확인하고 내려받게 합니다.

### 깨끗한 빌드를 위해 --no-cache 사용하기

`--no-cache` 플래그는 빌드 캐시를 비활성화해 Docker가 모든 레이어를 처음부터 다시 빌드하게 합니다.

```console
$ docker build --no-cache -t my-image:my-tag .
```

이렇게 하면 `apt-get`이나 `npm` 같은 패키지 관리자에서 사용 가능한 최신 버전의 의존성을 받습니다. 새 베이스 이미지를 가져오지는 않습니다. 그러려면 `--pull`을 사용하세요.

두 플래그는 목적이 서로 다르며 함께 사용할 수 있습니다. 새 베이스 이미지를 받고 모든 빌드 단계를 다시 실행하려면 둘을 함께 사용합니다.

```console
$ docker build --pull --no-cache -t my-image:my-tag .
```

[베이스 이미지 버전 고정하기](#pin-base-image-versions)도 고려하세요.

## .dockerignore로 제외하기

소스 저장소의 구조를 바꾸지 않고 빌드와 관련 없는 파일을 제외하려면 `.dockerignore` 파일을 사용합니다. 이 파일은 `.gitignore` 파일과 비슷한 제외 패턴을 지원합니다.

예를 들어 확장자가 `.md`인 모든 파일을 제외하려면 다음과 같이 합니다.

```plaintext
*.md
```

파일을 만드는 방법은 [Dockerignore 파일](../concepts/context.md#dockerignore-files)을 참고하세요.

## 일시적인 컨테이너 만들기

Dockerfile로 정의한 이미지는 가능한 한 일시적인 컨테이너를 만들어야 합니다. 일시적이라는 것은 최소한의 설정과 구성만으로 컨테이너를 중지하고 파기한 다음 다시 빌드하고 교체할 수 있다는 뜻입니다.

이렇게 상태 비저장 방식으로 컨테이너를 실행하는 동기를 이해하려면 *The Twelve-factor App* 방법론의 [Processes](https://12factor.net/processes)를 참고하세요.

## 불필요한 패키지 설치하지 않기

있으면 좋을 것 같다는 이유만으로 추가 패키지나 불필요한 패키지를 설치하지 마세요. 예를 들어 데이터베이스 이미지에 텍스트 편집기를 포함할 필요는 없습니다.

추가 패키지나 불필요한 패키지를 설치하지 않으면 이미지의 복잡도, 의존성, 파일 크기, 빌드 시간이 줄어듭니다.

## 애플리케이션 분리하기

각 컨테이너는 관심사를 하나만 가져야 합니다. 애플리케이션을 여러 컨테이너로 분리하면 수평으로 확장하고 컨테이너를 재사용하기가 더 쉬워집니다. 예를 들어 웹 애플리케이션 스택은 웹 애플리케이션, 데이터베이스, 인메모리 캐시를 분리된 방식으로 관리하기 위해, 각각 고유한 이미지를 가진 별도의 컨테이너 세 개로 구성할 수 있습니다.

각 컨테이너를 프로세스 하나로 제한하는 것은 좋은 경험 법칙이지만 반드시 지켜야 하는 규칙은 아닙니다. 예를 들어 컨테이너를 [init 프로세스와 함께 생성](../../engine/containers/multi-service_container.md)할 수 있을 뿐 아니라, 일부 프로그램은 스스로 추가 프로세스를 생성하기도 합니다. [Celery](https://docs.celeryq.dev/)는 여러 작업자 프로세스를 생성할 수 있고, [Apache](https://httpd.apache.org/)는 요청마다 프로세스를 하나씩 만들 수 있습니다.

스스로 잘 판단해 컨테이너를 가능한 한 깔끔하고 모듈화된 상태로 유지하세요. 컨테이너가 서로 의존한다면 [Docker 컨테이너 네트워크](../../engine/network/index.md)를 사용해 컨테이너끼리 통신할 수 있게 합니다.

## 여러 줄 인수 정렬하기

유지 관리를 쉽게 하려면 가능한 한 여러 줄 인수를 영숫자순으로 정렬하세요. 패키지 중복을 막는 데 도움이 되고 목록을 업데이트하기가 훨씬 쉬워집니다. PR을 읽고 리뷰하기도 훨씬 쉬워집니다. 백슬래시(`\`) 앞에 공백을 추가하는 것도 도움이 됩니다.

다음은 [buildpack-deps 이미지](https://github.com/docker-library/buildpack-deps)의 예입니다.

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
  bzr \
  cvs \
  git \
  mercurial \
  subversion \
  && rm -rf /var/lib/apt/lists/*
```

## 빌드 캐시 활용하기

이미지를 빌드할 때 Docker는 Dockerfile의 지시어를 지정된 순서대로 하나씩 실행합니다. 각 지시어에 대해 Docker는 빌드 캐시에서 그 지시어를 재사용할 수 있는지 확인합니다.

빌드 캐시의 동작 방식과 캐시 무효화가 일어나는 방식을 이해하는 것은 더 빠른 빌드를 위해 매우 중요합니다. Docker 빌드 캐시와 빌드 최적화 방법에 대한 자세한 내용은 [Docker 빌드 캐시](../cache/index.md)를 참고하세요.

## 베이스 이미지 버전 고정하기

이미지 태그는 변경할 수 있습니다. 즉 게시자가 태그를 업데이트해 새 이미지를 가리키게 할 수 있습니다. 게시자가 이미지의 더 새로운 버전을 가리키도록 태그를 업데이트할 수 있으므로 유용합니다. 이미지를 사용하는 입장에서는 이미지를 다시 빌드할 때 새 버전을 자동으로 받는다는 뜻입니다.

예를 들어 Dockerfile에 `FROM alpine:3.21`을 지정하면 `3.21`은 `3.21`의 최신 패치 버전으로 해석됩니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine:3.21
```

어느 시점에는 `3.21` 태그가 이미지의 3.21.1 버전을 가리킬 수 있습니다. 3개월 뒤 이미지를 다시 빌드하면 같은 태그가 3.21.4 같은 다른 버전을 가리킬 수 있습니다. 이런 게시 워크플로는 모범 사례이며 대부분의 게시자가 이 태그 전략을 사용하지만, 강제되는 것은 아닙니다.

이 방식의 단점은 빌드할 때마다 같은 것을 받는다는 보장이 없다는 것입니다. 이 때문에 호환되지 않는 변경이 생길 수 있고, 사용 중인 정확한 이미지 버전에 대한 감사 추적도 남지 않습니다.

공급망 무결성을 완전히 확보하려면 이미지 버전을 특정 다이제스트에 고정할 수 있습니다. 이미지를 다이제스트에 고정하면 게시자가 태그를 새 이미지로 바꾸더라도 항상 같은 이미지 버전을 사용하는 것이 보장됩니다. 예를 들어 다음 Dockerfile은 Alpine 이미지를 앞에서와 같은 `3.21` 태그에 고정하지만, 이번에는 다이제스트 참조도 함께 사용합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine:3.21@sha256:a8560b36e8b8210634f77d9f7f9efd7ffa463e380b75e2e74aff4511df3ef88c
```

이 Dockerfile을 사용하면 게시자가 `3.21` 태그를 업데이트하더라도 빌드는 여전히 고정된 이미지 버전 `a8560b36e8b8210634f77d9f7f9efd7ffa463e380b75e2e74aff4511df3ef88c`를 사용합니다.

예상치 못한 변경을 피하는 데 도움이 되지만, 업데이트할 때마다 베이스 이미지 버전의 이미지 다이제스트를 수동으로 찾아 포함해야 하므로 더 번거롭기도 합니다. 또한 아마도 받고 싶을 자동 보안 수정도 포기하게 됩니다.

Docker Scout의 기본 [**No outdated base images** 정책](https://docs.docker.com/scout/policy/#no-outdated-base-images)은 사용 중인 베이스 이미지 버전이 실제로 최신 버전인지 확인합니다. 이 정책은 Dockerfile에 고정된 다이제스트가 올바른 버전에 해당하는지도 확인합니다. 고정한 이미지를 게시자가 업데이트하면 정책 평가는 비준수 상태를 반환해 이미지를 업데이트해야 함을 알립니다.

베이스 이미지를 자동으로 최신 상태로 유지하려면 `package-ecosystem: "docker"`로 [GitHub Dependabot](https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuring-dependabot-version-updates)을 사용합니다. Dependabot은 일정에 따라 베이스 이미지 태그와 다이제스트를 업데이트하는 풀 리퀘스트를 만듭니다. 버전이 자동으로 바뀌는 태그를 사용하는 것보다 낫습니다. 직접 제어할 수 있고, 변경이 언제 어떻게 일어났는지에 대한 감사 추적이 남기 때문입니다.

CLI에서 [`docker scout recommendations`](https://docs.docker.com/reference/cli/docker/scout/recommendations/)로 사용 가능한 베이스 이미지 업데이트를 검토할 수도 있습니다.

## CI에서 이미지 빌드하고 테스트하기

소스 제어에 변경을 체크인하거나 풀 리퀘스트를 만들 때 [GitHub Actions](../ci/github-actions/index.md)나 다른 CI/CD 파이프라인을 사용해 Docker 이미지를 자동으로 빌드하고, 태그를 붙이고, 테스트하세요.

## Dockerfile 지시어

효율적이고 유지 관리하기 쉬운 Dockerfile을 만들려면 [Dockerfile 지시어](../../reference/dockerfile.md)를 올바르게 사용하는 방법에 대한 다음 권장 사항을 따르세요.

!!! tip "Tip"

    Visual Studio Code에서 Dockerfile의 린팅, 코드 탐색, 취약점 스캔을 개선하려면 [Docker DX](https://marketplace.visualstudio.com/items?itemName=docker.docker) 확장을 참고하세요.

### FROM

가능하면 현재 제공되는 공식 이미지를 이미지의 기반으로 사용하세요. Docker는 [Alpine 이미지](https://hub.docker.com/_/alpine/)를 권장합니다. 엄격하게 관리되고 크기가 작으면서도(6 MB 미만) 완전한 Linux 배포판이기 때문입니다.

`FROM` 지시어에 대한 자세한 내용은 [FROM 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#from)를 참고하세요.

### LABEL

이미지에 레이블을 추가하면 프로젝트별로 이미지를 정리하고, 라이선스 정보를 기록하고, 자동화를 돕는 등 여러 용도로 활용할 수 있습니다. 레이블마다 하나 이상의 키-값 쌍과 함께 `LABEL`로 시작하는 줄을 추가합니다. 다음 예는 허용되는 여러 형식을 보여 줍니다. 설명 주석이 함께 들어 있습니다.

공백이 있는 문자열은 따옴표로 묶거나 공백을 이스케이프해야 합니다. 안쪽 따옴표 문자(`"`)도 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

```dockerfile
# Set one or more individual labels
LABEL com.example.version="0.0.1-beta"
LABEL vendor1="ACME Incorporated"
LABEL vendor2=ZENITH\ Incorporated
LABEL com.example.release-date="2015-02-12"
LABEL com.example.version.is-production=""
```

이미지에는 레이블이 둘 이상 있을 수 있습니다. Docker 1.10 이전에는 추가 레이어가 만들어지지 않도록 모든 레이블을 하나의 `LABEL` 지시어로 합치는 것이 권장되었습니다. 이제는 그럴 필요가 없지만, 레이블을 합치는 방식은 여전히 지원됩니다. 예를 들면 다음과 같습니다.

```dockerfile
# Set multiple labels on one line
LABEL com.example.version="0.0.1-beta" com.example.release-date="2015-02-12"
```

위의 예는 다음과 같이 쓸 수도 있습니다.

```dockerfile
# Set multiple labels at once, using line-continuation characters to break long lines
LABEL vendor=ACME\ Incorporated \
      com.example.is-beta= \
      com.example.is-production="" \
      com.example.version="0.0.1-beta" \
      com.example.release-date="2015-02-12"
```

허용되는 레이블 키와 값에 대한 지침은 [객체 레이블 이해하기](../../engine/manage-resources/labels.md)를 참고하세요. 레이블 조회에 대한 정보는 [객체의 레이블 관리하기](../../engine/manage-resources/labels.md#manage-labels-on-objects)에서 필터링과 관련된 항목을 참고하세요. Dockerfile 레퍼런스의 [LABEL](../../reference/dockerfile.md#label)도 참고하세요.

### RUN

Dockerfile을 더 읽기 쉽고, 이해하기 쉽고, 유지 관리하기 쉽게 하려면 길거나 복잡한 `RUN` 문을 백슬래시로 구분해 여러 줄로 나누세요.

예를 들어 `&&` 연산자로 명령을 연결하고, 이스케이프 문자로 긴 명령을 여러 줄로 나눌 수 있습니다.

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
    package-bar \
    package-baz \
    package-foo
```

기본적으로 백슬래시가 줄바꿈 문자를 이스케이프하지만, [`escape` 지시자](../../reference/dockerfile.md#escape)로 바꿀 수 있습니다.

here document를 사용하면 파이프라인 연산자로 연결하지 않고도 여러 명령을 실행할 수 있습니다.

```dockerfile
RUN <<EOF
apt-get update
apt-get install -y --no-install-recommends \
    package-bar \
    package-baz \
    package-foo
EOF
```

`RUN`에 대한 자세한 내용은 [RUN 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#run)를 참고하세요.

#### apt-get

Debian 기반 이미지에서 `RUN` 지시어의 흔한 사용 사례 하나는 `apt-get`으로 소프트웨어를 설치하는 것입니다. `apt-get`은 패키지를 설치하므로, `RUN apt-get` 명령에는 직관에 어긋나는 몇 가지 동작이 있어 주의해야 합니다.

항상 같은 `RUN` 문에서 `RUN apt-get update`와 `apt-get install`을 함께 사용하세요. 예를 들면 다음과 같습니다.

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
    package-bar \
    package-baz \
    package-foo
```

`RUN` 문에서 `apt-get update`만 단독으로 사용하면 캐싱 문제가 생기고 뒤따르는 `apt-get install` 지시어가 실패합니다. 예를 들어 다음 Dockerfile에서 이 문제가 발생합니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM ubuntu:22.04
RUN apt-get update
RUN apt-get install -y --no-install-recommends curl
```

이미지를 빌드하고 나면 모든 레이어가 Docker 캐시에 있습니다. 나중에 다음 Dockerfile과 같이 패키지를 추가해 `apt-get install`을 수정한다고 합시다.

```dockerfile
# syntax=docker/dockerfile:1

FROM ubuntu:22.04
RUN apt-get update
RUN apt-get install -y --no-install-recommends curl nginx
```

Docker는 처음 지시어와 수정된 지시어를 같은 것으로 보고 이전 단계의 캐시를 재사용합니다. 그 결과 빌드가 캐시된 버전을 사용하므로 `apt-get update`가 실행되지 않습니다. `apt-get update`가 실행되지 않으므로 빌드에서 `curl`과 `nginx` 패키지의 오래된 버전을 받을 가능성이 있습니다.

`RUN apt-get update && apt-get install -y --no-install-recommends`를 사용하면 추가 코딩이나 수동 개입 없이 Dockerfile이 최신 패키지 버전을 설치합니다. 이 기법을 캐시 버스팅(cache busting)이라고 합니다. 패키지 버전을 지정해서도 캐시 버스팅을 할 수 있습니다. 이를 버전 고정(version pinning)이라고 합니다. 예를 들면 다음과 같습니다.

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
    package-bar \
    package-baz \
    package-foo=1.3.*
```

버전 고정은 캐시에 무엇이 있든 빌드가 특정 버전을 가져오게 합니다. 이 기법은 필요한 패키지의 예상치 못한 변경으로 인한 실패도 줄일 수 있습니다.

다음은 `apt-get` 권장 사항을 모두 보여 주는 잘 구성된 `RUN` 지시어입니다.

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
    aufs-tools \
    automake \
    build-essential \
    curl \
    dpkg-sig \
    libcap-dev \
    libsqlite3-dev \
    mercurial \
    reprepro \
    ruby1.9.1 \
    ruby1.9.1-dev \
    s3cmd=1.1.* \
    && rm -rf /var/lib/apt/lists/*
```

`s3cmd` 인수는 `1.1.*` 버전을 지정합니다. 이미지가 이전에 더 오래된 버전을 사용했다면, 새 버전을 지정하면 `apt-get update`의 캐시가 무효화되어 새 버전이 설치됩니다. 패키지를 한 줄에 하나씩 나열하면 패키지를 중복해서 쓰는 실수도 막을 수 있습니다.

또한 `/var/lib/apt/lists`를 제거해 apt 캐시를 정리하면 apt 캐시가 레이어에 저장되지 않으므로 이미지 크기가 줄어듭니다. `RUN` 문이 `apt-get update`로 시작하므로 패키지 캐시는 항상 `apt-get install` 전에 새로 고쳐집니다.

공식 Debian 이미지와 Ubuntu 이미지는 [`apt-get clean`을 자동으로 실행](https://github.com/debuerreotype/debuerreotype/blob/c9542ab785e72696eb2908a6dbc9220abbabef39/scripts/debuerreotype-minimizing-config#L87-L109)하므로 명시적으로 호출할 필요가 없습니다.

#### 파이프 사용하기

일부 `RUN` 명령은 다음 예와 같이 파이프 문자(`|`)를 사용해 한 명령의 출력을 다른 명령으로 파이프하는 기능에 의존합니다.

```dockerfile
RUN wget -O - https://some.site | wc -l > /number
```

Docker는 이런 명령을 `/bin/sh -c` 인터프리터로 실행하는데, 이 인터프리터는 파이프의 마지막 작업의 종료 코드만으로 성공 여부를 판단합니다. 위의 예에서 이 빌드 단계는 `wget` 명령이 실패하더라도 `wc -l` 명령이 성공하기만 하면 성공하고 새 이미지를 만듭니다.

파이프의 어느 단계에서든 오류가 나면 명령이 실패하게 하려면, 앞에 `set -o pipefail &&`를 붙여 예상치 못한 오류가 났는데도 빌드가 의도치 않게 성공하는 일을 막습니다. 예를 들면 다음과 같습니다.

```dockerfile
RUN set -o pipefail && wget -O - https://some.site | wc -l > /number
```

!!! note "Note"

    모든 셸이 `-o pipefail` 옵션을 지원하는 것은 아닙니다.

    Debian 기반 이미지의 `dash` 셸 같은 경우에는 `RUN`의 *exec* 형식을 사용해 `pipefail` 옵션을 지원하는 셸을 명시적으로 선택하는 방법을 고려하세요. 예를 들면 다음과 같습니다.

    ```dockerfile
    RUN ["/bin/bash", "-c", "set -o pipefail && wget -O - https://some.site | wc -l > /number"]
    ```

### CMD

`CMD` 지시어는 이미지에 들어 있는 소프트웨어를 인수와 함께 실행하는 데 사용해야 합니다. `CMD`는 거의 항상 `CMD ["executable", "param1", "param2"]` 형식으로 사용해야 합니다. 따라서 Apache나 Rails 같은 서비스용 이미지라면 `CMD ["apache2","-DFOREGROUND"]`와 같이 실행합니다. 실제로 모든 서비스 기반 이미지에는 이 형식의 지시어가 권장됩니다.

그 밖의 대부분의 경우 `CMD`에는 bash, Python, perl 같은 대화형 셸을 지정해야 합니다. 예를 들면 `CMD ["perl", "-de0"]`, `CMD ["python"]`, `CMD ["php", "-a"]`입니다. 이 형식을 사용하면 `docker run -it python` 같은 명령을 실행했을 때 바로 쓸 수 있는 셸로 들어갑니다. 직접 사용하는 사람과 예상 사용자가 `ENTRYPOINT`의 동작 방식에 이미 꽤 익숙한 경우가 아니라면, [`ENTRYPOINT`](../../reference/dockerfile.md#entrypoint)와 함께 `CMD ["param", "param"]` 방식으로 `CMD`를 사용하는 일은 드물어야 합니다.

`CMD`에 대한 자세한 내용은 [CMD 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#cmd)를 참고하세요.

### EXPOSE

`EXPOSE` 지시어는 컨테이너가 연결을 수신 대기하는 포트를 나타냅니다. 따라서 애플리케이션에 일반적으로 쓰이는 전통적인 포트를 사용해야 합니다. 예를 들어 Apache 웹 서버가 들어 있는 이미지는 `EXPOSE 80`을 사용하고, MongoDB가 들어 있는 이미지는 `EXPOSE 27017`을 사용하는 식입니다.

외부 접근을 위해 사용자는 지정된 포트를 원하는 포트에 매핑하는 방법을 나타내는 플래그와 함께 `docker run`을 실행할 수 있습니다. 컨테이너 연결을 위해 Docker는 수신 컨테이너에서 소스로 돌아가는 경로에 대한 환경 변수(예: `MYSQL_PORT_3306_TCP`)를 제공합니다.

`EXPOSE`에 대한 자세한 내용은 [EXPOSE 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#expose)를 참고하세요.

### ENV

새 소프트웨어를 더 쉽게 실행할 수 있도록, `ENV`를 사용해 컨테이너가 설치하는 소프트웨어에 맞게 `PATH` 환경 변수를 업데이트할 수 있습니다. 예를 들어 `ENV PATH=/usr/local/nginx/bin:$PATH`는 `CMD ["nginx"]`가 바로 동작하게 합니다.

`ENV` 지시어는 Postgres의 `PGDATA`처럼 컨테이너화하려는 서비스에 특화된 필수 환경 변수를 제공하는 데도 유용합니다.

마지막으로 `ENV`는 다음 예와 같이 자주 쓰는 버전 번호를 설정해 버전 업그레이드를 더 쉽게 관리하는 데도 사용할 수 있습니다.

```dockerfile
ENV PG_MAJOR=9.3
ENV PG_VERSION=9.3.4
RUN curl -SL https://example.com/postgres-$PG_VERSION.tar.xz | tar -xJC /usr/src/postgres && …
ENV PATH=/usr/local/postgres-$PG_MAJOR/bin:$PATH
```

값을 하드코딩하는 대신 프로그램에 상수 변수를 두는 것과 비슷하게, 이 방식을 사용하면 `ENV` 지시어 하나만 바꿔 컨테이너에 있는 소프트웨어의 버전을 자동으로 올릴 수 있습니다.

각 `ENV` 줄은 `RUN` 명령과 마찬가지로 새 중간 레이어를 만듭니다. 즉 이후 레이어에서 환경 변수를 해제하더라도 이 레이어에는 여전히 남아 있으며 그 값을 덤프할 수 있습니다. 다음과 같은 Dockerfile을 만들어 빌드해 보면 확인할 수 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
ENV ADMIN_USER="mark"
RUN echo $ADMIN_USER > ./mark
RUN unset ADMIN_USER
```

```console
$ docker run --rm test sh -c 'echo $ADMIN_USER'

mark
```

이를 방지하고 환경 변수를 실제로 해제하려면, 셸 명령을 담은 `RUN` 명령을 사용해 변수의 설정, 사용, 해제를 모두 한 레이어에서 처리합니다. 명령은 `;`이나 `&&`로 구분할 수 있습니다. 두 번째 방법을 사용하면 명령 가운데 하나가 실패할 때 `docker build`도 실패합니다. 대개는 이 방식이 좋습니다. Linux Dockerfile에서 `\`를 줄 연속 문자로 사용하면 가독성이 좋아집니다. 모든 명령을 셸 스크립트에 넣고 `RUN` 명령이 그 셸 스크립트를 실행하기만 하게 할 수도 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN export ADMIN_USER="mark" \
    && echo $ADMIN_USER > ./mark \
    && unset ADMIN_USER
CMD sh
```

```console
$ docker run --rm test sh -c 'echo $ADMIN_USER'

```

`ENV`에 대한 자세한 내용은 [ENV 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#env)를 참고하세요.

### ADD 또는 COPY

`ADD`와 `COPY`는 기능이 비슷합니다. `COPY`는 [빌드 컨텍스트](../concepts/context.md)나 [다단계 빌드](multi-stage.md)의 단계에서 컨테이너로 파일을 복사하는 기본 기능을 지원합니다. `ADD`는 원격 HTTPS URL과 Git URL에서 파일을 가져오는 기능과, 빌드 컨텍스트의 파일을 추가할 때 tar 파일을 자동으로 추출하는 기능을 지원합니다.

다단계 빌드에서 한 단계의 파일을 다른 단계로 복사할 때는 대부분 `COPY`를 사용하는 것이 좋습니다. `RUN` 지시어를 실행하기 위해 빌드 컨텍스트의 파일을 컨테이너에 일시적으로 추가해야 한다면, `COPY` 지시어 대신 바인드 마운트를 쓸 수 있는 경우가 많습니다. 예를 들어 `RUN pip install` 지시어를 위해 `requirements.txt` 파일을 일시적으로 추가하려면 다음과 같이 합니다.

```dockerfile
RUN --mount=type=bind,source=requirements.txt,target=/tmp/requirements.txt \
    pip install --requirement /tmp/requirements.txt
```

빌드 컨텍스트의 파일을 컨테이너에 포함하는 데는 바인드 마운트가 `COPY`보다 효율적입니다. 바인드 마운트된 파일은 하나의 `RUN` 지시어를 위해 일시적으로만 추가되고 최종 이미지에는 남지 않는다는 점에 유의하세요. 빌드 컨텍스트의 파일을 최종 이미지에 포함해야 한다면 `COPY`를 사용하세요.

`ADD` 지시어는 빌드의 일부로 원격 아티팩트를 내려받아야 할 때 가장 적합합니다. `ADD`는 더 정밀한 빌드 캐시를 보장하므로 `wget`과 `tar` 같은 것으로 파일을 수동으로 추가하는 것보다 낫습니다. `ADD`에는 원격 자원의 체크섬 검증 기능과, [Git URL](https://docs.docker.com/reference/cli/docker/buildx/build/)에서 브랜치, 태그, 하위 디렉터리를 파싱하는 프로토콜도 내장되어 있습니다.

다음 예는 `ADD`를 사용해 .NET 설치 프로그램을 내려받습니다. 다단계 빌드와 함께 사용하면 최종 단계에는 .NET 런타임만 남고 중간 파일은 남지 않습니다.

```dockerfile
# syntax=docker/dockerfile:1

FROM scratch AS src
ARG DOTNET_VERSION=8.0.0-preview.6.23329.7
ADD --checksum=sha256:270d731bd08040c6a3228115de1f74b91cf441c584139ff8f8f6503447cebdbb \
    https://dotnetcli.azureedge.net/dotnet/Runtime/$DOTNET_VERSION/dotnet-runtime-$DOTNET_VERSION-linux-arm64.tar.gz /dotnet.tar.gz

FROM mcr.microsoft.com/dotnet/runtime-deps:8.0.0-preview.6-bookworm-slim-arm64v8 AS installer

# Retrieve .NET Runtime
RUN --mount=from=src,target=/src <<EOF
mkdir -p /dotnet
tar -oxzf /src/dotnet.tar.gz -C /dotnet
EOF

FROM mcr.microsoft.com/dotnet/runtime-deps:8.0.0-preview.6-bookworm-slim-arm64v8

COPY --from=installer /dotnet /usr/share/dotnet
RUN ln -s /usr/share/dotnet/dotnet /usr/bin/dotnet
```

`ADD`나 `COPY`에 대한 자세한 내용은 다음을 참고하세요.

- [ADD 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#add)
- [COPY 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#copy)

### ENTRYPOINT

`ENTRYPOINT`의 가장 좋은 용도는 이미지의 주 명령을 설정해 이미지를 그 명령인 것처럼 실행할 수 있게 하고, `CMD`를 기본 플래그로 사용하는 것입니다.

다음은 명령줄 도구 `s3cmd`를 위한 이미지의 예입니다.

```dockerfile
ENTRYPOINT ["s3cmd"]
CMD ["--help"]
```

다음 명령을 사용하면 이미지를 실행해 명령의 도움말을 표시할 수 있습니다.

```console
$ docker run s3cmd
```

또는 다음 예와 같이 적절한 매개변수를 사용해 명령을 실행할 수 있습니다.

```console
$ docker run s3cmd ls s3://mybucket
```

위의 명령에서 보듯 이미지 이름이 바이너리에 대한 참조 역할도 겸할 수 있으므로 유용합니다.

`ENTRYPOINT` 지시어는 도우미 스크립트와 함께 사용할 수도 있습니다. 이렇게 하면 도구를 시작하는 데 두 단계 이상이 필요하더라도 위의 명령과 비슷한 방식으로 동작하게 할 수 있습니다.

예를 들어 [Postgres 공식 이미지](https://hub.docker.com/_/postgres/)는 다음 스크립트를 `ENTRYPOINT`로 사용합니다.

```bash
#!/bin/sh
set -e

if [ "$1" = 'postgres' ]; then
    chown -R postgres "$PGDATA"

    if [ -z "$(ls -A "$PGDATA")" ]; then
        gosu postgres initdb
    fi

    exec gosu postgres "$@"
fi

exec "$@"
```

이 스크립트는 [`exec` 내장 명령](https://pubs.opengroup.org/onlinepubs/9699919799/utilities/V3_chap02.html#exec)을 사용해 최종적으로 실행되는 애플리케이션이 컨테이너의 PID 1이 되게 합니다. 이렇게 하면 애플리케이션이 컨테이너로 전송된 모든 Unix 시그널을 받을 수 있습니다. 자세한 내용은 [`ENTRYPOINT` 레퍼런스](../../reference/dockerfile.md#entrypoint)를 참고하세요.

다음 예에서는 도우미 스크립트를 컨테이너에 복사하고, 컨테이너가 시작될 때 `ENTRYPOINT`를 통해 실행합니다.

```dockerfile
COPY ./docker-entrypoint.sh /
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["postgres"]
```

이 스크립트를 사용하면 여러 방법으로 Postgres와 상호 작용할 수 있습니다.

Postgres를 시작할 수 있습니다.

```console
$ docker run postgres
```

또는 Postgres를 실행하면서 서버에 매개변수를 전달할 수 있습니다.

```console
$ docker run postgres postgres --help
```

마지막으로 Bash처럼 전혀 다른 도구를 시작하는 데도 사용할 수 있습니다.

```console
$ docker run --rm -it postgres bash
```

`ENTRYPOINT`에 대한 자세한 내용은 [ENTRYPOINT 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#entrypoint)를 참고하세요.

### VOLUME

Docker 컨테이너가 만드는 데이터베이스 저장 영역, 구성 저장소, 파일과 폴더를 노출하려면 `VOLUME` 지시어를 사용해야 합니다. 이미지에서 변경 가능하거나 사용자가 관리할 수 있는 모든 부분에 `VOLUME`을 사용하기를 강력히 권장합니다.

`VOLUME`에 대한 자세한 내용은 [VOLUME 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#volume)를 참고하세요.

### USER

서비스를 권한 없이 실행할 수 있다면 `USER`를 사용해 root가 아닌 사용자로 바꾸세요. 먼저 다음 예와 같이 Dockerfile에서 사용자와 그룹을 만듭니다.

```dockerfile
RUN groupadd -r postgres && useradd --no-log-init -r -g postgres postgres
```

!!! note "Note"

    UID/GID를 명시하는 방법을 고려하세요.

    이미지의 사용자와 그룹에는 비결정적인 UID/GID가 할당됩니다. 이미지를 다시 빌드하는지와 상관없이 "다음" UID/GID가 할당되기 때문입니다. 따라서 중요하다면 UID/GID를 명시적으로 할당해야 합니다.

!!! note "Note"

    Go archive/tar 패키지의 희소 파일 처리에 [해결되지 않은 버그](https://github.com/golang/go/issues/13548)가 있어, Docker 컨테이너 안에서 UID가 매우 큰 사용자를 만들려고 하면 컨테이너 레이어의 `/var/log/faillog`가 NULL(\0) 문자로 채워지면서 디스크가 고갈될 수 있습니다. 해결 방법은 `useradd`에 `--no-log-init` 플래그를 전달하는 것입니다. Debian/Ubuntu의 `adduser` 래퍼는 이 플래그를 지원하지 않습니다.

`sudo`는 TTY와 시그널 전달 동작을 예측할 수 없어 문제를 일으킬 수 있으므로 설치하거나 사용하지 마세요. 데몬을 `root`로 초기화하되 `root`가 아닌 사용자로 실행하는 것처럼 `sudo`와 비슷한 기능이 꼭 필요하다면 ["gosu"](https://github.com/tianon/gosu) 사용을 고려하세요.

마지막으로 레이어와 복잡도를 줄이려면 `USER`를 자주 이리저리 바꾸지 마세요.

`USER`에 대한 자세한 내용은 [USER 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#user)를 참고하세요.

### WORKDIR

명확하고 안정적이게 하려면 `WORKDIR`에 항상 절대 경로를 사용해야 합니다. 또한 읽기 어렵고, 문제를 해결하기 어렵고, 유지 관리하기 어려운 `RUN cd … && do-something` 같은 지시어를 늘리는 대신 `WORKDIR`을 사용해야 합니다.

`WORKDIR`에 대한 자세한 내용은 [`WORKDIR` 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#workdir)를 참고하세요.

### ONBUILD

`ONBUILD` 명령은 현재 Dockerfile 빌드가 완료된 뒤에 실행됩니다. `ONBUILD`는 현재 이미지를 `FROM`으로 삼아 파생된 모든 하위 이미지에서 실행됩니다. `ONBUILD` 명령은 상위 Dockerfile이 하위 Dockerfile에 주는 지시라고 생각하면 됩니다.

Docker 빌드는 하위 Dockerfile의 어떤 명령보다도 먼저 `ONBUILD` 명령을 실행합니다.

`ONBUILD`는 주어진 이미지를 `FROM`으로 삼아 빌드될 이미지에 유용합니다. 예를 들어 [Ruby의 `ONBUILD` 변형](https://github.com/docker-library/ruby/blob/c43fef8a60cea31eb9e7d960a076d633cb62ba8d/2.4/jessie/onbuild/Dockerfile)에서 볼 수 있듯이, 특정 언어로 작성된 임의의 사용자 소프트웨어를 Dockerfile 안에서 빌드하는 언어 스택 이미지에 `ONBUILD`를 사용합니다.

`ONBUILD`로 빌드한 이미지에는 별도의 태그를 붙여야 합니다. 예를 들면 `ruby:1.9-onbuild`나 `ruby:2.0-onbuild`입니다.

`ONBUILD`에 `ADD`나 `COPY`를 넣을 때는 주의하세요. 새 빌드의 컨텍스트에 추가할 자원이 없으면 이미지 빌드가 치명적으로 실패합니다. 위에서 권장한 대로 별도의 태그를 추가하면 Dockerfile 작성자가 선택할 수 있게 되어 이 문제를 완화하는 데 도움이 됩니다.

`ONBUILD`에 대한 자세한 내용은 [ONBUILD 지시어의 Dockerfile 레퍼런스](../../reference/dockerfile.md#onbuild)를 참고하세요.
