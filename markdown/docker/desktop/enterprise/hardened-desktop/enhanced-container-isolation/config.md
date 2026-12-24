<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/enhanced-container-isolation/config/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 소켓 예외 및 고급 설정 구성하기

**구독:** Business<br>
**대상:** 관리자

이 페이지에서는 Enhanced Container Isolation(ECI)의 Docker 소켓 예외와 기타 고급 설정을 구성하는 방법을 설명합니다. 이러한 구성을 사용하면 보안을 유지하면서 Testcontainers와 같은 신뢰할 수 있는 도구를 ECI와 함께 사용할 수 있습니다.

## Docker 소켓 마운트 권한

기본적으로 Enhanced Container Isolation은 Docker Engine에 대한 악의적인 접근을 방지하기 위해 컨테이너가 Docker 소켓을 마운트하지 못하게 차단합니다. 그러나 일부 도구는 Docker 소켓 접근이 필요합니다.

Docker 소켓 접근이 필요한 일반적인 시나리오는 다음과 같습니다.

- 테스트 프레임워크: 테스트 컨테이너를 관리하는 Testcontainers
- 빌드 도구: 임시 빌드 컨테이너를 만드는 Paketo 빌드팩
- CI/CD 도구: 배포 파이프라인의 일부로 컨테이너를 관리하는 도구
- 개발 유틸리티: 컨테이너 관리를 위한 Docker CLI 컨테이너

## 소켓 예외 구성하기

Settings Management를 사용하여 Docker 소켓 예외를 구성합니다.

