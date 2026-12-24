<!-- 원문: https://docs.docker.com/dhi/how-to/hardened-packages/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 강화된 시스템 패키지 사용하기

Docker Hardened System Packages는 Docker가 소스에서 빌드합니다. Docker가 이 패키지를 빌드하고, 패치하고, 유지 관리하는 방법에 대한 설명은 [Docker Hardened System Packages란 무엇인가요?](../explore/hardened-packages.md)를 참고하세요.

강화된 패키지에 대한 접근 권한은 구독에 따라 다릅니다.

- **DHI Community**: 기본 이미지에 강화된 패키지가 포함되어 있습니다. 공개 패키지 저장소를 구성하여 사용자 지정 이미지에서 같은 패키지에 접근할 수 있습니다.
- **DHI Select**: 모든 Community 패키지를 포함하며, 이미지 사용자 지정 UI를 통해 추가 규정 준수 전용 패키지(FIPS 변형 등)와 Docker가 패치한 패키지에도 접근할 수 있습니다.
- **DHI Enterprise**: 모든 Select 패키지를 포함하며, 자체 이미지에 엔터프라이즈 패키지 저장소를 직접 구성하여 규정 준수 패키지와 보안 패치된 패키지에 완전히 접근할 수 있습니다.

Docker의 공개 강화 패키지 저장소에서 현재 사용할 수 있는 패키지를 둘러보려면 다음 색인을 참고하세요.

