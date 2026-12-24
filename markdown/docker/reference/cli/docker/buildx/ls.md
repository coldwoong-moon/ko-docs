<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/ls/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx ls

| 설명 | 빌더 인스턴스 목록 표시 |
| - | - |
| **사용법** | `docker buildx ls` |

## 설명

모든 빌더 인스턴스와 각 인스턴스의 노드를 나열합니다.

```console
$ docker buildx ls
NAME/NODE           DRIVER/ENDPOINT                   STATUS    BUILDKIT   PLATFORMS
elated_tesla*       docker-container
 \_ elated_tesla0    \_ unix:///var/run/docker.sock   running   v0.10.3    linux/amd64
 \_ elated_tesla1    \_ ssh://ubuntu@1.2.3.4          running   v0.10.3    linux/arm64*, linux/arm/v7, linux/arm/v6
default             docker
 \_ default          \_ default                       running   v0.8.2     linux/amd64
```

각 빌더에는 하나 이상의 노드가 연결되어 있습니다. 현재 빌더의 이름은 `NAME/NODE`에 `*`로 표시되며, 대상 플랫폼에 대해 빌드할 명시적 노드는 `PLATFORMS` 열에 `*`로 표시됩니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--format`](#format) | `table` | 출력 형식 지정 |
| `--no-trunc` |  | 출력을 자르지 않음 |
| `--timeout` | `20s` | 빌더 상태를 로드하는 기본 타임아웃 재정의 |

## 예제

### 출력 형식 지정(--format) {#format}

형식 지정 옵션(`--format`)은 Go 템플릿을 사용하여 빌더 인스턴스 출력을 보기 좋게 표시합니다.

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

| 자리 표시자 | 설명 |
|-------------------|---------------------------------------------|
| `.Name` | 빌더 또는 노드 이름 |
| `.DriverEndpoint` | 드라이버(빌더의 경우) 또는 엔드포인트(노드의 경우) |
| `.LastActivity` | 빌더의 마지막 활동 |
| `.Status` | 빌더 또는 노드 상태 |
| `.Buildkit` | 노드의 BuildKit 버전 |
| `.Platforms` | 사용 가능한 노드 플랫폼 |
| `.Error` | 오류 |
| `.Builder` | 빌더 객체 |

`--format` 옵션을 사용하면 `ls` 명령은 템플릿에 선언된 그대로 데이터를 출력하거나, `table` 지시자를 사용하는 경우 열 머리글도 함께 포함합니다.

다음 예제는 머리글이 없는 템플릿을 사용하여 `Name`과 `DriverEndpoint` 항목을 콜론(`:`)으로 구분해 출력합니다.

```console
$ docker buildx ls --format "{{.Name}}: {{.DriverEndpoint}}"
elated_tesla: docker-container
elated_tesla0: unix:///var/run/docker.sock
elated_tesla1: ssh://ubuntu@1.2.3.4
default: docker
default: default
```

`Builder` 자리 표시자를 사용하여 빌더 객체와 그 필드에 접근할 수 있습니다. 예를 들어 다음 템플릿은 빌더와 노드의 이름을 각각의 엔드포인트와 함께 출력합니다.

```console
$ docker buildx ls --format "{{.Builder.Name}}: {{range .Builder.Nodes}}\n  {{.Name}}: {{.Endpoint}}{{end}}"
elated_tesla:
  elated_tesla0: unix:///var/run/docker.sock
  elated_tesla1: ssh://ubuntu@1.2.3.4
default: docker
  default: default
```
