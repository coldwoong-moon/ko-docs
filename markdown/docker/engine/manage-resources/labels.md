<!-- 원문: https://docs.docker.com/engine/manage-resources/labels/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 객체 레이블

레이블은 다음을 포함한 Docker 객체에 메타데이터를 적용하는 메커니즘입니다.

- 이미지
- 컨테이너
- 로컬 데몬
- 볼륨
- 네트워크
- Swarm 노드
- Swarm 서비스

레이블을 사용해 이미지를 정리하고, 라이선스 정보를 기록하고, 컨테이너, 볼륨, 네트워크 간의 관계에 주석을 달거나, 비즈니스나 애플리케이션에 맞는 어떤 방식으로든 활용할 수 있습니다.

## 레이블 키와 값

레이블은 문자열로 저장되는 키-값 쌍입니다. 한 객체에 여러 레이블을 지정할 수 있지만 각 키는 객체 안에서 고유해야 합니다. 같은 키에 여러 값을 지정하면 가장 최근에 쓴 값이 이전 값을 모두 덮어씁니다.

### 키 형식 권장 사항

레이블 키는 키-값 쌍의 왼쪽 부분입니다. 키는 마침표(`.`), 밑줄(`_`), 슬래시(`/`), 하이픈(`-`)을 포함할 수 있는 영숫자 문자열입니다. 대부분의 Docker 사용자는 다른 조직이 만든 이미지를 사용하며, 다음 지침은 특히 레이블을 자동화 메커니즘으로 사용할 계획이 있을 때 객체 간에 레이블이 의도치 않게 중복되는 것을 막는 데 도움이 됩니다.

- 서드파티 도구 작성자는 각 레이블 키 앞에 `com.example.some-label`처럼 자신이 소유한 도메인의 역방향 DNS 표기를 접두사로 붙여야 합니다.

- 도메인 소유자의 허락 없이 레이블 키에 도메인을 사용하지 마세요.

- `com.docker.*`, `io.docker.*`, `org.dockerproject.*` 네임스페이스는 Docker가 내부용으로 예약했습니다.

- 레이블 키는 소문자로 시작하고 끝나야 하며 소문자 영숫자, 마침표 문자(`.`), 하이픈 문자(`-`)만 포함해야 합니다. 연속된 마침표나 하이픈은 허용되지 않습니다.

- 마침표 문자(`.`)는 네임스페이스 "필드"를 구분합니다. 네임스페이스가 없는 레이블 키는 CLI용으로 예약되어 있어, CLI 사용자가 입력하기 쉬운 짧은 문자열로 Docker 객체에 대화형으로 레이블을 지정할 수 있습니다.

이 지침은 현재 강제되지 않으며, 특정 사용 사례에는 추가 지침이 적용될 수 있습니다.

### 값 지침

레이블 값에는 JSON, XML, CSV, YAML을 포함하되 이에 국한되지 않고 문자열로 나타낼 수 있는 모든 데이터 유형이 들어갈 수 있습니다. 유일한 요구 사항은 구조 유형에 맞는 메커니즘을 사용해 값을 먼저 문자열로 직렬화하는 것입니다. 예를 들어 JSON을 문자열로 직렬화하려면 `JSON.stringify()` JavaScript 메서드를 사용할 수 있습니다.

Docker는 값을 역직렬화하지 않으므로, 이 기능을 서드파티 도구에 구현하지 않는 한 레이블 값으로 조회하거나 필터링할 때 JSON이나 XML 문서를 중첩 구조로 다룰 수 없습니다.

## 객체의 레이블 관리하기

레이블을 지원하는 각 객체 유형에는 레이블을 추가하고 관리하며 해당 객체 유형에 맞게 사용하는 메커니즘이 있습니다.

이미지, 컨테이너, 로컬 데몬, 볼륨, 네트워크의 레이블은 객체의 수명 동안 정적입니다. 이 레이블을 변경하려면 객체를 다시 만들어야 합니다. Swarm 노드와 서비스의 레이블은 동적으로 업데이트할 수 있습니다.

### 이미지

Dockerfile에서 [`LABEL` 지시어](../../reference/dockerfile.md#label)를 사용해 이미지에 레이블을 추가합니다.

```dockerfile
LABEL com.example.version="1.0"
LABEL com.example.description="Web application"
```

Dockerfile에 `LABEL` 지시어 없이 빌드 시점에 `--label` 플래그로 레이블을 설정할 수도 있습니다.

```console
$ docker build --label "com.example.version=1.0" -t myapp .
```

`docker inspect`를 사용해 이미지의 레이블을 검사합니다.

```console
$ docker inspect --format='{{json .Config.Labels}}' myapp
```

[`docker image ls --filter`](https://docs.docker.com/reference/cli/docker/image/ls/#filter)로 레이블별로 이미지를 필터링합니다.

```console
$ docker image ls --filter "label=com.example.version"
```

### 컨테이너

[`docker run --label`](https://docs.docker.com/reference/cli/docker/container/run/#label)로 컨테이너를 시작할 때 레이블을 재정의하거나 추가합니다.

```console
$ docker run --label "com.example.env=prod" myapp
```

컨테이너의 레이블을 검사합니다.

```console
$ docker inspect --format='{{json .Config.Labels}}' mycontainer
```

[`docker container ls --filter`](https://docs.docker.com/reference/cli/docker/container/ls/#filter)로 레이블별로 컨테이너를 필터링합니다.

```console
$ docker container ls --filter "label=com.example.env=prod"
```

### 로컬 Docker 데몬

`dockerd`를 시작할 때 `--label` 플래그를 전달하거나 [데몬 구성 파일](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)에 `"labels"`를 설정해 Docker 데몬에 레이블을 추가합니다.

```json
{
  "labels": ["com.example.environment=production"]
}
```

`docker system info`로 데몬 레이블을 봅니다.

### 볼륨

[볼륨을 만들 때](https://docs.docker.com/reference/cli/docker/volume/create/) 레이블을 추가합니다.

```console
$ docker volume create --label "com.example.purpose=database" myvolume
```

볼륨 레이블을 검사합니다.

```console
$ docker volume inspect myvolume --format='{{json .Labels}}'
```

[`docker volume ls --filter`](https://docs.docker.com/reference/cli/docker/volume/ls/#filter)로 레이블별로 볼륨을 필터링합니다.

```console
$ docker volume ls --filter "label=com.example.purpose"
```

### 네트워크

[네트워크를 만들 때](https://docs.docker.com/reference/cli/docker/network/create/) 레이블을 추가합니다.

```console
$ docker network create --label "com.example.purpose=frontend" mynetwork
```

네트워크 레이블을 검사합니다.

```console
$ docker network inspect mynetwork --format='{{json .Labels}}'
```

[`docker network ls --filter`](https://docs.docker.com/reference/cli/docker/network/ls/#filter)로 레이블별로 네트워크를 필터링합니다.

```console
$ docker network ls --filter "label=com.example.purpose"
```

### Swarm 노드

- [Swarm 노드의 레이블 추가하거나 업데이트하기](https://docs.docker.com/reference/cli/docker/node/update/#label-add)
- [레이블별로 Swarm 노드 필터링하기](https://docs.docker.com/reference/cli/docker/node/ls/#filter)

### Swarm 서비스

- [Swarm 서비스를 만들 때 레이블 추가하기](https://docs.docker.com/reference/cli/docker/service/create/#label)
- [Swarm 서비스의 레이블 업데이트하기](https://docs.docker.com/reference/cli/docker/service/update/)
- [레이블별로 Swarm 서비스 필터링하기](https://docs.docker.com/reference/cli/docker/service/ls/#filter)