=== "Docker Home"

    1. [Docker Home](https://app.docker.com)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
    1. **Docker Desktop**을 선택한 다음 **Settings Management**를 선택합니다.
    1. [설정 정책을 만들거나 편집합니다](../settings-management/configure-admin-console.md).
    1. **Enhanced Container Isolation** 설정을 찾습니다.
    1. 신뢰할 수 있는 이미지와 명령 제한을 사용하여 **Docker socket access control**을 구성합니다.

=== "JSON file"

    [`admin-settings.json` 파일](../settings-management/configure-json-file.md)을 만들고 다음을 추가합니다.

    ```json
    {
      "configurationFileVersion": 2,
      "enhancedContainerIsolation": {
        "locked": true,
        "value": true,
        "dockerSocketMount": {
          "imageList": {
            "images": [
              "docker.io/localstack/localstack:*",
              "docker.io/testcontainers/ryuk:*",
              "docker:cli"
            ],
            "allowDerivedImages": true
          },
          "commandList": {
            "type": "deny",
            "commands": ["push", "build"]
          }
        }
      }
    }
    ```

## 이미지 허용 목록 구성

`imageList`는 Docker 소켓을 마운트할 수 있는 컨테이너 이미지를 정의합니다.

### 이미지 참조 형식

| 형식  | 설명 |
| :---------------------- | :---------- |
| `<image_name>[:<tag>]`  | 이미지 이름과 선택적 태그입니다. 태그를 생략하면 `:latest` 태그가 사용됩니다. 태그가 와일드카드 `*`이면 "해당 이미지의 모든 태그"를 의미합니다. |
| `<image_name>@<digest>` | 이미지 이름과 특정 저장소 다이제스트입니다(예: `docker buildx imagetools inspect <image>`가 보고하는 다이제스트). 해당 이름 및 다이제스트와 일치하는 이미지만 허용된다는 의미입니다. |

### 구성 예시

테스트 도구를 위한 기본 허용 목록:

```json
"imageList": {
  "images": [
    "docker.io/testcontainers/ryuk:*",
    "docker:cli",
    "alpine:latest"
  ]
}
```

와일드카드 허용 목록(Docker Desktop 4.36 이상):

```json
"imageList": {
  "images": ["*"]
}
```

!!! warning "Warning"

    `"*"`를 사용하면 모든 컨테이너가 Docker 소켓을 마운트할 수 있으므로 보안이 약화됩니다. 허용할 이미지를 명시적으로 나열할 수 없는 경우에만 사용하세요.

### 보안 검증

Docker Desktop은 다음과 같이 허용된 이미지를 검증합니다.

1. 허용된 이미지의 다이제스트를 레지스트리에서 다운로드합니다.
1. 컨테이너가 시작될 때 컨테이너 이미지 다이제스트를 허용 목록과 비교합니다.
1. 다이제스트가 허용된 이미지와 일치하지 않는 컨테이너를 차단합니다.

이렇게 하면 승인되지 않은 이미지에 태그를 다시 지정하여 제한을 우회하는 것을 방지합니다.

```console
$ docker tag malicious-image docker:cli
$ docker run -v /var/run/docker.sock:/var/run/docker.sock docker:cli
# This fails because the digest doesn't match the real docker:cli image
```

## 파생 이미지 지원

임시 로컬 이미지를 만드는 Paketo 빌드팩과 같은 도구의 경우, 신뢰할 수 있는 베이스 이미지에서 파생된 이미지를 허용할 수 있습니다.

### 파생 이미지 활성화하기

```json
"imageList": {
  "images": [
    "paketobuildpacks/builder:base"
  ],
  "allowDerivedImages": true
}
```

`allowDerivedImages`가 true이면 허용된 베이스 이미지로부터(Dockerfile에서 `FROM`을 사용하여) 빌드한 로컬 이미지도 Docker 소켓에 접근할 수 있습니다.

### 파생 이미지 요구 사항

- 로컬 이미지만 해당: 파생 이미지가 원격 레지스트리에 존재하지 않아야 합니다.
- 베이스 이미지 사용 가능: 먼저 부모 이미지를 로컬로 풀해야 합니다.
- 성능 영향: 검증을 위해 컨테이너 시작 시간이 최대 1초 늘어납니다.
- 버전 호환성: 와일드카드를 완전히 지원하려면 Docker Desktop 4.36 이상이 필요합니다.

## 명령 제한

### 거부 목록(권장)

지정된 명령을 차단하고 다른 모든 명령은 허용합니다.

```json
"commandList": {
  "type": "deny",
  "commands": ["push", "build", "image*"]
}
```

### 허용 목록

지정된 명령만 허용하고 다른 모든 명령은 차단합니다.

```json
"commandList": {
  "type": "allow",
  "commands": ["ps", "container*", "volume*"]
}
```

### 명령 와일드카드

| 와일드카드 | 차단/허용 대상 |
| :---------------- | :---------- |
| `"container\*"`     | 모든 "docker container ..." 명령 |
| `"image\*"`         | 모든 "docker image ..." 명령 |
| `"volume\*"`        | 모든 "docker volume ..." 명령 |
| `"network\*"`       | 모든 "docker network ..." 명령 |
| `"build\*"`         | 모든 "docker build ..." 명령 |
| `"system\*"`        | 모든 "docker system ..." 명령 |

### 명령 차단 예시

차단된 명령을 실행하면 다음과 같이 표시됩니다.

```console
/ # docker push myimage
Error response from daemon: enhanced container isolation: docker command "/v1.43/images/myimage/push?tag=latest" is blocked; if you wish to allow it, configure the docker socket command list in the Docker Desktop settings.
```

## 일반적인 구성 예시

### Testcontainers 설정

Testcontainers를 사용한 Java/Python 테스트의 경우:

```json
"dockerSocketMount": {
  "imageList": {
    "images": [
      "docker.io/testcontainers/ryuk:*",
      "testcontainers/*:*"
    ]
  },
  "commandList": {
    "type": "deny",
    "commands": ["push", "build"]
  }
}
```

### CI/CD 파이프라인 도구

통제된 CI/CD 컨테이너 관리의 경우:

```json
"dockerSocketMount": {
  "imageList": {
    "images": [
      "docker:cli",
      "your-registry.com/ci-tools/*:*"
    ]
  },
  "commandList": {
    "type": "allow",
    "commands": ["ps", "container*", "image*"]
  }
}
```

### 개발 환경

Docker-in-Docker를 사용한 로컬 개발의 경우:

```json
"dockerSocketMount": {
  "imageList": {
    "images": [
      "docker:dind",
      "docker:cli"
    ]
  },
  "commandList": {
    "type": "deny",
    "commands": ["system*"]
  }
}
```

## 보안 권장 사항

### 이미지 허용 목록 모범 사례

- 제한적으로 허용: 절대적으로 신뢰하고 필요한 이미지만 허용하세요.
- 와일드카드는 신중하게 사용: 태그 와일드카드(`*`)는 편리하지만 특정 태그보다 안전하지 않습니다.
- 정기 검토: 허용 목록을 주기적으로 검토하고 업데이트하세요.
- 다이제스트 고정: 중요한 환경에서는 보안을 극대화하기 위해 다이제스트 참조를 사용하세요.

### 명령 제한

- 기본적으로 거부: `push`, `build`와 같은 위험한 명령을 차단하는 거부 목록으로 시작하세요.
- 최소 권한 원칙: 도구에 실제로 필요한 명령만 허용하세요.
- 사용 모니터링: 차단되는 명령을 추적하여 구성을 개선하세요.

### 모니터링 및 유지 관리

- 정기 검증: 이미지 다이제스트가 변경될 수 있으므로 Docker Desktop을 업데이트한 후 구성을 테스트하세요.
- 다이제스트 불일치 처리: 허용된 이미지가 예기치 않게 차단되는 경우:

    ```console
    $ docker image rm <image>
    $ docker pull <image>
    ```

이렇게 하면 업스트림 이미지가 업데이트되었을 때 발생하는 다이제스트 불일치가 해결됩니다.

## 다음 단계

- [Enhanced Container Isolation 제한 사항](limitations.md)을 검토하세요.
- [Enhanced Container Isolation FAQ](faq.md)를 검토하세요.