- [Debian 패키지 색인](https://dhi.io/deb/debian/main/index.html)
- [Alpine 패키지 색인](https://dhi.io/apk/alpine/v3.24/main/index.html)

Docker는 새로운 강화된 패키지를 계속 추가하고 있습니다. 필요한 패키지가 아직 없으면 [DHI 카탈로그 저장소에서 요청](https://github.com/docker-hardened-images/catalog/issues)할 수 있습니다.

## 내장 패키지

지원되는 배포판의 Docker Hardened Images(DHI)에는 강화된 시스템 패키지가 자동으로 포함됩니다. 추가 구성은 필요하지 않습니다. 평소처럼 이미지를 풀하여 사용하면 됩니다.

이러한 이미지의 모든 패키지는 Docker가 소스에서 빌드하며, 기본 이미지 자체와 동일한 보안 표준을 유지합니다.

## 이미지에 강화된 패키지 추가하기

다음 두 가지 방법으로 자체 이미지에 강화된 패키지를 추가할 수 있습니다.

### 이미지 사용자 지정으로 패키지 추가하기

**구독:** Docker Hardened Images Select or Enterprise

DHI Select 또는 DHI Enterprise를 사용하면 지원되는 Debian 기반 및 Alpine 기반 이미지에 강화된 패키지를 추가할 수 있습니다. [이미지 사용자 지정을 만들](customize.md#customize-a-docker-hardened-image) 때 해당 이미지 변형에서 사용할 수 있는 패키지 중에서 선택하세요.

### 패키지 관리자 구성하기

Docker의 강화된 패키지 저장소에서 풀하도록 패키지 관리자를 구성할 수 있습니다. 이를 통해 자체 이미지에 강화된 패키지를 설치할 수 있습니다.

#### 공개 저장소

자체 이미지에서 Docker의 공개 강화 패키지 저장소를 사용하려면, Dockerfile에서 DHI 서명 키를 설치하고 DHI 저장소를 추가하도록 패키지 관리자를 구성하세요.

구성 과정은 세 단계로 이루어집니다.

1. [서명 키](https://github.com/docker-hardened-images/keyring) 설치하기
2. 패키지 저장소 구성하기
3. 패키지 업데이트 및 설치하기

=== "Alpine"

    다음 예시는 Docker의 공개 강화 패키지 저장소를 사용하도록 Dockerfile에서 Alpine 패키지 관리자를 구성하는 방법을 보여 줍니다.

    ```dockerfile
    FROM alpine:3.23

    # Install the signing key
    RUN cd /etc/apk/keys && \
        wget https://dhi.io/keyring/dhi-apk@docker-0F81AD7700D99184.rsa.pub

    # Replace the default repositories with the hardened package repository
    RUN echo "https://dhi.io/apk/alpine/v3.23/main" > /etc/apk/repositories

    # Update and install packages
    RUN apk update && \
        apk add libpng
    ```

    기본 이미지 태그와 저장소 URL 모두에서 `3.23`을 사용 중인 Alpine 버전으로 바꾸세요. 지원되는 버전에는 Alpine 3.23과 3.24가 포함됩니다.

    구성을 확인하려면 이미지를 빌드하고 실행합니다.

    ```console
    $ docker build -t myapp:latest .
    $ docker run -it myapp:latest sh
    ```

    컨테이너 안에서 구성된 저장소를 확인합니다.

    ```console
    / # cat /etc/apk/repositories
    https://dhi.io/apk/alpine/v3.23/main
    ```

    이렇게 하면 모든 패키지가 Docker의 강화된 저장소에서 설치됩니다.

=== "Debian"

    다음 예시는 Docker의 공개 강화 패키지 저장소를 사용하도록 Dockerfile에서 Debian 패키지 관리자를 구성하는 방법을 보여 줍니다.

    ```dockerfile
    FROM debian:trixie-slim

    # Install the signing key
    RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates curl gnupg \
        && rm -rf /var/lib/apt/lists/*
    RUN curl -fsSL https://dhi.io/keyring/dhi-deb-gpg.D46852F6925E9F71.key \
        | gpg --dearmor -o /usr/share/keyrings/dhi-deb.gpg

    # Add the hardened package repository
    RUN echo "deb [signed-by=/usr/share/keyrings/dhi-deb.gpg] https://dhi.io/deb/debian/main trixie main" \
        > /etc/apt/sources.list.d/dhi.list

    # Update and install packages
    RUN apt-get update && apt-get install -y jq \
        && rm -rf /var/lib/apt/lists/*
    ```

    구성을 확인하려면 이미지를 빌드하고 실행합니다.

    ```console
    $ docker build -t myapp:latest .
    $ docker run -it myapp:latest bash
    ```

    컨테이너 안에서 구성된 저장소를 확인합니다.

    ```console
    root@myapp:/# cat /etc/apt/sources.list.d/dhi.list
    deb [signed-by=/usr/share/keyrings/dhi-deb.gpg] https://dhi.io/deb/debian/main trixie main
    ```

    DHI 저장소에 패키지의 강화된 버전이 있으면 `apt`는 자동으로 업스트림 Debian 버전보다 그 버전을 우선합니다. `apt-cache policy <package>`로 이를 확인할 수 있습니다. 이 명령은 `https://dhi.io/deb/debian/main`에서 가져온, `+dhi` 또는 `dhi` 버전 접미사가 붙은 후보를 표시합니다.

    모든 Debian 패키지를 강화된 시스템 패키지로 사용할 수 있는 것은 아닙니다. 패키지가 DHI 저장소에 없으면 `apt`는 기본 이미지에 구성된 업스트림 Debian 미러로 투명하게 대체합니다.

Docker Hardened Images 저장소에서 설치된 모든 패키지는 Docker가 소스에서 빌드하며 전체 출처 증명을 포함합니다.

#### 엔터프라이즈 저장소

**구독:** Docker Hardened Images Enterprise

DHI Enterprise를 사용하면 FIPS 같은 규정 준수 변형용 강화된 패키지와 추가 보안 패치가 포함된 추가 패키지 저장소에 접근할 수 있습니다.

구성 과정은 다섯 단계로 이루어집니다.

1. [서명 키](https://github.com/docker-hardened-images/keyring) 설치하기
2. 기본 패키지 저장소 구성하기
3. 엔터프라이즈 보안 저장소 추가하기
4. 인증을 사용하는 패키지 설치 구성하기
5. DHI CLI를 사용하여 자격 증명을 시크릿으로 전달하면서 이미지 빌드하기

=== "Alpine"

    다음 예시는 Docker의 엔터프라이즈 강화 패키지 저장소를 사용하도록 Dockerfile에서 Alpine 패키지 관리자를 구성하는 방법을 보여 줍니다.

    ```dockerfile
    FROM alpine:3.23

    # Install the signing key
    RUN cd /etc/apk/keys && \
        wget https://dhi.io/keyring/dhi-apk@docker-0F81AD7700D99184.rsa.pub

    # Replace the default repositories with the hardened package repository
    RUN echo "https://dhi.io/apk/alpine/v3.23/main" > /etc/apk/repositories

    # Update and install the enterprise configuration package to add the security repository
    RUN apk update && \
        apk add dhi-enterprise-conf

    # Install packages from the security repository with authentication
    RUN --mount=type=secret,id=http_auth \
        HTTP_AUTH="$(cat /run/secrets/http_auth)" \
        apk update && \
        apk add openssl-fips
    ```

    인증 정보를 빌드 시크릿으로 안전하게 전달하여 이미지를 빌드합니다.

    ```console
    $ docker dhi auth apk > http_auth.txt
    $ docker build --secret id=http_auth,src=http_auth.txt -t myapp-enterprise:latest .
    $ rm http_auth.txt
    ```

    `--secret` 플래그는 인증 자격 증명을 이미지 레이어나 메타데이터에 저장하지 않고 빌드 중에 안전하게 마운트합니다.

=== "Debian"

    다음 예시는 Docker의 엔터프라이즈 강화 패키지 저장소를 사용하도록 Dockerfile에서 Debian 패키지 관리자를 구성하는 방법을 보여 줍니다. 자격 증명을 `/etc/apt/auth.conf.d/dhi.conf`에 마운트하세요. `apt`는 `/etc/apt/auth.conf.d/`의 파일 모드가 `0600`이면 해당 파일을 자동으로 읽습니다.

    ```dockerfile
    FROM debian:trixie-slim

    # Install the signing keys
    RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates curl gnupg \
        && rm -rf /var/lib/apt/lists/*
    RUN curl -fsSL https://dhi.io/keyring/dhi-deb-gpg.D46852F6925E9F71.key \
        | gpg --dearmor -o /usr/share/keyrings/dhi-deb.gpg
    RUN curl -fsSL https://dhi.io/keyring/dhi-deb-sec-gpg.D46852F6925E9F71.key \
        | gpg --dearmor -o /usr/share/keyrings/dhi-deb-sec.gpg

    # Add the hardened package repository and the enterprise security repository
    RUN echo "deb [signed-by=/usr/share/keyrings/dhi-deb.gpg] https://dhi.io/deb/debian/main trixie main" \
        > /etc/apt/sources.list.d/dhi.list
    RUN echo "deb [signed-by=/usr/share/keyrings/dhi-deb-sec.gpg] https://dhi.io/deb/debian/security trixie main" \
        > /etc/apt/sources.list.d/dhi-sec.list

    # Install packages from the security repository with authentication
    RUN --mount=type=secret,id=netrc,target=/etc/apt/auth.conf.d/dhi.conf,mode=0600 \
        apt-get update && apt-get install -y openssl \
        && rm -rf /var/lib/apt/lists/*
    ```

    환경 변수를 통해 자격 증명을 빌드 시크릿으로 안전하게 전달하여 이미지를 빌드합니다.

    ```console
    $ NETRC=$(docker dhi auth deb) docker build \
        --secret id=netrc,env=NETRC \
        -t myapp-enterprise:latest .
    ```

    `--secret id=netrc,env=NETRC` 형식은 인증 자격 증명을 이미지 레이어나 메타데이터에 저장하지 않고 빌드 중에 안전하게 마운트합니다.

## 패키지 검증하기

모든 강화된 패키지는 암호화 방식으로 서명되며, 출처와 빌드 무결성을 증명하는 메타데이터를 포함합니다. 서명을 검증하고 메타데이터를 확인하여 패키지가 Docker의 신뢰할 수 있는 빌드 인프라에서 온 것인지 확인할 수 있습니다.

### 패키지 메타데이터 보기

강화된 패키지에 대한 정보를 보려면 다음을 실행합니다.

=== "Alpine"

    ```console
    $ apk info -L <package-name>
    ```

=== "Debian"

    ```console
    $ dpkg -L <package-name>
    ```

이 명령은 패키지에 포함된 파일과 메타데이터를 표시합니다.

### 패키지 서명 검증하기

강화된 패키지는 Docker가 암호화 방식으로 서명합니다. 앞에서 설명한 대로 서명 키를 설치하고 패키지 관리자를 구성하면, 패키지 관리자가 설치 중에 자동으로 서명을 검증합니다.

패키지가 서명 검증에 실패하면 패키지 관리자는 설치를 거부하여 변조되거나 손상된 패키지로부터 보호합니다.

### 빌드 출처 증명 및 암호화 검증

Docker의 강화된 패키지는 Docker의 신뢰할 수 있는 인프라에서 빌드되며 검증 가능한 메타데이터와 암호화 서명을 포함합니다.

설치된 패키지의 메타데이터를 보려면 다음을 실행합니다.

=== "Alpine"

    ```console
    $ apk info -a <package-name>
    ```

=== "Debian"

    ```console
    $ apt-cache show <package-name>
    ```

또는 설치하기 전에 패키지의 메타데이터를 보려면 다음을 실행합니다.

=== "Alpine"

    ```console
    $ apk fetch --stdout <package-name> | tar -xzO .PKGINFO
    ```

=== "Debian"

    ```console
    $ apt-get download <package-name>
    $ dpkg-deb -I <package-name>_*.deb
    ```

패키지 서명 키는 패키지가 빌드된 후 변조되지 않았음을 보장합니다. 서명 키를 설치하고 패키지 관리자를 구성하면 모든 패키지가 설치 전에 자동으로 검증됩니다.

### 패키지 증명

강화된 각 패키지에는 [이미지 증명](verify.md)과 비슷한 자체 증명이 포함되어 있습니다. 이러한 증명은 개별 패키지의 출처 및 빌드 정보를 제공하므로 패키지 수준까지 공급망을 추적할 수 있습니다.

패키지 증명을 가져오려면 먼저 이미지의 SLSA 출처 증명에서 패키지 정보를 추출한 다음, 패키지 다이제스트를 사용하여 증명에 접근합니다.

#### 이미지 증명에서 패키지 정보 추출하기

이미지의 SLSA 출처 증명에서 특정 패키지의 출처 정보를 얻으려면, 먼저 이미지의 출처 증명을 가져온 다음 관심 있는 특정 패키지로 필터링해야 합니다.

SLSA 출처 증명에는 패키지를 포함한 모든 빌드 입력을 나열하는 `materials` 배열이 있습니다. `jq`를 사용하여 이 배열을 특정 패키지로 필터링할 수 있습니다.

```console
$ docker scout attest get dhi.io/golang:1.26-alpine3.23 \
    --predicate-type https://slsa.dev/provenance/v0.2 | \
    jq '.predicate.materials[] | select( .uri == "https://dhi.io/apk/alpine/v3.23/main/aarch64/golang-1.26-1.26.0-r0.apk" )'
```

`select()` 필터의 패키지 URI를 찾으려는 특정 패키지로 바꾸세요. 먼저 `select()` 필터 없이 명령을 실행하여 모든 material을 확인하면 사용 가능한 패키지를 찾을 수 있습니다.

이 명령은 패키지 URI와 SHA-256 다이제스트를 반환합니다.

```json
{
  "uri": "https://dhi.io/apk/alpine/v3.23/main/aarch64/golang-1.26-1.26.0-r0.apk",
  "digest": {
    "sha256": "4082a2500abc2e7b8435f9398d3514d760044fa52ca3d10cf80015469124a838"
  }
}
```

#### 패키지의 증명 나열하기

이전 섹션에서 얻은 패키지 다이제스트를 사용하여 해당 패키지에 사용할 수 있는 모든 증명을 나열할 수 있습니다.

```console
$ curl -s https://dhi.io/apk/alpine/v3.23/main/sha256:4082a2500abc2e7b8435f9398d3514d760044fa52ca3d10cf80015469124a838/attestations/list | jq .
```

이 명령은 패키지와 사용 가능한 증명에 대한 정보를 반환합니다.

```json
{
  "subject": {
    "name": "pkg:apk/alpine/golang-1.26@1.26.0-r0?os_name=&os_version=",
    "digest": {
      "sha256": "4082a2500abc2e7b8435f9398d3514d760044fa52ca3d10cf80015469124a838"
    }
  },
  "attestations": [
    {
      "predicate_type": "https://slsa.dev/provenance/v1",
      "digest": {
        "sha256": "97c919cf0edb27087739bbabeea4c1ef88d069cd41791476ba64b69280d63a32"
      },
      "url": "https://dhi.io/apk/alpine/v3.23/main/sha256:4082a2500abc2e7b8435f9398d3514d760044fa52ca3d10cf80015469124a838/attestations/sha256:97c919cf0edb27087739bbabeea4c1ef88d069cd41791476ba64b69280d63a32"
    }
  ]
}
```

#### 패키지 증명 가져오기

실제 증명 내용을 가져오려면 증명 목록에 제공된 URL을 사용합니다.

```console
$ curl -s https://dhi.io/apk/alpine/v3.23/main/sha256:4082a2500abc2e7b8435f9398d3514d760044fa52ca3d10cf80015469124a838/attestations/sha256:97c919cf0edb27087739bbabeea4c1ef88d069cd41791476ba64b69280d63a32 | jq .
```

이 명령은 패키지의 전체 SLSA 출처 증명을 반환합니다. 여기에는 패키지가 어떻게 빌드되었는지, 패키지의 의존성, 기타 빌드 재료에 대한 정보가 포함됩니다.

이 과정을 재귀적으로 계속하면 패키지를 만드는 데 사용된 컴파일러와 기타 빌드 도구에 이르기까지 공급망을 추적할 수 있습니다.
